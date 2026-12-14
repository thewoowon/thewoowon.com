/**
 * 리퀴드 크롬 정점 셰이더 조각.
 *
 * MeshPhysicalMaterial의 onBeforeCompile에 끼워 넣어, PBR 반사·클리어코트·이리데선스는
 * three.js 그대로 쓰고 형태(정점 위치와 법선)만 바꾼다.
 *
 * 형태 = 단위 구 위의 점 p를 바깥으로 field(p)만큼 민다.
 *   field = 도메인 워핑한 simplex noise 두 옥타브
 *         + 커서 쪽으로 부풀어 오르는 가우시안 범프
 *         + 클릭 지점에서 퍼지는 감쇠 파동
 * 법선은 접평면의 이웃 두 점을 같은 방식으로 밀어 외적으로 다시 구한다(해석적 재계산).
 */

// Ashima Arts / Stefan Gustavson, MIT License.
const SIMPLEX_3D = /* glsl */ `
vec3 lc_mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 lc_mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 lc_permute(vec4 x) { return lc_mod289(((x * 34.0) + 10.0) * x); }
vec4 lc_taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float lc_snoise(vec3 v) {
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
  i = lc_mod289(i);
  vec4 p = lc_permute(lc_permute(lc_permute(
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
  vec4 norm = lc_taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 105.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

const HEADER = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uFreq;
uniform float uSpeed;
uniform vec3 uPointer;
uniform float uPointerStrength;
uniform vec3 uRippleOrigin;
uniform float uRippleAge;
uniform float uRippleStrength;
${SIMPLEX_3D}

float lc_field(vec3 p) {
  float t = uTime * uSpeed;
  vec3 q = p * uFreq;
  vec3 warp = vec3(
    lc_snoise(q + vec3(0.0, t * 0.31, 0.0)),
    lc_snoise(q + vec3(5.2, -t * 0.27, 1.3)),
    lc_snoise(q + vec3(-3.1, 2.7, t * 0.23))
  );
  float n = lc_snoise(q + warp * 0.42 + vec3(t * 0.18));
  n += 0.12 * lc_snoise(q * 1.93 - warp * 0.3 - vec3(t * 0.21));

  float dp = distance(p, uPointer);
  float bump = uPointerStrength * exp(-dp * dp * 5.0);

  float dr = distance(p, uRippleOrigin);
  float ripple = uRippleStrength
    * sin(dr * 13.0 - uRippleAge * 9.0)
    * exp(-dr * 1.8)
    * smoothstep(0.0, 0.15, uRippleAge);

  return uAmp * n + 0.16 * bump + 0.05 * ripple;
}

vec3 lc_displace(vec3 dir) {
  return dir * (1.0 + lc_field(dir));
}
`;

const NORMAL_AND_POSITION = /* glsl */ `
vec3 lc_dir = normalize(position);
vec3 lc_ref = abs(lc_dir.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
vec3 lc_t = normalize(cross(lc_dir, lc_ref));
vec3 lc_b = normalize(cross(lc_dir, lc_t));
const float lc_eps = 0.0025;
vec3 lc_p0 = lc_displace(lc_dir);
vec3 lc_p1 = lc_displace(normalize(lc_dir + lc_t * lc_eps));
vec3 lc_p2 = lc_displace(normalize(lc_dir + lc_b * lc_eps));
vec3 objectNormal = normalize(cross(lc_p1 - lc_p0, lc_p2 - lc_p0));
if (dot(objectNormal, lc_dir) < 0.0) objectNormal = -objectNormal;
#ifdef USE_TANGENT
  vec3 objectTangent = vec3(tangent.xyz);
#endif
`;

export interface LiquidChromeUniforms {
  [name: string]: { value: unknown };
}

/** onBeforeCompile에서 정점 셰이더를 바꾼다. */
export function injectLiquidChrome(vertexShader: string): string {
  return vertexShader
    .replace("#include <common>", `#include <common>\n${HEADER}`)
    .replace("#include <beginnormal_vertex>", NORMAL_AND_POSITION)
    .replace("#include <begin_vertex>", "vec3 transformed = lc_p0;");
}
