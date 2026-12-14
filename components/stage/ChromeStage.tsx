"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { StageEngine, StageQuality } from "./engine";

/* ─────────────────────────── 기기 판단 ─────────────────────────── */

type Capability = "none" | StageQuality;

let cachedCapability: Capability | null = null;

/**
 * WebGL2가 없거나 데이터 절약 모드면 띄우지 않는다(텍스트만).
 * 터치 기기·좁은 화면·메모리가 적은 기기는 낮은 품질로 띄운다.
 */
function detectCapability(): Capability {
  if (cachedCapability) return cachedCapability;
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  let result: Capability = "high";
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) result = "none";
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    result = "none";
  }
  if (nav.connection?.saveData) result = "none";
  if (
    result === "high" &&
    (window.matchMedia("(pointer: coarse)").matches ||
      window.innerWidth < 768 ||
      (nav.deviceMemory !== undefined && nav.deviceMemory <= 4))
  ) {
    result = "low";
  }
  cachedCapability = result;
  return result;
}

const noopSubscribe = () => () => {};
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/* ─────────────────────────── 스크롤 → 장면 ─────────────────────────── */

/** 섹션 머리가 화면 이 높이(55%)를 지날 때 다음 장면으로 넘어간다. */
const ANCHOR = 0.55;

interface Stops {
  names: string[];
  at: number[]; // 장면 i가 시작되는 scrollY
}

function measure(): Stops {
  const els = Array.from(document.querySelectorAll<HTMLElement>("[data-act]"));
  const vh = window.innerHeight;
  const max = Math.max(0, document.documentElement.scrollHeight - vh);
  const names = els.map((el) => el.dataset.act ?? "now");
  const at = els.map((el, i) => {
    if (i === 0) return 0;
    const top = el.getBoundingClientRect().top + window.scrollY;
    return Math.min(Math.max(top - vh * ANCHOR, 0), max);
  });
  // 페이지 끝에 몰린 장면도 마지막까지 차례로 지나가게 간격을 벌린다.
  for (let i = at.length - 2; i >= 1; i--) at[i] = Math.min(at[i], at[i + 1] - 80);
  for (let i = 1; i < at.length; i++) at[i] = Math.max(at[i], at[i - 1] + 1);
  return { names, at };
}

function actPosition(stops: Stops, y: number) {
  const { at } = stops;
  if (at.length < 2) return 0;
  for (let i = at.length - 1; i >= 0; i--) {
    if (y >= at[i]) {
      if (i === at.length - 1) return i;
      return i + (y - at[i]) / (at[i + 1] - at[i]);
    }
  }
  return 0;
}

/* ─────────────────────────── 무대 ─────────────────────────── */

/**
 * 페이지 뒤에 고정된 캔버스. 스크롤을 내리는 동안 공들이 따라오면서
 * 섹션(data-act)마다 흩어지고, 이어지고, 합쳐지고, 색이 바뀐다.
 */
export default function ChromeStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  const capability = useSyncExternalStore<Capability>(
    noopSubscribe,
    detectCapability,
    () => "none"
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || capability === "none") return;

    let engine: StageEngine | null = null;
    let stops: Stops = { names: ["hero"], at: [0] };
    let frame = 0;
    let cancelled = false;

    const sync = () => {
      frame = 0;
      engine?.setScroll(actPosition(stops, window.scrollY), window.scrollY);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    const remeasure = () => {
      stops = measure();
      engine?.setActs(stops.names);
      sync();
      engine?.invalidate();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") engine?.start();
      else engine?.stop();
    };

    // 렌더러는 첫 화면이 그려진 뒤에 따로 받는다.
    import("./engine").then(({ StageEngine }) => {
      if (cancelled) return;
      try {
        engine = new StageEngine(canvas, {
          quality: capability,
          reducedMotion,
          onReady: () => setReady(true),
        });
      } catch {
        return;
      }
      remeasure();
    });

    const ro = new ResizeObserver(remeasure);
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", remeasure);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", remeasure);
      document.removeEventListener("visibilitychange", onVisibility);
      if (frame) cancelAnimationFrame(frame);
      engine?.dispose();
    };
  }, [capability, reducedMotion]);

  if (capability === "none") return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none fixed inset-0 -z-10 h-full w-full transition-opacity duration-[1400ms] ease-out ${
        ready ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
