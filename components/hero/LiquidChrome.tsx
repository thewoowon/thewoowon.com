"use client";

/*
 * three.js 객체(재질·유니폼·스크래치 벡터)는 React 상태가 아니라 GPU 쪽 가변 상태다.
 * R3F는 useFrame에서 이것들을 매 프레임 직접 바꾸는 것을 전제로 하므로,
 * React Compiler의 불변성 규칙을 이 파일에서만 끈다.
 */
/* eslint-disable react-hooks/immutability */

import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import {
  Bloom,
  EffectComposer,
  Noise,
  ToneMapping,
} from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import { injectLiquidChrome } from "./liquidChromeShader";
import { CHROME_PRESETS, type ChromePreset } from "./presets";

/* ─────────────────────────── 오브젝트 ─────────────────────────── */

export type ChromeQuality = "high" | "low";

interface BlobProps {
  preset: ChromePreset;
  reducedMotion: boolean;
  quality: ChromeQuality;
  /** 0(히어로 맨 위) → 1(히어로를 다 지나침). 스크롤하면 페이지보다 느리게 따라오며 돈다. */
  scrollRef?: RefObject<number>;
}

const AMP = 0.2;

function Blob({ preset, reducedMotion, quality, scrollRef }: BlobProps) {
  const group = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const { viewport, camera, raycaster, pointer } = useThree();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmp: { value: 0 },
      uFreq: { value: 0.6 },
      uSpeed: { value: 1 },
      uPointer: { value: new THREE.Vector3(9, 9, 9) },
      uPointerStrength: { value: 0 },
      uRippleOrigin: { value: new THREE.Vector3(9, 9, 9) },
      uRippleAge: { value: 10 },
      uRippleStrength: { value: 0 },
    }),
    []
  );

  const geometry = useMemo(
    () => new THREE.IcosahedronGeometry(1, quality === "high" ? 72 : 44),
    [quality]
  );

  const material = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ metalness: 1 });
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = injectLiquidChrome(shader.vertexShader);
    };
    m.customProgramCacheKey = () => "liquid-chrome-v1";
    return m;
  }, [uniforms]);

  useEffect(() => {
    const p = CHROME_PRESETS[preset];
    material.color.set(p.color);
    material.roughness = p.roughness;
    material.clearcoat = p.clearcoat;
    material.clearcoatRoughness = p.clearcoatRoughness;
    material.envMapIntensity = p.envMapIntensity;
    material.iridescence = p.iridescence;
    material.iridescenceIOR = 1.45;
    material.iridescenceThicknessRange = [120, 680];
    material.needsUpdate = true;
  }, [material, preset]);

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  // 클릭 지점에서 파동.
  const lastHit = useRef(new THREE.Vector3(9, 9, 9));
  const hovering = useRef(false);
  useEffect(() => {
    const onDown = () => {
      if (!hovering.current) return;
      uniforms.uRippleOrigin.value.copy(lastHit.current);
      uniforms.uRippleAge.value = 0;
      uniforms.uRippleStrength.value = 1;
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [uniforms]);

  const sphere = useMemo(() => new THREE.Sphere(), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const local = useMemo(() => new THREE.Vector3(), []);
  // 모션을 줄인 경우엔 등장 애니메이션 없이 완성된 형태로 바로 그린다.
  const intro = useRef(reducedMotion ? 1 : 0);

  // 화면 비율에 따라 위치·크기. 넓으면 오른쪽, 좁으면 위쪽 가운데.
  const wide = viewport.aspect > 1.15;
  const scale = wide
    ? Math.min(viewport.height * 0.27, viewport.width * 0.16)
    : Math.min(viewport.width * 0.34, viewport.height * 0.2);
  const position: [number, number, number] = wide
    ? [viewport.width * 0.285, viewport.height * 0.02, 0]
    : [0, viewport.height * 0.2, 0];

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 20);
    const g = group.current;
    const m = mesh.current;
    if (!g || !m) return;

    // 등장: 작게 시작해 커지면서 표면이 살아난다.
    intro.current = Math.min(1, intro.current + delta * 0.55);
    const e = 1 - Math.pow(1 - intro.current, 4);
    const scroll = Math.min(1, Math.max(0, scrollRef?.current ?? 0));
    g.scale.setScalar(scale * (0.72 + 0.28 * e) * (1 - 0.12 * scroll));
    uniforms.uAmp.value = AMP * e;

    if (!reducedMotion) uniforms.uTime.value += delta;

    // 커서 → 구 표면 위의 점(로컬 좌표).
    raycaster.setFromCamera(pointer, camera);
    m.getWorldPosition(sphere.center);
    sphere.radius = g.scale.x * 1.2;
    const isHit = raycaster.ray.intersectSphere(sphere, hit) !== null;
    hovering.current = isHit;
    if (isHit) {
      local.copy(hit);
      m.worldToLocal(local).normalize();
      lastHit.current.copy(local);
      uniforms.uPointer.value.lerp(local, 1 - Math.exp(-delta * 8));
    }
    uniforms.uPointerStrength.value = THREE.MathUtils.damp(
      uniforms.uPointerStrength.value,
      isHit && !reducedMotion ? 1 : 0,
      4,
      delta
    );

    // 파동 감쇠.
    uniforms.uRippleAge.value += delta;
    uniforms.uRippleStrength.value = THREE.MathUtils.damp(
      uniforms.uRippleStrength.value,
      0,
      1.1,
      delta
    );

    // 느린 자전 + 커서 쪽으로 기울기.
    if (!reducedMotion) m.rotation.y += delta * 0.09;
    m.rotation.x = scroll * 0.9;
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -pointer.y * 0.22, 2.5, delta);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, pointer.x * -0.12, 2.5, delta);
    g.position.y =
      position[1] +
      // 페이지보다 느리게 올라가도록 캔버스 안에서는 아래로 끌어내린다(패럴랙스).
      -scroll * viewport.height * 0.3 +
      (reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.6) * 0.04 * scale);
  });

  return (
    <group ref={group} position={position}>
      <mesh ref={mesh} geometry={geometry} material={material} />
    </group>
  );
}

