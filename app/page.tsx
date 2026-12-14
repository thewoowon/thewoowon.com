import Link from "next/link";
import { getAllPosts } from "@/lib/mdx";
import ProjectCard from "@/components/blocks/ProjectCard";
import ResearchCard from "@/components/blocks/ResearchCard";
import SectionHeader from "@/components/blocks/SectionHeader";
import HeroChrome from "@/components/hero/HeroChrome";
import ChromeStage from "@/components/stage/ChromeStage";

// 수치는 포트폴리오 v4.0.2·v4.1.0 대표 지표와 같게 유지한다.
// 공개 페이지는 두 포지션(Frontend / Product, Forward Deployed)에 공통인 사실만 쓴다.
const METRICS = [
  ["3일 → 1시간", "페이지당 광고 적용 공수 (KB useAd)"],
  ["995명", "포인토 30일 활성 고객 (2026-12-03)"],
  ["54명", "쿠폰 유실 피해 전원 복원"],
  ["5회", "AI 해커톤 전체 1위 (수상 7회 중)"],
];

export default function HomePage() {
  const projects = getAllPosts("projects").slice(0, 4);
  const research = getAllPosts("research").slice(0, 3);

  return (
    <div className="flex flex-col gap-20">
      {/* 페이지 뒤에 고정된 크롬 무대. 아래 data-act 섹션마다 형태가 바뀐다(브라우저에서만). */}
      <ChromeStage />

      {/* ─── Hero ─── */}
      <HeroChrome>
        <div className="flex max-w-xl flex-col gap-6">
          <div className="flex flex-col gap-3">
            <span className="text-xs font-medium uppercase tracking-widest text-muted">
              우원 · 풀스택 엔지니어 · 경력 5년+
            </span>
            <h1 className="text-[2rem] font-semibold leading-[1.15] tracking-tighter text-text-high sm:text-5xl">
              현업의 문제를 정의하고,
              <br />
              만들어서 운영까지 맡습니다.
            </h1>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-subtle">
            금융·의료·제조 현장에서 5년 넘게 개발했습니다. KB국민은행에서는
            광고 연동을 공통 런타임 useAd로 묶어 페이지 하나에 평균 3일 걸리던
            작업을 1시간 안으로 줄였고, AI Chapter 사내 과제로 VOC 응답
            에이전트 Polaris를 주도했습니다. 2025년 4월부터는 스탬프 서비스
            포인토를 혼자 만들어 운영하고 있습니다.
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
      </HeroChrome>

      {/* ─── 대표 성과 스트립 ─── */}
      <section data-act="metrics" className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
          {METRICS.map(([value, label]) => (
            <div key={label} className="flex flex-col gap-1 bg-bg p-4">
              <span className="text-2xl font-semibold tracking-tight tabular-nums text-text-high">
                {value}
              </span>
              <span className="text-[11px] leading-snug text-muted">{label}</span>
            </div>
          ))}
        </div>
        <p className="text-[11px] leading-relaxed text-muted">
          KB는 사내 광고 운영 지표(기획·QA·배포를 뺀 순수 개발 공수), 포인토는
          운영 로그 실측(전화번호 중복 제거, 데모 매장 제외), 수상은 주최 측 발표
          기준입니다.
        </p>
      </section>

      {/* ─── 대표 프로젝트 ─── */}
      {projects.length > 0 && (
        <section data-act="projects">
          <SectionHeader title="대표 프로젝트" href="/projects" />
          <div className="flex flex-col gap-3">
            {projects.map((post) => (
              <ProjectCard key={post.slug} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* ─── Boundary-First (설계 규격) ─── */}
      <Link
        data-act="boundary"
        href="/boundary-first"
        className="group flex flex-col gap-3 rounded-lg border border-hairline bg-raised p-6 transition-colors hover:border-border"
      >
        <span className="text-xs font-medium uppercase tracking-widest text-muted">
          Boundary-First
        </span>
        <p className="font-mono text-sm text-text-high">
          화면에서 시작하지 마라. 경계에서 시작하라.
        </p>
        <p className="max-w-lg text-sm leading-relaxed text-subtle">
          라우팅·상태·도메인·통합·실패·런타임의 경계부터 정하는 프론트엔드 설계
          규격입니다. React·Next.js·React Native에 함께 쓰고, 규칙은 아키텍처
          검증기로 강제합니다.
        </p>
        <span className="text-xs text-muted transition-colors group-hover:text-text">
          규격 보기 →
        </span>
      </Link>

      {/* ─── 연구 ─── */}
      {research.length > 0 && (
        <section data-act="research">
          <SectionHeader title="연구" href="/research" />
          <div className="flex flex-col gap-3">
            {research.map((post) => (
              <ResearchCard key={post.slug} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* ─── 현재 집중 (Now 티저) ─── */}
      <section data-act="now" className="border-t border-border pt-10">
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">
              지금 (Now)
            </span>
            <p className="max-w-sm text-sm text-subtle">
              포인토를 운영하면서 Boundary-First 설계 규격을 정리하고 있습니다.
            </p>
          </div>
          <Link
            href="/now"
            className="text-xs text-muted transition-colors hover:text-text"
          >
            더 보기 →
          </Link>
        </div>
      </section>
    </div>
  );
}
