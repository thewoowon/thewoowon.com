import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/site";

// 모든 사실(기간·수치·수상)은 이력서·포트폴리오·경력기술서와 같게 유지한다.
// 기준 문서: v4.0.x(소프트웨어 엔지니어), v4.1.x(FDE), v4.2.x(PM).
// 공개 페이지는 세 포지션에 공통인 사실만 쓰고, 포지션 이름과 회사명은 쓰지 않는다.

export const metadata: Metadata = {
  title: "어바웃",
  description:
    "금융·의료·제조 분야와 1인 운영 서비스에서 문제 정의부터 운영까지 맡아 온 소프트웨어 엔지니어 우원의 일하는 방식·경력·연구·수상.",
  alternates: { canonical: `${siteConfig.url}/about` },
  openGraph: {
    title: `어바웃 — ${siteConfig.name}`,
    description:
      "금융·의료·제조 분야와 1인 운영 서비스에서 문제 정의부터 운영까지 맡아 온 소프트웨어 엔지니어 우원.",
    url: `${siteConfig.url}/about`,
  },
};

const STEPS = [
  ["01", "발견", "Discovery", "지금 누가 어떤 순서로 일하고, 어디서 막히는가", "업무 흐름 · 병목"],
  ["02", "정의", "Definition", "무엇이 해결되면 성공이라고 볼 것인가", "문제 · 성공 기준"],
  ["03", "결정 · 합의", "Decision & Alignment", "범위를 어디까지 잡고, 무엇을 하지 않을 것인가", "적용 범위"],
  ["04", "구현", "Engineering", "작게, 처음부터 끝까지 동작하게", "동작하는 시스템"],
  ["05", "검증", "Validation", "정한 기준대로 동작하는지 재현해서 확인", "검증 결과"],
  ["06", "배포", "Deployment", "현장에 어떤 순서로 넣어야 멈추지 않는가", "운영 가이드"],
  ["07", "개선", "Iteration", "운영 기록에서 무엇을 고칠 것인가", "개선 기록"],
] as const;

const PRINCIPLES = [
  ["숫자는 기준과 함께", "지표마다 기준일, 집계 기준, 분모를 붙입니다. 숫자는 기억에 의존하지 않고 스크립트로 다시 측정합니다."],
  ["AI는 속도, 판단은 사람", "구현은 AI 도구와 나눠 하되 시스템 설계, 결과 검증, 배포 판단은 직접 합니다."],
  ["되돌릴 수 있게 바꾼다", "운영 데이터를 고치기 전에 미리보기와 백업을 먼저 하고, DB 보안 규칙은 테스트를 통과해야 배포합니다."],
];

// 회사명·부서·직급은 공개 페이지에 쓰지 않는다. 업종과 기간, 맡은 일만.
const CAREER = [
  {
    period: "2024.08 – 2026.08",
    org: "금융",
    role: "프론트엔드/풀스택 개발자 · 모바일 앱 광고·리워드",
    note: "공통 광고 런타임 useAd 1인 설계·개발(페이지당 공수 평균 3일 → 1시간 이내), 사내 AI 과제 Polaris(VOC 응답 에이전트) 주도, 리워드 화면 개편(핵심 콘텐츠 CTR +12%)",
  },
  {
    period: "2023.02 – 2024.08",
    org: "의료",
    role: "프론트엔드/풀스택 개발자 · 치과 클라우드 EMR",
    note: "데스크·차트 섹션. 상태 머신(XState) 도입, Access·Refresh·Execute 3계층 토큰 인증, 진료비 산정 불일치를 SQL 가설 검증으로 해결",
  },
  {
    period: "2022.07 – 2022.10",
    org: "의료 데이터",
    role: "프론트엔드 개발자",
    note: "처방전 수집률 모니터링 화면과 Slack 이상 알림 단독 개발, QA 포함 개발 기간 2주 단축",
  },
  {
    period: "2020.10 – 2022.07",
    org: "제조",
    role: "프론트엔드/풀스택 개발자 · 품질관리 시스템",
    note: "글로벌 품질관리 시스템의 검사기준서 등록 시간 80% 단축, 프로젝트 수행평가 우수 개발자 선정",
  },
];