/* ─────────────────────────── 조명 환경 ─────────────────────────── */

/** 카메라 뒤 보조광 띠. 위에서 아래로 지수적으로 어두워져 부드러운 그라디언트처럼 반사된다. */
const FILL_BANDS: [number, number][] = Array.from({ length: 20 }, (_, i) => [
  6.6 - i * 0.7,
  0.28 * Math.pow(0.85, i),
]);

/** HDR 파일 없이 스튜디오 조명판으로 반사 환경을 만든다. 천천히 돌아 반사광이 표면을 쓸고 지나간다. */
function Studio({ reducedMotion }: { reducedMotion: boolean }) {
  const rig = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (rig.current && !reducedMotion) rig.current.rotation.y += delta * 0.05;
  });
  return (
    <Environment resolution={512} frames={reducedMotion ? 1 : Infinity}>
      <color attach="background" args={["#040404"]} />
      <group ref={rig}>
        {/* 머리 위 긴 띠 */}
        <Lightformer form="rect" intensity={5} position={[0, 6, -2]} rotation-x={Math.PI / 2} scale={[14, 1.2, 1]} />
        {/* 좌우 세로 스트립 */}
        <Lightformer form="rect" intensity={3.2} position={[-6, 1, 0]} rotation-y={Math.PI / 2} scale={[0.35, 12, 1]} />
        <Lightformer form="rect" intensity={3.2} position={[6, 1, 0]} rotation-y={-Math.PI / 2} scale={[0.35, 12, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-4.5, -1, 4]} rotation-y={Math.PI / 3} scale={[0.2, 10, 1]} />
        {/* 뒤쪽 가로 띠들 */}
        {[-2.4, -0.8, 0.8, 2.4].map((y, i) => (
          <Lightformer key={y} form="rect" intensity={1.2 + i * 0.35} position={[0, y, -8]} scale={[16, 0.12, 1]} />
        ))}
        {/* 정면 링: 눈에 잡히는 원형 하이라이트 */}
        <Lightformer form="ring" intensity={2.4} position={[3, 3, 7]} scale={2.2} />
        {/* 카메라 뒤 넓은 보조광: 정면에 중간 톤을 깔아 실루엣이 살아나게 */}
        {FILL_BANDS.map(([y, intensity]) => (
          <Lightformer key={y} form="rect" intensity={intensity} position={[0, y, 12]} rotation-y={Math.PI} scale={[30, 0.74, 1]} />
        ))}
        {/* 바닥 반사 */}
        <Lightformer form="rect" intensity={0.35} position={[0, -6, 0]} rotation-x={-Math.PI / 2} scale={[14, 1.6, 1]} />
      </group>
    </Environment>
  );
}

/* ─────────────────────────── 준비 신호 ─────────────────────────── */

/** 셰이더 컴파일이 끝나고 실제로 몇 프레임이 그려진 뒤에 알린다. 그 전에 페이드인하면 빈 화면이 보인다. */
function ReadySignal({ onReady }: { onReady?: () => void }) {
  const frames = useRef(0);
  useFrame((state) => {
    frames.current += 1;
    // frameloop="demand"(모션 줄임)에서도 몇 프레임은 그려야 환경맵·후처리가 채워진다.
    if (frames.current < 3) state.invalidate();
    if (frames.current === 3) onReady?.();
  });
  return null;
}

/* ─────────────────────────── 캔버스 ─────────────────────────── */

export interface LiquidChromeProps {
  preset?: ChromePreset;
  /** 포인터 이벤트를 받을 요소. 캔버스 위에 텍스트가 겹쳐도 커서를 따라가게 한다. */
  eventSource?: RefObject<HTMLElement | null>;
  reducedMotion?: boolean;
  effects?: boolean;
  /** 화면 밖이거나 탭이 가려졌을 때 렌더 루프를 멈춘다. */
  paused?: boolean;
  /** low: 모바일·저사양. 정점 수·해상도·안티에일리어싱을 낮춘다. */
  quality?: ChromeQuality;
  scrollRef?: RefObject<number>;
  onReady?: () => void;
}

export default function LiquidChrome({
  preset = "chrome",
  eventSource,
  reducedMotion = false,
  effects = true,
  paused = false,
  quality = "high",
  scrollRef,
  onReady,
}: LiquidChromeProps) {
  return (
    <Canvas
      dpr={quality === "high" ? [1, 1.75] : [1, 1.5]}
      frameloop={paused ? "never" : reducedMotion ? "demand" : "always"}
      camera={{ position: [0, 0, 6], fov: 32 }}
      gl={{ antialias: false, powerPreference: "high-performance", alpha: true, premultipliedAlpha: false }}
      eventSource={eventSource as RefObject<HTMLElement> | undefined}
      eventPrefix="client"
      aria-hidden
    >
      <ReadySignal onReady={onReady} />
      <Studio reducedMotion={reducedMotion} />
      <Blob preset={preset} reducedMotion={reducedMotion} quality={quality} scrollRef={scrollRef} />
      {effects && (
        <EffectComposer multisampling={quality === "high" ? 4 : 0}>
          <Bloom mipmapBlur luminanceThreshold={0.85} luminanceSmoothing={0.2} intensity={0.4} radius={0.65} />
          <ToneMapping mode={ToneMappingMode.AGX} />
          <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.03} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
