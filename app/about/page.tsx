import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/site";

// 모든 사실(기간·직급·수치·수상·자격)은 이력서·포트폴리오·경력기술서와 같게 유지한다.
// 기준 문서: v4.0.2(Frontend / Product Engineer), v4.1.0(Forward Deployed Engineer).
// 공개 페이지는 두 포지션에 공통인 사실만 쓰고, 포지션 이름은 쓰지 않는다.

export const metadata: Metadata = {
  title: "어바웃",
  description:
    "금융·의료·제조 현장과 1인 운영 서비스에서 문제 정의부터 운영까지 맡아 온 풀스택 엔지니어 우원의 일하는 방식·경력·연구·수상.",
  alternates: { canonical: `${siteConfig.url}/about` },
  openGraph: {
    title: `어바웃 — ${siteConfig.name}`,
    description:
      "금융·의료·제조 현장과 1인 운영 서비스에서 문제 정의부터 운영까지 맡아 온 풀스택 엔지니어 우원.",
    url: `${siteConfig.url}/about`,
  },
};

const METRICS = [
  ["3일 → 1시간", "페이지당 광고 적용 공수 (KB useAd)"],
  ["690만 원", "월 신규 광고 수익 (2026년 5월)"],
  ["995명", "포인토 30일 활성 고객 (2026-12-03)"],
  ["2nd Place", "WAIFC Young Academic Award 2026"],
];

const STEPS = [
  ["01", "발견", "Discovery", "지금 누가 어떤 순서로 일하고, 어디서 막히는가", "업무 흐름 · 병목"],
  ["02", "정의", "Definition", "무엇이 해결되면 성공이라고 볼 것인가", "문제 · 성공 기준"],
  ["03", "결정 · 합의", "Decision & Alignment", "어디까지 만들고, 무엇을 하지 않을 것인가", "적용 범위"],
  ["04", "구현", "Engineering", "작게, 처음부터 끝까지 동작하게", "동작하는 시스템"],
  ["05", "검증", "Validation", "정한 기준대로 동작하는지 재현해서 확인", "검증 결과"],
  ["06", "배포", "Deployment", "현장에 어떤 순서로 넣어야 멈추지 않는가", "운영 가이드"],
  ["07", "개선", "Iteration", "운영 기록에서 무엇을 고칠 것인가", "개선 기록"],
] as const;

// 포트폴리오 v4.1.0 P02 근거 매핑. 근거가 있는 칸만 채운다(null = 해당 없음·근거 없음).
const EVIDENCE: {
  name: string;
  status: string;
  href: string;
  cells: (string | null)[];
}[] = [
  {
    name: "useAd",
    status: "상용 운영",
    href: "/projects/kb-ad-monetization",
    cells: [
      "지면마다 개별 연동, 평균 3일",
      "No-fill 전환 기준 부재를 공통 기준으로",
      null,
      "공통 런타임 1인 설계·개발",
      "장애 3건 로컬 반복 재현",
      "v1 2025.10 · 지면 7개",
      "NAM fallback 추가 2026.05",
    ],
  },
  {
    name: "포인토",
    status: "개인 서비스 운영",
    href: "/projects/pointo-kbffee",
    cells: [
      "사내 카페 사전 조사 n=38",
      "업종 제한 없는 적립으로 재정의",
      "기능 확장 중단, 운영 집중",
      "앱·웹·DB 1인 개발",
      "규칙 테스트 75건 · 복원 98.9% 일치",
      "앱 → 기기 → 규칙 순 배포",
      "54명 복원 · 온보딩 효과 재측정",
    ],
  },
  {
    name: "Polaris",
    status: "사내 과제 · PoC",
    href: "/projects/kb-polaris",
    cells: [
      "수집 1일~1주 · 엑셀 수동 분류",
      "기존 응답 기반 초안으로 재정의",
      "고위험 유형 사람 승인 · 비목표 문서화",
      "내부망 벡터 DB · VOC 에이전트",
      "팀원 7명 직접 검증 · 재귀 검증",
      "Vercel·Railway 외부망 배포 · 시연",
      "2026.05 Phase 2 재설계",
    ],
  },
  {
    name: "덴티움 EMR",
    status: "제품 개발",
    href: "/projects/dentium-emr",
    cells: [
      "예약~완료 7~8단계 진료 흐름",
      "상태·전이·권한 정의",
      "조건문과 FSM 비교, XState 제안",
      "상태 머신 · 권한 · 진료비 산정",
      "PostgreSQL 직접 쿼리로 가설 검증",
      "청구 심사 신청을 예정일보다 2주 앞당김",
      "자문단 실시간 메모 피드백",
    ],
  },
  {
    name: "FINRCA",
    status: "연구",
    href: "/research/finrca",
    cells: [
      "BCBS 239 · 수동 원인 추적",
      "연구 질문 · Top-k · MRR",
      null,
      "그래프 · 원인 순위 알고리즘",
      "실험 840회 · Ablation",
      null,
      null,
    ],
  },
];