// 학교명은 공개 페이지에 쓰지 않는다.
const EDUCATION = [
  {
    period: "2026.08",
    school: "컴퓨터공학 석사 졸업",
    detail: "학위논문 FINRCA",
  },
];

const RESEARCH = [
  {
    title: "Supervisory Observability for Agentic Finance",
    note: "WAIFC 게재 · 단독 저자 · Young Academic Award 2026 2nd Place",
    href: "/research/supervisory-observability-agentic-finance",
  },
  {
    title: "FINRCA: 이상 전파를 고려한 계보 그래프 기반 금융 리스크 파이프라인 자동 원인 분석",
    note: "석사 학위논문 · 단독 저자",
    href: "/research/finrca",
  },
  {
    title: "VaR 추정을 위한 몬테카를로 및 준몬테카를로 방법의 알고리즘적 비교",
    note: "개인 연구",
    href: "/research/qmc-var",
  },
  {
    title: "지방정부 주도 관계금융 기반 사회연대경제 지원 모델 설계",
    note: "2026 「사회연대경제연구」 · 개인 연구",
    href: "/research/social-solidarity-economy",
  },
];

const STACK: [string, string[]][] = [
  ["Web · Mobile", ["React", "React Native", "Next.js", "Hybrid WebView", "Web Components"]],
  ["Backend", ["FastAPI", "NestJS"]],
  ["Database", ["PostgreSQL", "MySQL", "SQL Server", "Firestore"]],
  ["AI · Data", ["RAG", "벡터 DB", "tool calling", "LLM 출력 검증", "SQL 분석"]],
  ["Languages", ["TypeScript", "JavaScript", "Python", "Java"]],
];

const APPS = [
  { name: "포인토", desc: "종이 쿠폰을 대신하는 소상공인 스탬프·포인트", role: "개인 · 기획·개발·운영", state: "운영 중", href: "/projects/pointo" },
  { name: "후우", desc: "연인 두 사람만 쓰는 앱. 같은 마음일 때만 신호가 보임", role: "개인 · 기획·개발·출시", state: "운영 중 · 2026.12" },
  { name: "티키타카", desc: "AI 면접 코칭. 2023 포텐데이 최우수상작을 앱으로 확장", role: "팀 · 기획·개발 (디자인 별도)", state: "운영 중 · 2026.02" },
  { name: "미스테이커", desc: "스타트업 실패 사례 수집·분석 플랫폼", role: "개인 · 풀스택 (FastAPI 서버 포함)", state: "운영 중 · 2026.02" },
  { name: "영화앤미", desc: "일상과 상황에 어울리는 영화를 찾아 주는 서비스", role: "팀 · 기획·개발 (디자인 별도)", state: "운영 중 · 2026.01" },
  { name: "가는김에", desc: "졸업작품·공예품 제작업체 연결과 제작 의뢰 대행", role: "팀 · 기획·개발 (디자인 별도)", state: "운영 중 · 2025.03" },
  { name: "마감벨", desc: "지역 매장 마감 할인 상품 탐색", role: "팀 · 프론트엔드", state: "서비스 종료 · 2025", href: "/projects/magambel" },
];

const AWARDS = [
  { year: "2026", title: "WAIFC Young Academic Award · Top 3 Finalist · 2nd Place", org: "World Alliance of International Financial Centers · 연례총회 초청 발표" },
  { year: "2026", title: "Fast Builderthon 대상 (전체 1위) · 트러스트", org: "패스트캠퍼스 주관 · Anthropic·NVIDIA 후원" },
  { year: "2025", title: "뉴스빅데이터 해커톤 대상 (문체부장관상) · 세이프가드AI", org: "한국언론진흥재단 · 문화체육관광부" },
  { year: "2025", title: "Us:Code 해커톤 in 의성 대상 (의성군수상) · 드림팜", org: "Google Developers" },
  { year: "2024", title: "포텐데이 LLM 해커톤 최우수상 (전체 1위) · 스카이브릿지", org: "비사이드 · 네이버클라우드" },
  { year: "2023", title: "포텐데이 LLM 해커톤 최우수상 (전체 1위) · 티키타카", org: "비사이드 · 네이버클라우드" },
];

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs font-semibold uppercase tracking-widest text-muted">
      {children}
    </h2>
  );
}

