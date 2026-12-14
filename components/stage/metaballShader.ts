/**
 * 화면 전체를 덮는 사각형 하나에 그리는 레이마칭 메타볼.
 * 공 여러 개의 거리장을 부드럽게 합쳐서(smooth union), 떨어지면 갈라지고 가까워지면 액체처럼 붙는다.
 * 환경(스튜디오 조명)도 텍스처 없이 방향 함수로 만든다.
 */

export const BALL_COUNT = 9; // 8개는 무대 연출, 1개는 포인터 방울

export const VERTEX_SHADER = /* glsl */ `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export function fragmentShader(steps: number) {
  return /* glsl */ `#version 300 es
precision highp float;

#define NB ${BALL_COUNT}
#define MAX_STEPS ${steps}

uniform vec2 uRes;
uniform float uTanHalf;
uniform float uCamZ;
uniform vec4 uBalls[NB];   // xyz, 반지름
uniform vec4 uLook[NB];    // 금속 반사색 rgb, 박막(무지갯빛) 정도
uniform float uRough[NB];
uniform float uK;
uniform float uTime;
uniform float uAmp;
uniform float uFreq;
uniform float uEnvRot;
uniform float uEnergy;
uniform float uOpacity;
uniform vec4 uRipple;      // xyz 중심, w 경과 시간
uniform float uRippleStr;

out vec4 outColor;

/* ── simplex noise (Ashima Arts, MIT) ── */
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 105.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

/* 다항식 smooth-min. y에는 b 쪽으로 섞인 비율을 돌려준다(재질·크기 블렌딩용). */
vec2 smin2(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  float m = h * h * 0.5;
  float s = m * k * 0.5;
  return a < b ? vec2(a - s, m) : vec2(b - s, 1.0 - m);
}

/* 공들을 합친 거리. rad에는 그 지점에서 섞인 공 크기를 돌려준다. */
float field(vec3 p, out float rad) {
  float d = 1e5;
  rad = 0.0;
  for (int i = 0; i < NB; i++) {
    vec4 b = uBalls[i];
    if (b.w < 0.002) continue;
    float di = length(p - b.xyz) - b.w;
    if (rad == 0.0) { d = di; rad = b.w; continue; }
    float k = uK * min(rad, b.w) + 0.04;
    vec2 r = smin2(d, di, k);
    d = r.x;
    rad = mix(rad, b.w, r.y);
  }
  return d;
}

float map(vec3 p) {
  float rad;
  float d = field(p, rad);
  float maxDisp = uAmp * rad * 1.15 + uRippleStr * 0.04;
  // 표면에서 멀면 노이즈를 건너뛰고, 변위 최댓값만큼 보수적으로 줄여서 돌려준다.
  if (d > maxDisp + 0.12) return d - maxDisp;
  // 작은 방울은 주름을 촘촘히 하지 않는다(매끈한 물방울 + 거리장 기울기 억제).
  float f = uFreq / max(rad, 0.32);
  vec3 q = p * f + vec3(0.0, uTime * 0.32, uTime * 0.21);
  vec3 w = q + 0.35 * vec3(snoise(q * 0.7 + 3.1), snoise(q * 0.7 + 7.7), 0.0);
  float n = snoise(w) + 0.14 * snoise(w * 2.3 + vec3(uTime * 0.4));
  float disp = n * uAmp * rad;
  vec3 rp = p - uRipple.xyz;
  float rl = length(rp);
  disp += uRippleStr * exp(-uRipple.w * 2.2) * sin(rl * 16.0 - uRipple.w * 13.0) * exp(-rl * 1.8) * 0.035;
  return d - disp;
}

/* 표면 한 점의 재질을 같은 방식으로 섞는다. */
void lookAt(vec3 p, out vec4 look, out float rough) {
  float d = 1e5;
  bool first = true;
  float rad = 0.0;
  look = vec4(0.9, 0.9, 0.92, 0.0);
  rough = 0.0;
  for (int i = 0; i < NB; i++) {
    vec4 b = uBalls[i];
    if (b.w < 0.002) continue;
    float di = length(p - b.xyz) - b.w;
    if (first) { d = di; rad = b.w; look = uLook[i]; rough = uRough[i]; first = false; continue; }
    float k = uK * min(rad, b.w) + 0.04;
    vec2 r = smin2(d, di, k);
    d = r.x;
    rad = mix(rad, b.w, r.y);
    look = mix(look, uLook[i], r.y);
    rough = mix(rough, uRough[i], r.y);
  }
}