const PRINCIPLES = [
  ["숫자는 기준과 함께", "지표마다 기준일, 집계 기준, 분모를 붙입니다. 숫자는 기억에 의존하지 않고 스크립트로 다시 잽니다."],
  ["AI는 속도, 판단은 사람", "구현은 AI 도구와 나눠 하되 시스템 설계, 결과 검증, 배포 판단은 직접 합니다."],
  ["되돌릴 수 있게 바꾼다", "운영 데이터를 고치기 전에 미리보기와 백업을 먼저 하고, DB 보안 규칙은 테스트를 통과해야 배포합니다."],
];

const CAREER = [
  {
    period: "2024.08 – 2026.08",
    org: "KB국민은행",
    role: "스타뱅킹영업부 혜택광고팀 · 프론트엔드/풀스택 개발자 · 대리",
    note: "공통 광고 런타임 useAd 1인 설계·개발(페이지당 공수 평균 3일 → 1시간 이내), AI Chapter 사내 과제 Polaris(VOC 응답 에이전트) 주도, 매일포인트 받기 개편(핵심 콘텐츠 CTR +12%)",
  },
  {
    period: "2023.02 – 2024.08",
    org: "덴티움",
    role: "ICT사업부 IT팀 · 프론트엔드/풀스택 개발자 · 주임",
    note: "덴티움 클라우드 EMR 데스크·차트 섹션. 상태 머신(XState) 도입, Access·Refresh·Execute 3계층 토큰 인증, 진료비 산정 불일치를 SQL 가설 검증으로 해결",
  },
  {
    period: "2022.07 – 2022.10",
    org: "GC메디아이 (GC녹십자 계열)",
    role: "제1본부 전략개발팀 · 프론트엔드 개발자 · 주니어 매니저(사원)",
    note: "UBIST 처방전 수집률 모니터링 화면과 Slack 이상 알림 단독 개발, QA 포함 개발 기간 2주 단축",
  },
  {
    period: "2020.10 – 2022.07",
    org: "솔바",
    role: "솔루션사업부 연구개발1팀 · 프론트엔드/풀스택 개발자 · 사원",
    note: "LS전선 글로벌 품질관리시스템 검사기준서 등록 시간 80% 단축, 프로젝트 수행평가 우수개발자. SK넥실리스 품질관리시스템 참여",
  },
];