export default function AboutPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* ─── 인트로 ─── */}
      <section className="flex flex-col gap-4">
        <span className="text-xs font-medium uppercase tracking-widest text-muted">
          우원 · 소프트웨어 엔지니어 · 경력 5년+
        </span>
        <h1 className="text-3xl font-semibold tracking-tighter text-text-high">
          금융·의료·제조 분야와
          <br />
          1인 운영 서비스에서 일해 왔습니다.
        </h1>
        <div className="flex max-w-xl flex-col gap-3 text-sm leading-relaxed text-subtle">
          <p>
            가장 최근에는 금융 앱의 광고·리워드 영역을 맡았습니다. 광고 지면이
            생길 때마다 개발자가 연동을 따로 구현하던 방식을 공통 런타임
            useAd로 바꿔, 페이지당 적용 공수를 평균 3일에서 1시간 이내로
            줄였습니다. 사내 AI 과제로는 VOC·앱 리뷰 응답 업무를 분석해, 기존
            답변을 근거로 초안을 쓰고 담당자가 승인하는 에이전트 Polaris를
            주도했습니다. 팀원 7명이 직접 검증한 뒤 현장에서 시연했습니다.
          </p>
          <p>
            그전에는 설치형 치과 EMR을 웹·데스크톱 앱으로 옮기는 프로젝트에서
            예약부터 완료까지의 진료 흐름을 상태 머신으로 정의했습니다. 진료비
            산정은 화면부터 DB 적재까지 전담했고, 계산 불일치는 원인을 가설
            두 개로 나눠 SQL로 검증해 해결했습니다.
          </p>
          <p>
            회사 밖에서는 스탬프 서비스 포인토를 1인으로 기획·개발·운영합니다.
            연구로는 석사 학위논문(FINRCA)에서 금융 리스크 파이프라인의 원인
            분석을 다뤘고, 금융 AI 에이전트 감독 논문으로 WAIFC Young Academic
            Award 2026 2nd Place를 받았습니다.
          </p>
        </div>
      </section>

      {/* ─── 일하는 방식 ─── */}
      <section id="how-i-work" className="flex scroll-mt-24 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Heading>일하는 방식</Heading>
          <p className="max-w-xl text-sm leading-relaxed text-subtle">
            현업의 업무 흐름을 보는 데서 시작하고, 배포한 뒤에도 운영 기록을
            보며 고칩니다.
          </p>
        </div>

        <ol className="flex flex-col divide-y divide-hairline rounded-lg border border-border">
          {STEPS.map(([no, ko, en, question, output]) => (
            <li
              key={no}
              className="flex flex-col gap-1 p-4 sm:flex-row sm:items-baseline sm:gap-6"
            >
              <span className="flex shrink-0 items-baseline gap-2 whitespace-nowrap sm:w-60">
                <span className="text-[10px] tabular-nums text-muted">{no}</span>
                <span className="text-sm font-medium text-text-high">{ko}</span>
                <span className="text-[10px] text-muted">{en}</span>
              </span>
              <span className="flex-1 text-xs leading-relaxed text-subtle">
                {question}
              </span>
              <span className="shrink-0 text-[11px] text-muted sm:w-32 sm:text-right">
                {output}
              </span>
            </li>
          ))}
        </ol>

        <ul className="grid gap-4 sm:grid-cols-3">
          {PRINCIPLES.map(([title, body], i) => (
            <li key={title} className="flex flex-col gap-1">
              <span className="text-[10px] tabular-nums text-muted">
                원칙 0{i + 1}
              </span>
              <span className="text-sm font-medium text-text">{title}</span>
              <span className="text-xs leading-relaxed text-subtle">{body}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ─── 경력 ─── */}
      <section className="flex flex-col gap-6">
        <Heading>경력</Heading>
        <ol className="flex flex-col gap-6">
          {CAREER.map((c) => (
            <li key={c.org} className="flex flex-col gap-1 sm:flex-row sm:gap-6">
              <span className="shrink-0 pt-0.5 text-xs tabular-nums text-muted sm:w-36">
                {c.period}
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium text-text">{c.org}</span>
                <span className="text-xs text-subtle">{c.role}</span>
                <span className="mt-0.5 text-xs leading-relaxed text-muted">
                  {c.note}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ─── 학력 ─── */}
      <section className="flex flex-col gap-6">
        <Heading>학력</Heading>
        <ol className="flex flex-col gap-4">
          {EDUCATION.map((e) => (
            <li key={e.school} className="flex flex-col gap-1 sm:flex-row sm:gap-6">
              <span className="shrink-0 pt-0.5 text-xs tabular-nums text-muted sm:w-36">
                {e.period}
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium text-text">{e.school}</span>
                <span className="text-xs text-subtle">{e.detail}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ─── 연구 ─── */}
      <section className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <Heading>논문 · 연구</Heading>
          <Link
            href="/research"
            className="text-xs text-muted transition-colors hover:text-text"
          >
            전체 보기 →
          </Link>
        </div>
        <ul className="flex flex-col gap-4">
          {RESEARCH.map((r) => (
            <li key={r.href} className="flex flex-col gap-0.5">
              <Link
                href={r.href}
                className="text-sm text-text transition-colors hover:text-text-high"
              >
                {r.title} →
              </Link>
              <span className="text-xs text-muted">{r.note}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ─── 스택 ─── */}
      <section className="flex flex-col gap-4">
        <Heading>주요 스택</Heading>
        <dl className="flex flex-col gap-3">
          {STACK.map(([group, items]) => (
            <div key={group} className="flex flex-col gap-1.5 sm:flex-row sm:gap-6">
              <dt className="shrink-0 pt-1 text-[11px] uppercase tracking-widest text-muted sm:w-36">
                {group}
              </dt>
              <dd className="flex flex-wrap gap-1.5">
                {items.map((item) => (
                  <span
                    key={item}
                    className="rounded bg-surface px-2 py-1 text-xs text-subtle"
                  >
                    {item}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ─── 출시한 모바일 앱 ─── */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <Heading>출시한 모바일 앱</Heading>
          <p className="text-xs text-muted">
            7개 출시, 6개 운영 중 (2026년 12월)
          </p>
        </div>
        <ul className="flex flex-col gap-3">
          {APPS.map((app) => (
            <li key={app.name} className="flex flex-col gap-0.5 sm:flex-row sm:gap-6">
              <span className="shrink-0 text-sm text-text sm:w-36">
                {app.href ? (
                  <Link href={app.href} className="transition-colors hover:text-text-high">
                    {app.name} →
                  </Link>
                ) : (
                  app.name
                )}
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-subtle">{app.desc}</span>
                <span className="text-[11px] text-muted">
                  {app.role} · {app.state}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ─── 수상 ─── */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Heading>주요 수상</Heading>
          <Link
            href="/projects/ai-llm-hackathons"
            className="text-xs text-muted transition-colors hover:text-text"
          >
            전체 수상 →
          </Link>
        </div>
        <ul className="flex flex-col gap-3">
          {AWARDS.map((a) => (
            <li key={`${a.year}-${a.title}`} className="flex gap-4">
              <span className="shrink-0 text-xs tabular-nums text-muted">
                {a.year}
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-sm text-text">{a.title}</span>
                <span className="text-xs text-subtle">{a.org}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ─── 연락 ─── */}
      <section className="flex flex-col gap-3 border-t border-border pt-8">
        <Heading>연락</Heading>
        <p className="text-sm text-subtle">채용이나 협업 제안은 메일로 받습니다.</p>
        <div className="flex flex-col gap-2">
          <a
            href={`mailto:${siteConfig.email}`}
            className="text-sm text-text transition-colors hover:text-text-high"
          >
            {siteConfig.email} →
          </a>
          <a
            href={siteConfig.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-text transition-colors hover:text-text-high"
          >
            GitHub →
          </a>
        </div>
      </section>
    </div>
  );
}
