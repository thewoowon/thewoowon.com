/**
 * three.js 없이 WebGL2로 바로 그리는 메타볼 무대.
 * 스크롤 위치(actPos)에 따라 장면 사이를 보간하고, 공마다 스프링으로 따라가게 해서
 * 빠르게 튕기듯 자리를 잡는다. 장면이 바뀌는 순간에는 에너지가 올라가 표면이 출렁이고
 * 조명이 휙 돌며 박막 색이 번쩍인다.
 */

import { BALL_COUNT, VERTEX_SHADER, fragmentShader } from "./metaballShader";
import { STAGE_BALLS, actFor, type Act, type Geo } from "./acts";

export type StageQuality = "high" | "low";

interface Options {
  quality: StageQuality;
  reducedMotion: boolean;
  onReady?: () => void;
}

const FOV = 32;
const CAM_Z = 6;
const TAN_HALF = Math.tan(((FOV / 2) * Math.PI) / 180);
const CONTENT_PX = 768; // 본문 max-w-3xl
const NARROW_GUTTER_PX = 150;

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 공마다 조금씩 다른 강성: 동시에 도착하지 않아서 더 액체처럼 보인다. */
const STIFF = Array.from({ length: BALL_COUNT }, (_, i) => 150 + ((i * 53) % 7) * 18);
const SCROLL_LAG = Array.from({ length: BALL_COUNT }, (_, i) => 0.05 + ((i * 37) % 5) * 0.018);

export class StageEngine {
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram | null = null;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private raf = 0;
  private running = false;
  private disposed = false;
  private ready = false;
  private opts: Options;

  private acts: string[] = ["hero"];
  private actPos = 0;
  private prevG = 0;
  private prevActIndex = 0;
  private scrollV = 0; // 월드 단위/초
  private lastScrollY = 0;
  private lastScrollT = 0;

  private time = 0;
  private last = 0;
  private energy = 0;
  private envRot = 0;
  private opacity = 1;
  private amp = 0.2;

  private pos = new Float32Array(BALL_COUNT * 3);
  private vel = new Float32Array(BALL_COUNT * 3);
  private rad = new Float32Array(BALL_COUNT);
  private radV = new Float32Array(BALL_COUNT);
  private look = new Float32Array(BALL_COUNT * 4);
  private rough = new Float32Array(BALL_COUNT);
  private ballsU = new Float32Array(BALL_COUNT * 4);
  private initialized = false;

  private pointer = { x: 0, y: 0, active: false, world: [0, 0] as [number, number] };
  private dropR = 0;
  private ripple = { x: 0, y: 0, z: 0, age: 10, str: 0 };

  private scale: number;
  private frameEma = 16.7;
  private slowFor = 0;
  private W = 1;
  private H = 1;

  constructor(
    private canvas: HTMLCanvasElement,
    opts: Options
  ) {
    this.opts = opts;
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    if (!gl) throw new Error("webgl2 unavailable");
    this.gl = gl;
    const dpr = window.devicePixelRatio || 1;
    this.scale = opts.quality === "high" ? Math.min(dpr, 1.5) : Math.min(dpr, 1);
    this.compile();
    window.addEventListener("pointermove", this.onPointerMove, { passive: true });
    window.addEventListener("pointerdown", this.onPointerDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", this.onPointerLeave);
  }

  /* ─────────────── GL ─────────────── */

  private compile() {
    const gl = this.gl;
    const steps = this.opts.quality === "high" ? 72 : 56;
    const vs = gl.createShader(gl.VERTEX_SHADER)!;
    gl.shaderSource(vs, VERTEX_SHADER);
    gl.compileShader(vs);
    const fs = gl.createShader(gl.FRAGMENT_SHADER)!;
    gl.shaderSource(fs, fragmentShader(steps));
    gl.compileShader(fs);
    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    // 셰이더 컴파일이 메인 스레드를 막지 않도록, 지원하면 끝날 때까지 기다린다.
    const ext = gl.getExtension("KHR_parallel_shader_compile");
    const finish = () => {
      if (this.disposed) return;
      if (ext && !gl.getProgramParameter(program, ext.COMPLETION_STATUS_KHR)) {
        requestAnimationFrame(finish);
        return;
      }
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.warn("[stage]", gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(program));
        return;
      }
      this.program = program;
      gl.useProgram(program);
      const loc = gl.getAttribLocation(program, "aPos");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      for (const name of [
        "uRes", "uTanHalf", "uCamZ", "uBalls", "uLook", "uRough", "uK", "uTime", "uAmp",
        "uFreq", "uEnvRot", "uEnergy", "uOpacity", "uRipple", "uRippleStr",
      ]) {
        this.uniforms[name] = gl.getUniformLocation(program, name);
      }
      gl.uniform1f(this.uniforms.uTanHalf, TAN_HALF);
      gl.uniform1f(this.uniforms.uCamZ, CAM_Z);
      gl.uniform1f(this.uniforms.uK, 0.9);
      gl.uniform1f(this.uniforms.uFreq, 0.78);
      this.start();
    };
    finish();
  }

