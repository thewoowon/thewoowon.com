/**
 * 홈 페이지의 섹션(data-act)마다 공들이 어디에, 어떤 크기·색으로 있을지 정한다.
 * 좌표는 카메라에서 본 월드 단위(화면 가운데가 0, 위가 +y)다.
 * 숨은 공은 반지름 0으로 다른 공 안에 겹쳐 두어서, 나타날 때 본체에서 떨어져 나오고
 * 사라질 때 본체로 빨려 들어가게 한다.
 */

export type Vec3 = [number, number, number];

export interface Look {
  tint: Vec3; // 금속 반사색(선형)
  film: number; // 박막 간섭(무지갯빛) 0–1
  rough: number;
}

export interface Ball {
  p: Vec3;
  r: number;
  look: Look;
}

export interface Act {
  balls: Ball[]; // STAGE_BALLS개
  amp: number; // 표면 출렁임
  opacity: number;
  drift: number; // 제자리 흔들림 크기(월드 단위)
}

export interface Geo {
  W: number;
  H: number;
  /** 오른쪽 여백(본문 바깥) 가운데 x. 왼쪽은 -gx. */
  gx: number;
  /** 여백 폭 */
  gw: number;
  /** 여백이 좁아서 화면 가장자리에 걸쳐 두는 배치 */
  narrow: boolean;
}

export const STAGE_BALLS = 8;

export const LOOKS = {
  chrome: { tint: [0.93, 0.93, 0.95], film: 0, rough: 0 },
  iridescent: { tint: [0.9, 0.9, 0.92], film: 1, rough: 0 },
  gold: { tint: [1.0, 0.64, 0.2], film: 0, rough: 0.01 },
  cobalt: { tint: [0.2, 0.38, 1.0], film: 0.12, rough: 0.02 },
  graphite: { tint: [0.3, 0.3, 0.33], film: 0, rough: 0.1 },
} satisfies Record<string, Look>;

function hidden(host: Ball): Ball {
  return { p: [host.p[0], host.p[1], host.p[2]], r: 0, look: host.look };
}

function fill(visible: Ball[], host = 0): Ball[] {
  const balls = visible.slice(0, STAGE_BALLS);
  while (balls.length < STAGE_BALLS) balls.push(hidden(visible[host]));
  return balls;
}

/** 큰 덩어리 곁을 도는 작은 위성. 앞뒤로 돌며 가끔 본체에 닿아 목이 생긴다. */
function moon(c: Vec3, R: number, t: number, look: Look, speed = 0.5): Ball {
  const a = t * speed;
  return {
    p: [c[0] + Math.cos(a) * R * 1.2, c[1] + Math.sin(a * 0.7) * R * 0.35, c[2] + Math.sin(a) * R * 1.2],
    r: R * 0.15,
    look,
  };
}

/* ─────────────────────────── 장면 ─────────────────────────── */

function hero(g: Geo, t: number): Act {
  const wide = g.W / g.H > 1.15;
  const R = wide ? Math.min(g.H * 0.27, g.W * 0.16) : Math.min(g.W * 0.34, g.H * 0.2);
  const c: Vec3 = wide ? [g.W * 0.285, g.H * 0.02, 0] : [0, g.H * 0.2, 0];
  const main = { p: c, r: R, look: LOOKS.chrome };
  return {
    balls: fill([main, moon(c, R, t, LOOKS.chrome)]),
    amp: 0.2,
    opacity: 1,
    drift: 0.02,
  };
}

/** 여러 방울로 흩어진다. 무지갯빛. */
function metrics(g: Geo): Act {
  const L = LOOKS.iridescent;
  if (g.narrow) {
    const u = g.H * 0.05;
    const e = g.W / 2;
    const spots: [number, number, number][] = [
      [e - u * 0.3, 0.28, 1.1],
      [e - u * 0.9, 0.12, 0.6],
      [e - u * 0.1, -0.05, 0.85],
      [e - u * 0.7, -0.3, 0.5],
      [-e + u * 0.4, 0.22, 0.8],
      [-e + u * 0.1, -0.12, 1.0],
      [-e + u * 0.8, -0.34, 0.55],
    ];
    return {
      balls: fill(spots.map(([x, y, s], i) => ({ p: [x, y * g.H, (i % 3) * 0.12 - 0.12], r: u * s, look: L }))),
      amp: 0.12,
      opacity: 0.75,
      drift: 0.05,
    };
  }
  const u = Math.min(g.gw * 0.22, g.H * 0.075);
  const { gx, gw, H } = g;
  const spots: [number, number, number, number][] = [
    [gx - gw * 0.15, H * 0.24, 0.62, 0.1],
    [gx + gw * 0.22, H * 0.07, 0.36, -0.2],
    [gx - gw * 0.05, -H * 0.12, 0.48, 0.25],
    [gx + gw * 0.18, -H * 0.31, 0.3, 0],
    [-gx + gw * 0.12, H * 0.3, 0.42, -0.1],
    [-gx - gw * 0.16, H * 0.02, 0.58, 0.2],
    [-gx + gw * 0.14, -H * 0.24, 0.34, -0.25],
  ];
  return {
    balls: fill(spots.map(([x, y, s, z]) => ({ p: [x, y, z], r: u * s, look: L }))),
    amp: 0.12,
    opacity: 1,
    drift: 0.09,
  };
}