const EDUCATION = [
  {
    period: "2023.09 – 2026.08",
    school: "한양대학교 공학대학원",
    detail: "컴퓨터공학 석사 · 학위논문 FINRCA",
  },
  {
    period: "2013.03 – 2021.02",
    school: "국립부경대학교",
    detail: "융합디스플레이공학 학사",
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
    note: "2026 사회연대경제 연구 공모전 제출 · 개인 연구",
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

// App Store 2026.11.16 확인 기준.
const APPS = [
  { name: "포인토", desc: "종이 쿠폰을 대신하는 소상공인 스탬프·포인트", role: "개인 · 기획·개발·운영", state: "운영 중", href: "/projects/pointo-kbffee" },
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
  { year: "2023", title: "콘텐츠유니버스 해커톤 식물 부문 2위 · 플랜지", org: "고양시 · 오프너디오씨" },
  { year: "2023", title: "프롬프터데이 서울 해커톤 아이디어상 (전체 5위) · 체키", org: "SK Telecom · OpenAI" },
];

const CERTS = [
  "정보처리기사", "빅데이터분석기사", "사회조사분석사 2급",
  "ADP(필기)", "ADsP", "SQLD", "DAsP", "컴퓨터활용능력 1급", "워드 1급",
];

const ACTIVITIES = [
  "2026 상반기 E5 KAIST 멤버",
  "SK Telecom DEVOCEAN 테크데이 발표",
  "SK Telecom DEVOCEAN 오픈랩 1기",
  "네이버클라우드 퇴근길 밋업 발표",
  "아동센터 코딩 교육 봉사 1년 (2024)",
  "한국장학재단 사회적 리더 멘토링",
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
          우원 · 풀스택 엔지니어 · 경력 5년+
        </span>
        <h1 className="text-3xl font-semibold tracking-tighter text-text-high">
          금융·의료·제조 현장과
          <br />
          1인 운영 서비스에서 일해 왔습니다.
        </h1>
        <div className="flex max-w-xl flex-col gap-3 text-sm leading-relaxed text-subtle">
          <p>
            가장 최근에는 KB국민은행 혜택광고팀에서 KB스타뱅킹 광고·리워드
            화면을 맡았습니다. 지면마다 따로 구현하던 광고 연동을 공통 런타임
            useAd로 묶었고, AI Chapter 사내 과제로 VOC·앱 리뷰 응답 에이전트
            Polaris를 주도해 팀원 검증과 현장 시연까지 진행했습니다.
          </p>
          <p>
            덴티움에서는 설치형 치과 EMR을 웹·데스크톱 앱으로 옮기면서 예약부터
            완료까지의 업무 상태를 상태 머신으로 정의했고, 진료비 산정을
            화면부터 DB 적재까지 맡아 계산 불일치를 SQL로 추적했습니다.
          </p>
          <p>
            회사 밖에서는 스탬프 서비스 포인토를 1인 기획·개발·운영하고
            있습니다. 석사 학위논문(FINRCA)에서는 금융 리스크 파이프라인의 원인
            분석을 다뤘고, 금융 AI 에이전트 감독 논문으로 WAIFC Young Academic
            Award 2026 2nd Place를 받았습니다.
          </p>
        </div>
      </section>

      {/* ─── 대표 성과 ─── */}
      <section className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
          {METRICS.map(([value, label]) => (
            <div key={label} className="flex flex-col gap-1 bg-bg p-4">
              <span className="text-xl font-semibold tracking-tight tabular-nums text-text-high">
                {value}
              </span>
              <span className="text-[11px] leading-snug text-muted">{label}</span>
            </div>
          ))}
        </div>
        <p className="text-[11px] leading-relaxed text-muted">
          KB는 사내 광고 운영 지표(공수는 기획·QA·배포를 뺀 페이지 1개 순수 개발
          공수), 포인토는 운영 로그 실측(전화번호 중복 제거, 데모 매장 제외),
          수상은 주최 측 발표 기준입니다.
        </p>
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

        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-medium text-text">단계별 근거</h3>
          <p className="text-xs leading-relaxed text-muted">
            업무 접근 방식을 정리한 것이며, 모든 단계를 모든 프로젝트에서
            수행했다는 뜻은 아닙니다. 근거가 있는 칸만 채웠습니다.
          </p>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[680px] border-collapse text-left text-[11px] leading-snug">
              <thead>
                <tr className="border-b border-border bg-raised">
                  <th className="w-24 p-2.5 font-medium text-muted">단계</th>
                  {EVIDENCE.map((col) => (
                    <th key={col.name} className="p-2.5 align-top font-normal">
                      <Link
                        href={col.href}
                        className="block text-xs text-text transition-colors hover:text-text-high"
                      >
                        {col.name}
                      </Link>
                      <span className="text-[10px] text-muted">{col.status}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {STEPS.map(([no, ko], i) => (
                  <tr key={no} className="border-b border-hairline last:border-0">
                    <th className="p-2.5 align-top font-normal text-muted">
                      {no} {ko}
                    </th>
                    {EVIDENCE.map((col) => {
                      const cell = col.cells[i];
                      return (
                        <td
                          key={col.name}
                          className={`p-2.5 align-top ${cell ? "text-subtle" : "text-border"}`}
                        >
                          {cell ?? "—"}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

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
            6개 출시, 5개 운영 중 · App Store 2026.11.16 확인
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
        <Heading>수상</Heading>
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

      {/* ─── 자격 · 활동 ─── */}
      <div className="grid gap-10 sm:grid-cols-2">
        <section className="flex flex-col gap-4">
          <Heading>자격증 · 어학</Heading>
          <div className="flex flex-wrap gap-1.5">
            {CERTS.map((c) => (
              <span
                key={c}
                className="rounded bg-surface px-2 py-1 text-xs text-subtle"
              >
                {c}
              </span>
            ))}
          </div>
          <p className="text-xs text-muted">TOEIC 855 · TOEIC Speaking AL</p>
        </section>

        <section className="flex flex-col gap-4">
          <Heading>활동</Heading>
          <ul className="flex flex-col gap-2">
            {ACTIVITIES.map((a) => (
              <li key={a} className="text-xs leading-relaxed text-subtle">
                {a}
              </li>
            ))}
          </ul>
        </section>
      </div>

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