vec3 calcNormal(vec3 p, float t) {
  float e = 0.0012 * t;
  const vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * map(p + k.xyy * e) +
    k.yyx * map(p + k.yyx * e) +
    k.yxy * map(p + k.yxy * e) +
    k.xxx * map(p + k.xxx * e));
}

float calcAO(vec3 p, vec3 n) {
  float occ = 0.0;
  float sca = 1.0;
  for (int i = 1; i <= 3; i++) {
    float h = 0.04 * float(i);
    occ += (h - map(p + n * h)) * sca;
    sca *= 0.7;
  }
  return clamp(1.0 - 2.4 * occ, 0.0, 1.0);
}

/* ── 스튜디오 조명: 위 소프트박스, 옆 스트립, 뒤쪽 얇은 선, 링, 카메라 쪽 계단식 채움광 ── */
float win(float x, float c, float w, float e) {
  return smoothstep(c - w - e, c - w + e, x) - smoothstep(c + w - e, c + w + e, x);
}

vec3 env(vec3 d, float e) {
  float c = cos(uEnvRot), s = sin(uEnvRot);
  d = vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z);
  float az = atan(d.x, d.z);
  float el = asin(clamp(d.y, -1.0, 1.0));

  vec3 col = vec3(0.006) + vec3(0.012) * smoothstep(-0.2, 1.0, d.y);
  // 위쪽 좁은 스트립 두 줄
  col += 3.2 * win(d.y, 0.9, 0.05, e) * win(d.x, 0.0, 0.32, e);
  col += 2.0 * win(d.y, 0.74, 0.018, e) * win(d.x, 0.05, 0.4, e);
  // 오른쪽 세로 스트립
  col += 3.0 * win(az, 1.3, 0.05, e) * win(el, 0.15, 0.6, e);
  col += 1.6 * win(az, 1.55, 0.015, e) * win(el, 0.1, 0.7, e);
  // 왼쪽 가는 스트립
  col += 2.2 * win(az, -1.45, 0.03, e) * win(el, 0.08, 0.65, e);
  col += 1.4 * win(az, -2.2, 0.02, e) * win(el, 0.2, 0.5, e);
  // 뒤쪽 가는 선(윤곽선에 걸린다)
  float back = smoothstep(0.25, 0.6, -d.z);
  col += 1.8 * back * (win(el, 0.06, 0.007, e) + win(el, 0.2, 0.007, e) + win(el, 0.34, 0.005, e));
  // 카메라 쪽 채움광: 위가 밝고 아래로 갈수록 어두워지는 넓은 띠 몇 줄
  float front = smoothstep(0.05, 0.5, d.z);
  float y = (0.95 - el) / 0.22;
  float bi = floor(y);
  float bf = fract(y);
  float stripe = smoothstep(0.0, 0.06 + e * 2.0, bf) * smoothstep(0.92, 0.86 - e * 2.0, bf);
  col += front * step(-0.45, el) * step(el, 0.95) * 0.14 * pow(0.62, bi) * stripe;
  // 링
  vec3 ax = normalize(vec3(-0.55, 0.45, 0.7));
  float ra = acos(clamp(dot(d, ax), -1.0, 1.0));
  col += 2.6 * win(ra, 0.16, 0.008, e);
  // 바닥
  col += 0.14 * smoothstep(-0.6 + e, -0.6 - e, d.y) * win(d.x, 0.0, 0.35, e);
  return col;
}

/* ── AgX 톤매핑(Blender 기본값과 같은 계열) ── */
vec3 agxContrast(vec3 x) {
  vec3 x2 = x * x;
  vec3 x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}
