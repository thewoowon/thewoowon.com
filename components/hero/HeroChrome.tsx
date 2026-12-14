import type { ReactNode } from "react";

/**
 * 화면 너비 전체를 쓰는 히어로 자리. 크롬 오브젝트는 페이지 뒤에 고정된
 * ChromeStage가 그리고, 이 섹션은 그 첫 장면(data-act="hero")의 기준이 된다.
 */
export default function HeroChrome({ children }: { children: ReactNode }) {
  return (
    <section
      data-act="hero"
      className="relative left-1/2 -mt-24 h-[100svh] max-h-[960px] min-h-[640px] w-screen -translate-x-1/2"
    >
      <div className="relative mx-auto flex h-full max-w-3xl flex-col justify-end px-6 pb-20 pt-14 md:justify-center md:pb-0">
        {children}
      </div>
    </section>
  );
}
