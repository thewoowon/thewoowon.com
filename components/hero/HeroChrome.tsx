"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";
import dynamic from "next/dynamic";

// three.js 묶음은 히어로가 붙은 뒤에만 따로 받는다. 텍스트(h1)는 서버에서 먼저 그려진다.
const LiquidChrome = dynamic(() => import("./LiquidChrome"), { ssr: false });

/* ─────────────────────────── 기기 판단 ─────────────────────────── */

type Capability = "none" | "low" | "high";

let cachedCapability: Capability | null = null;

/**
 * WebGL2가 없거나 데이터 절약 모드면 3D를 띄우지 않는다(텍스트만).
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

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

function useInView(ref: RefObject<HTMLElement | null>) {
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

/* ─────────────────────────── 히어로 ─────────────────────────── */

export default function HeroChrome({ children }: { children: ReactNode }) {
  const heroRef = useRef<HTMLElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef(0);
  const [ready, setReady] = useState(false);

  // 서버에서는 "none"이라 캔버스를 그리지 않고, 브라우저에서 한 번 판단한다.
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
  const pageVisible = useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState === "visible",
    () => true
  );
  const inView = useInView(heroRef);

  // 스크롤 진행도. 리렌더 없이 ref와 스타일만 바꾼다.
  useEffect(() => {
    if (capability === "none") return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = heroRef.current;
      if (!el) return;
      const progress = Math.min(1, Math.max(0, window.scrollY / (el.offsetHeight * 0.85)));
      scrollRef.current = progress;
      if (fadeRef.current) fadeRef.current.style.opacity = String(1 - progress * 0.85);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [capability]);

  return (
    <section
      ref={heroRef}
      className="relative left-1/2 -mt-24 h-[100svh] max-h-[960px] min-h-[640px] w-screen -translate-x-1/2 overflow-hidden"
    >
      {capability !== "none" && (
        <div ref={fadeRef} aria-hidden className="absolute inset-0">
          <div
            className={`absolute inset-0 transition-opacity duration-[1600ms] ease-out ${
              ready ? "opacity-100" : "opacity-0"
            }`}
            style={{
              maskImage: "linear-gradient(to bottom, black 72%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(to bottom, black 72%, transparent 100%)",
            }}
          >
            <LiquidChrome
              preset="chrome"
              quality={capability}
              reducedMotion={reducedMotion}
              paused={!inView || !pageVisible}
              eventSource={heroRef}
              scrollRef={scrollRef}
              onReady={() => setReady(true)}
            />
          </div>
        </div>
      )}

      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-3xl flex-col justify-end px-6 pb-20 pt-14 md:justify-center md:pb-0">
        <div className="pointer-events-auto">{children}</div>
      </div>
    </section>
  );
}