vec3 agx(vec3 v) {
  const mat3 m = mat3(
    0.842479062253094, 0.0423282422610123, 0.0423756549057051,
    0.0784335999999992, 0.878468636469772, 0.0784336,
    0.0792237451477643, 0.0791661274605434, 0.879142973793104);
  const mat3 mi = mat3(
    1.19687900512017, -0.0528968517574562, -0.0529716355144438,
    -0.0980208811401368, 1.15190312990417, -0.0980434501171241,
    -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
  const float lo = -12.47393;
  const float hi = 4.026069;
  v = m * v;
  v = clamp(log2(max(v, vec3(1e-10))), lo, hi);
  v = (v - lo) / (hi - lo);
  v = agxContrast(v);
  return clamp(mi * v, 0.0, 1.0);
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 uv = (gl_FragCoord.xy / uRes) * 2.0 - 1.0;
  float aspect = uRes.x / uRes.y;
  vec3 ro = vec3(0.0, 0.0, uCamZ);
  vec3 rd = normalize(vec3(uv.x * aspect * uTanHalf, uv.y * uTanHalf, -1.0));

  // 공들의 경계 구와 만나지 않는 픽셀은 바로 버린다(대부분의 화면).
  float tmin = 1e5;
  float tmax = -1.0;
  for (int i = 0; i < NB; i++) {
    vec4 b = uBalls[i];
    if (b.w < 0.002) continue;
    float R = b.w * (1.0 + uAmp * 1.6 + uK * 0.3) + 0.1 + uRippleStr * 0.04;
    vec3 oc = ro - b.xyz;
    float bb = dot(oc, rd);
    float h = bb * bb - (dot(oc, oc) - R * R);
    if (h > 0.0) {
      h = sqrt(h);
      tmin = min(tmin, -bb - h);
      tmax = max(tmax, -bb + h);
    }
  }
  if (tmax < 0.0) { outColor = vec4(0.0); return; }

  float t = max(tmin, 0.0);
  float minD = 1e5;
  float tAtMin = t;
  bool hit = false;
  bool escaped = false;
  for (int i = 0; i < MAX_STEPS; i++) {
    float d = map(ro + rd * t);
    if (d < minD) { minD = d; tAtMin = t; }
    if (d < 0.0004 * t) { hit = true; break; }
    t += d * (0.75 - uEnergy * 0.15);
    if (t > tmax) { escaped = true; break; }
  }
  // 걸음 수가 모자라 끝난 광선은 표면에 거의 닿은 것으로 본다(가장자리 반짝이 점 방지).
  if (!hit && !escaped && minD < 0.01) { hit = true; t = tAtMin; }

  // 표면을 스치고 지나간 광선은 가장 가까웠던 거리로 가장자리 안티에일리어싱을 한다.
  float pix = 2.0 * uTanHalf / uRes.y;
  float cover = hit ? 1.0 : 1.0 - smoothstep(0.0, pix * tAtMin * 1.2, minD);
  if (cover <= 0.001) { outColor = vec4(0.0); return; }
  float tt = hit ? t : tAtMin;
  vec3 p = ro + rd * tt;
  vec3 n = calcNormal(p, tt);

  vec4 look;
  float rough;
  lookAt(p, look, rough);

  vec3 v = -rd;
  float ndv = clamp(dot(n, v), 0.0, 1.0);
  vec3 r = reflect(rd, n);

  // 박막 간섭: 보는 각도에 따라 색이 돈다. 전환 중에는 에너지만큼 잠깐 번쩍인다.
  float film = clamp(look.a + uEnergy * 0.45, 0.0, 1.0);
  vec3 filmCol = 0.5 + 0.5 * cos(6.28318 * (vec3(0.0, 0.33, 0.67) + 1.7 * ndv + p.y * 0.35 + uTime * 0.04));
  vec3 f0 = mix(look.rgb, filmCol * 0.95 + 0.05, film * 0.8);
  vec3 fres = f0 + (1.0 - f0) * pow(1.0 - ndv, 5.0);

  float edge = 0.012 + rough * 0.6 + clamp(length(fwidth(r)) * 0.6, 0.0, 0.25);
  vec3 col = env(r, edge) * fres;
  col *= mix(0.55, 1.0, calcAO(p, n));

  col = agx(col * 1.1);
  col += (hash12(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * 0.035;

  float alpha = cover * uOpacity;
  outColor = vec4(col * alpha, alpha);
}
`;
}
