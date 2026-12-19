"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { CHROME_PRESETS, type ChromePreset } from "@/components/hero/presets";

// three.js 묶음은 이 컴포넌트가 화면에 붙을 때만 받는다.
const LiquidChrome = dynamic(() => import("@/components/hero/LiquidChrome"), {
  ssr: false,
});

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

/** 히어로가 화면 밖으로 나가면 렌더 루프를 멈추기 위한 관찰자. */
function useInView(ref: React.RefObject<HTMLElement | null>) {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "80px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return inView;
}

export default function HeroLab() {
  const heroRef = useRef<HTMLElement>(null);
  const [preset, setPreset] = useState<ChromePreset>("chrome");
  const [effects, setEffects] = useState(true);
  const systemReduced = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false
  );
  const [reducedOverride, setReducedOverride] = useState<boolean | null>(null);
  const reduced = reducedOverride ?? systemReduced;
  const [ready, setReady] = useState(false);
  const inView = useInView(heroRef);
  const pageVisible = useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState === "visible",
    () => true
  );

  return (
    <>
      <section
        ref={heroRef}
        className="relative left-1/2 -mt-24 h-[100svh] max-h-[960px] min-h-[640px] w-screen -translate-x-1/2 overflow-hidden"
      >
        {/* ─── 3D ─── */}
        <div
          className={`absolute inset-0 transition-opacity duration-[1600ms] ease-out ${
            ready ? "opacity-100" : "opacity-0"
          }`}
          style={{
            maskImage: "linear-gradient(to bottom, black 70%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, black 70%, transparent 100%)",
          }}
        >
          <LiquidChrome
            preset={preset}
            effects={effects}
            reducedMotion={reduced}
            eventSource={heroRef}
            onReady={() => setReady(true)}
            paused={!inView || !pageVisible}
          />
        </div>

        {/* ─── 카피 ─── */}
        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-3xl flex-col justify-end px-6 pb-24 pt-14 md:justify-center md:pb-0">
          <div className="pointer-events-auto flex max-w-xl flex-col gap-6">
            <div className="flex flex-col gap-3">
              <span className="text-xs font-medium uppercase tracking-widest text-muted">
                우원 · 소프트웨어 엔지니어 · 경력 5년+
              </span>
              <h1 className="text-[2rem] font-semibold leading-[1.15] tracking-tighter text-text-high sm:text-5xl">
                현업의 문제를 정의하고,
                <br />
                설계부터 운영까지 맡습니다.
              </h1>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-subtle">
              금융·의료·제조 분야에서 현업의 업무를 분석해 시스템으로 옮겨
              왔습니다. 금융 앱에서는 지면마다 따로 구현하던 광고 연동을 공통
              런타임 useAd로 통합했고, 사내 AI 과제로 VOC 응답 에이전트
              Polaris를 주도해 현장 시연까지 진행했습니다. 회사 밖에서는 스탬프
              서비스 포인토를 1인으로 기획·개발·운영합니다.
            </p>
            <div className="flex items-center gap-4">
              <Link
                href="/projects"
                className="rounded-md bg-surface/80 px-4 py-2 text-xs font-medium text-text backdrop-blur transition-colors hover:bg-border hover:text-text-high"
              >
                프로젝트 보기
              </Link>
              <Link
                href="/about#how-i-work"
                className="text-xs text-muted transition-colors hover:text-text"
              >
                일하는 방식 →
              </Link>
            </div>
          </div>
        </div>

        {/* ─── 실험 컨트롤 (lab 전용) ─── */}
        <div className="absolute right-3 top-16 z-20 flex flex-col items-end gap-2 md:bottom-6 md:right-6 md:top-auto">
          <div className="flex flex-wrap justify-end gap-1 rounded-full border border-hairline bg-bg/70 p-1 backdrop-blur">
            {(Object.keys(CHROME_PRESETS) as ChromePreset[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setPreset(key)}
                className={`rounded-full px-3 py-1 text-[11px] transition-colors ${
                  preset === key
                    ? "bg-text-high text-bg"
                    : "text-muted hover:text-text"
                }`}
              >
                {CHROME_PRESETS[key].label}
              </button>
            ))}
          </div>
          <div className="flex gap-1 rounded-full border border-hairline bg-bg/70 p-1 text-[11px] backdrop-blur">
            <button
              type="button"
              onClick={() => setEffects((v) => !v)}
              className="rounded-full px-3 py-1 text-muted transition-colors hover:text-text"
            >
              후처리 {effects ? "켬" : "끔"}
            </button>
            <button
              type="button"
              onClick={() => setReducedOverride(!reduced)}
              className="rounded-full px-3 py-1 text-muted transition-colors hover:text-text"
            >
              모션 {reduced ? "멈춤" : "켬"}
            </button>
          </div>
        </div>
      </section>

      <p className="pt-10 text-xs text-muted">
        Hero lab · 커서를 올리면 표면이 따라오고, 클릭하면 파동이 퍼집니다.
      </p>
    </>
  );
}