  private resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    const bw = Math.max(1, Math.round(w * this.scale));
    const bh = Math.max(1, Math.round(h * this.scale));
    if (this.canvas.width !== bw || this.canvas.height !== bh) {
      this.canvas.width = bw;
      this.canvas.height = bh;
    }
    this.H = 2 * CAM_Z * TAN_HALF;
    this.W = this.H * (w / Math.max(1, h));
  }

  private geo(): Geo {
    const w = this.canvas.clientWidth || window.innerWidth;
    const pxToWorld = this.H / (this.canvas.clientHeight || window.innerHeight);
    const gutterPx = (w - Math.min(w, CONTENT_PX)) / 2;
    const gw = gutterPx * pxToWorld;
    return {
      W: this.W,
      H: this.H,
      gx: this.W / 2 - gw / 2,
      gw,
      narrow: gutterPx < NARROW_GUTTER_PX,
    };
  }

  /* ─────────────── 입력 ─────────────── */

  setActs(names: string[]) {
    this.acts = names.length ? names : ["hero"];
  }

  /** actPos: 장면 인덱스 + 진행도(0–1). scrollY는 관성 연출용. */
  setScroll(actPos: number, scrollY: number) {
    const now = performance.now();
    const dt = Math.max(1, now - this.lastScrollT) / 1000;
    if (this.lastScrollT && dt < 0.2) {
      const pxToWorld = this.H / (this.canvas.clientHeight || window.innerHeight);
      const v = ((scrollY - this.lastScrollY) * pxToWorld) / dt;
      this.scrollV = lerp(this.scrollV, v, 0.5);
    }
    this.lastScrollY = scrollY;
    this.lastScrollT = now;
    this.actPos = actPos;
    if (this.opts.reducedMotion) this.renderOnce();
  }

  private toWorld(cx: number, cy: number): [number, number] {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    return [((cx / w) * 2 - 1) * (this.W / 2), -((cy / h) * 2 - 1) * (this.H / 2)];
  }

  private onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    this.pointer.active = true;
    this.pointer.world = this.toWorld(e.clientX, e.clientY);
  };

  private onPointerLeave = () => {
    this.pointer.active = false;
  };

  private onPointerDown = (e: PointerEvent) => {
    if (this.opts.reducedMotion) return;
    const [x, y] = this.toWorld(e.clientX, e.clientY);
    // 가장 가까운 공의 앞면에서 물결이 퍼지게 한다.
    let best = -1;
    let bestD = Infinity;
    for (let i = 0; i < STAGE_BALLS; i++) {
      const r = this.rad[i];
      if (r < 0.01) continue;
      const d = Math.hypot(this.pos[i * 3] - x, this.pos[i * 3 + 1] - y) - r;
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    if (best < 0 || bestD > 0.6) return;
    const r = this.rad[best];
    this.ripple = { x, y, z: this.pos[best * 3 + 2] + r * 0.8, age: 0, str: 1 };
    this.energy = Math.min(1, this.energy + 0.5);
    // 누른 곳에서 밀려나듯 튕긴다.
    for (let i = 0; i < STAGE_BALLS; i++) {
      const dx = this.pos[i * 3] - x;
      const dy = this.pos[i * 3 + 1] - y;
      const d = Math.hypot(dx, dy) + 0.2;
      const f = 2.2 / (d * d + 0.5);
      this.vel[i * 3] += (dx / d) * f;
      this.vel[i * 3 + 1] += (dy / d) * f;
    }
  };

  /* ─────────────── 시뮬레이션 ─────────────── */

  private targetAct(g: Geo): { act: Act; mix: number; index: number } {
    const n = this.acts.length;
    const pos = Math.min(Math.max(this.actPos, 0), n - 1);
    const i = Math.min(Math.floor(pos), n - 1);
    const f = pos - i;
    // 섹션 안에서는 형태를 유지하다가, 다음 섹션이 들어오는 짧은 구간에서 단숨에 바뀐다.
    const m = i < n - 1 ? smoothstep(0.55, 0.92, f) : 0;
    const a = actFor(this.acts[i], g, this.time);
    if (m <= 0) return { act: a, mix: 0, index: i };
    const b = actFor(this.acts[i + 1], g, this.time);
    const balls = a.balls.map((ba, k) => {
      const bb = b.balls[k];
      return {
        p: [lerp(ba.p[0], bb.p[0], m), lerp(ba.p[1], bb.p[1], m), lerp(ba.p[2], bb.p[2], m)] as Act["balls"][number]["p"],
        r: lerp(ba.r, bb.r, m),
        look: {
          tint: [
            lerp(ba.look.tint[0], bb.look.tint[0], m),
            lerp(ba.look.tint[1], bb.look.tint[1], m),
            lerp(ba.look.tint[2], bb.look.tint[2], m),
          ] as Act["balls"][number]["look"]["tint"],
          film: lerp(ba.look.film, bb.look.film, m),
          rough: lerp(ba.look.rough, bb.look.rough, m),
        },
      };
    });
    return {
      act: {
        balls,
        amp: lerp(a.amp, b.amp, m),
        opacity: lerp(a.opacity, b.opacity, m),
        drift: lerp(a.drift, b.drift, m),
      },
      mix: m,
      index: i,
    };
  }

  private step(dt: number) {
    const reduced = this.opts.reducedMotion;
    if (!reduced) this.time += dt;
    const g = this.geo();
    const { act, mix, index } = this.targetAct(g);

    // 전환 속도만큼 에너지를 올린다.
    if (!reduced) {
      const dm = Math.abs(mix - this.prevG) + (index !== this.prevActIndex ? 0.25 : 0);
      this.energy = Math.min(1, this.energy * Math.exp(-dt * 2.2) + dm * 1.6);
      this.envRot += dt * (0.06 + this.energy * 2.6);
    } else {
      this.energy = 0;
    }
    this.prevG = mix;
    this.prevActIndex = index;

    // 스크롤 관성은 손을 떼면 빠르게 0으로 돌아간다.
    this.scrollV *= Math.exp(-dt * 6);
    const k = 1 - Math.exp(-dt * 8);
    this.opacity = reduced || !this.initialized ? act.opacity : lerp(this.opacity, act.opacity, k);
    this.amp = lerp(this.amp, act.amp, reduced || !this.initialized ? 1 : k);

    for (let i = 0; i < STAGE_BALLS; i++) {
      const b = act.balls[i];
      const ph = i * 1.7;
      const tx = b.p[0] + Math.sin(this.time * 0.7 + ph) * act.drift;
      const ty =
        b.p[1] +
        Math.cos(this.time * 0.55 + ph * 1.3) * act.drift +
        Math.max(-0.6, Math.min(0.6, this.scrollV * SCROLL_LAG[i]));
      const tz = b.p[2];
      const tr = b.r;
      this.springTo(i, tx, ty, tz, tr, dt, reduced);
      const o = i * 4;
      const lk = reduced || !this.initialized ? 1 : 1 - Math.exp(-dt * 7);
      this.look[o] = lerp(this.look[o], b.look.tint[0], lk);
      this.look[o + 1] = lerp(this.look[o + 1], b.look.tint[1], lk);
      this.look[o + 2] = lerp(this.look[o + 2], b.look.tint[2], lk);
      this.look[o + 3] = lerp(this.look[o + 3], b.look.film, lk);
      this.rough[i] = lerp(this.rough[i], b.look.rough, lk);
    }

    this.stepPointer(dt, reduced);
    this.initialized = true;

    if (this.ripple.str > 0) {
      this.ripple.age += dt;
      if (this.ripple.age > 3) this.ripple.str = 0;
    }
  }

  private springTo(i: number, x: number, y: number, z: number, r: number, dt: number, snap: boolean) {
    const o = i * 3;
    if (snap || !this.initialized) {
      this.pos[o] = x;
      this.pos[o + 1] = y;
      this.pos[o + 2] = z;
      this.rad[i] = r;
      this.vel.fill(0, o, o + 3);
      this.radV[i] = 0;
      return;
    }
    const kS = STIFF[i];
    const c = 2 * Math.sqrt(kS) * 0.5; // 감쇠비 0.5: 살짝 지나쳤다가 돌아온다
    const target = [x, y, z];
    for (let a = 0; a < 3; a++) {
      const acc = kS * (target[a] - this.pos[o + a]) - c * this.vel[o + a];
      this.vel[o + a] += acc * dt;
      this.pos[o + a] += this.vel[o + a] * dt;
    }
    const accR = kS * (r - this.rad[i]) - c * 1.1 * this.radV[i];
    this.radV[i] += accR * dt;
    this.rad[i] = Math.max(0, this.rad[i] + this.radV[i] * dt);
  }

  /** 마우스가 공 가까이 오면 작은 크롬 방울이 되어 본체에 붙었다 떨어진다. */
  private stepPointer(dt: number, reduced: boolean) {
    const d = STAGE_BALLS; // 마지막 칸
    const [px, py] = this.pointer.world;
    let near = Infinity;
    let nearI = -1;
    for (let i = 0; i < STAGE_BALLS; i++) {
      if (this.rad[i] < 0.03) continue;
      const dist = Math.hypot(this.pos[i * 3] - px, this.pos[i * 3 + 1] - py) - this.rad[i];
      if (dist < near) {
        near = dist;
        nearI = i;
      }
    }
    const reach = 0.55;
    const want = !reduced && this.pointer.active && near < reach ? 1 - Math.max(0, near) / reach : 0;
    this.dropR = lerp(this.dropR, want * 0.085, 1 - Math.exp(-dt * 10));
    const o = d * 3;
    this.pos[o] = px;
    this.pos[o + 1] = py;
    this.pos[o + 2] = nearI >= 0 ? this.pos[nearI * 3 + 2] + 0.15 : 0.2;
    this.rad[d] = this.dropR > 0.006 ? this.dropR : 0;
    this.look.set([0.95, 0.95, 0.97, 0], d * 4);
    this.rough[d] = 0;
    // 가장 가까운 공을 포인터 쪽으로 살짝 끌어당긴다.
    if (nearI >= 0 && want > 0) {
      const pull = want * 1.8 * dt;
      this.vel[nearI * 3] += (px - this.pos[nearI * 3]) * pull * 6;
      this.vel[nearI * 3 + 1] += (py - this.pos[nearI * 3 + 1]) * pull * 6;
    }
  }

  /* ─────────────── 렌더 ─────────────── */

  private draw() {
    const gl = this.gl;
    const u = this.uniforms;
    if (!this.program) return;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    for (let i = 0; i < BALL_COUNT; i++) {
      this.ballsU[i * 4] = this.pos[i * 3];
      this.ballsU[i * 4 + 1] = this.pos[i * 3 + 1];
      this.ballsU[i * 4 + 2] = this.pos[i * 3 + 2];
      this.ballsU[i * 4 + 3] = this.rad[i];
    }
    gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height);
    gl.uniform4fv(u.uBalls, this.ballsU);
    gl.uniform4fv(u.uLook, this.look);
    gl.uniform1fv(u.uRough, this.rough);
    gl.uniform1f(u.uTime, this.time);
    gl.uniform1f(u.uAmp, this.amp * (1 + this.energy * 0.9));
    gl.uniform1f(u.uEnvRot, this.envRot);
    gl.uniform1f(u.uEnergy, this.energy);
    gl.uniform1f(u.uOpacity, this.opacity);
    gl.uniform4f(u.uRipple, this.ripple.x, this.ripple.y, this.ripple.z, this.ripple.age);
    gl.uniform1f(u.uRippleStr, this.ripple.str);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private frame = (now: number) => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.frame);
    const dtMs = this.last ? now - this.last : 16.7;
    this.last = now;
    this.adapt(dtMs);
    const dt = Math.min(dtMs / 1000, 1 / 30);
    this.resize();
    // 스프링이 큰 dt에서 튀지 않게 나눠서 적분한다.
    const sub = dt > 1 / 90 ? 2 : 1;
    for (let s = 0; s < sub; s++) this.step(dt / sub);
    this.draw();
    this.markReady();
  };

  /** 느린 기기에서는 해상도를 단계적으로 낮춘다. */
  private adapt(dtMs: number) {
    this.frameEma = lerp(this.frameEma, dtMs, 0.05);
    if (this.frameEma > 24 && this.scale > 0.6) {
      this.slowFor += dtMs;
      if (this.slowFor > 1200) {
        this.scale = Math.max(0.6, this.scale * 0.8);
        this.slowFor = 0;
        this.frameEma = 16.7;
      }
    } else {
      this.slowFor = 0;
    }
  }

  private readyFrames = 0;
  private markReady() {
    if (this.ready) return;
    if (++this.readyFrames >= 2) {
      this.ready = true;
      this.opts.onReady?.();
    }
  }

  private renderOnce() {
    if (!this.program || this.disposed) return;
    this.resize();
    this.step(1 / 60);
    this.draw();
    this.markReady();
  }

  start() {
    if (!this.program || this.disposed) return;
    if (this.opts.reducedMotion) {
      // 움직임을 줄인 설정: 시간 애니메이션 없이 스크롤할 때만 다시 그린다.
      this.renderOnce();
      this.renderOnce();
      return;
    }
    if (this.running) return;
    this.running = true;
    this.last = 0;
    this.raf = requestAnimationFrame(this.frame);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  /** 화면 크기가 바뀌면(움직임 줄임 모드에서도) 한 번 다시 그린다. */
  invalidate() {
    if (this.opts.reducedMotion) this.renderOnce();
  }

  dispose() {
    this.disposed = true;
    this.stop();
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("pointerdown", this.onPointerDown);
    document.documentElement.removeEventListener("pointerleave", this.onPointerLeave);
    if (this.program) this.gl.deleteProgram(this.program);
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