/** 오른쪽 여백을 따라 이어진 금빛 사슬. 구슬이 오르내리며 붙었다 떨어진다. */
function projects(g: Geo, t: number): Act {
  const L = LOOKS.gold;
  const n = 7;
  const radii = [0.62, 0.5, 0.72, 0.46, 0.66, 0.52, 0.4];
  const narrow = g.narrow;
  const u = narrow ? g.H * 0.05 : Math.min(g.gw * 0.22, g.H * 0.075);
  const x0 = narrow ? g.W / 2 + u * 0.15 : g.gx;
  const sway = narrow ? u * 0.4 : g.gw * 0.1;
  const span = g.H * (narrow ? 0.6 : 0.5);
  const balls: Ball[] = [];
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1);
    balls.push({
      p: [
        x0 + Math.sin(i * 1.3 + t * 0.8) * sway,
        span / 2 - k * span + Math.sin(t * 1.1 + i * 0.9) * u * 0.35,
        Math.cos(i * 1.7 + t * 0.6) * 0.15,
      ],
      r: u * radii[i] * (narrow ? 1.35 : 1.15),
      look: L,
    });
  }
  return { balls: fill(balls, 3), amp: 0.16, opacity: narrow ? 0.75 : 1, drift: 0.02 };
}

/** 왼쪽 여백에서 하나로 합쳐진 코발트 덩어리. */
function boundary(g: Geo, t: number): Act {
  const L = LOOKS.cobalt;
  const R = g.narrow ? g.H * 0.12 : Math.min(g.gw * 0.3, g.H * 0.14);
  const c: Vec3 = g.narrow ? [-g.W / 2 - R * 0.2, g.H * 0.05, 0] : [-g.gx, g.H * 0.02, 0];
  return {
    balls: fill([{ p: c, r: R, look: L }, moon(c, R, t + 2, L, -0.7)]),
    amp: 0.24,
    opacity: g.narrow ? 0.75 : 1,
    drift: 0.02,
  };
}

/** 세 덩어리가 서로를 돈다. 가까워질 때마다 세잎 모양으로 이어진다. */
function research(g: Geo, t: number): Act {
  const L = LOOKS.graphite;
  const narrow = g.narrow;
  const u = narrow ? g.H * 0.05 : Math.min(g.gw * 0.22, g.H * 0.075);
  const c: Vec3 = narrow ? [g.W / 2, 0, 0] : [g.gx, -g.H * 0.02, 0];
  const rho = narrow ? u * 1.3 : Math.min(g.gw * 0.2, u * 1.1);
  const balls: Ball[] = [0, 1, 2].map((i) => {
    const a = t * 0.6 + (i * Math.PI * 2) / 3;
    return {
      p: [c[0] + Math.cos(a) * rho, c[1] + Math.sin(a) * rho * 1.15, Math.sin(a) * 0.3],
      r: u * (narrow ? 0.95 : 0.78),
      look: i === 1 ? LOOKS.chrome : L,
    };
  });
  return { balls: fill(balls), amp: 0.1, opacity: narrow ? 0.75 : 1, drift: 0.01 };
}

/** 작은 크롬 하나로 가라앉는다. */
function now(g: Geo, t: number): Act {
  const u = g.narrow ? g.H * 0.05 : Math.min(g.gw * 0.22, g.H * 0.075);
  const R = u * (g.narrow ? 1.4 : 1.05);
  const c: Vec3 = g.narrow ? [g.W / 2 - R * 0.2, -g.H * 0.08, 0] : [g.gx, -g.H * 0.08, 0];
  return {
    balls: fill([{ p: c, r: R, look: LOOKS.chrome }, moon(c, R, t, LOOKS.chrome, 0.8)]),
    amp: 0.12,
    opacity: g.narrow ? 0.75 : 1,
    drift: 0.03,
  };
}

const ACTS: Record<string, (g: Geo, t: number) => Act> = {
  hero,
  metrics,
  projects,
  boundary,
  research,
  now,
};

export function actFor(name: string, g: Geo, t: number): Act {
  return (ACTS[name] ?? now)(g, t);
}
