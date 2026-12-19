import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/site";

const REPO = siteConfig.repos.boundaryFirst;

export const metadata: Metadata = {
  title: "Boundary-First",
  description:
    "화면보다 경계를 먼저 정하는 프론트엔드 설계 규격. 라우팅·상태·도메인·통합·실패·런타임의 경계부터 정하고, 규칙은 아키텍처 검증기가 지킨다. React·Next.js·React Native 공통.",
  alternates: { canonical: `${siteConfig.url}/boundary-first` },
  openGraph: {
    title: `Boundary-First — ${siteConfig.name}`,
    description:
      "화면보다 경계를 먼저 정하는 프론트엔드 설계 규격. React·Next.js·React Native 공통, 규칙은 아키텍처 검증기가 지킨다.",
    url: `${siteConfig.url}/boundary-first`,
  },
};

const BOUNDARIES = [
  ["Routing / Navigation", "사용자가 화면 사이를 어떻게 오가는가."],
  ["State", "상태마다 주인은 누구고, 어디에 두는가."],
  ["Domain", "화면과 상관없는 업무 개념은 무엇인가."],
  ["UI", "도메인을 모르고 어디서나 다시 쓰는 기본 부품."],
  ["API / SDK Integration", "외부 데이터가 앱으로 들어오는 길."],
  ["Failure", "비동기 작업이 실패하면 무엇을 보여 주는가."],
  ["Runtime / Platform", "네트워크·생명주기·플랫폼처럼 앱이 도는 조건."],
];

const TEMPLATES = [
  ["React", "Browser SPA", "State / Feature / API"],
  ["Next.js", "Server + Browser", "Route / Server-Client / Cache"],
  ["React Native", "iOS / Android", "Navigation / Native / Runtime"],
];

// 낮음 → 높음. import는 항상 높은 계층에서 낮은 계층으로만 흐른다.
const LAYERS = ["shared", "entities", "features", "widgets", "routes", "app"];

const DOCS = [
  ["philosophy", "공리와 모듈 그래프 모델", "philosophy.md"],
  ["dependency-matrix", "누가 무엇을 import할 수 있는가", "dependency-matrix.md"],
  ["state-boundary", "상태 분류와 배치", "state-boundary.md"],
  ["failure-boundary", "비동기 상태와 에러 경계", "failure-boundary.md"],
  ["naming-rules", "이름 짓는 규칙", "naming-rules.md"],
  ["architecture-checklist", "리뷰 체크리스트", "architecture-checklist.md"],
];

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs font-semibold uppercase tracking-widest text-muted">
      {children}
    </h2>
  );
}

function Prop({
  n,
  statement,
  children,
}: {
  n: string;
  statement: string;
  children?: React.ReactNode;
}) {
  return (
    <li className="flex flex-col gap-2 sm:flex-row sm:gap-6">
      <span className="shrink-0 pt-0.5 font-mono text-xs tabular-nums text-muted sm:w-10">
        {n}
      </span>
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-text-high">{statement}</p>
        {children}
      </div>
    </li>
  );
}

export default function BoundaryFirstPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* ─── Hero / Axiom ─── */}
      <section className="flex flex-col gap-5">
        <span className="text-xs font-medium uppercase tracking-widest text-muted">
          Boundary-First · 경계 우선 프론트엔드 설계
        </span>
        <h1 className="text-3xl font-semibold leading-tight tracking-tighter text-text-high">
          화면에서 시작하지 마라.
          <br />
          경계에서 시작하라.
        </h1>
        <p className="font-mono text-xs text-subtle">
          Do not start from screens. Start from boundaries.
        </p>
        <p className="max-w-xl text-sm leading-relaxed text-subtle">
          React·Next.js·React Native에 함께 쓰는 프론트엔드 설계 규격이다. 화면을
          먼저 그리지 않고 라우팅·상태·도메인·통합·실패·런타임의 경계부터 정하면,
          화면은 그 결정을 따라 나온다. 규칙은 아키텍처 검증기가 지킨다.
        </p>
      </section>

      {/* ─── Propositions ─── */}
      <section className="flex flex-col gap-8">
        <Heading>Propositions</Heading>
        <ol className="flex flex-col gap-8">
          <Prop n="1" statement="화면은 결과이고, 경계는 원인이다.">
            <p className="text-sm leading-relaxed text-subtle">
              화면에는 이미 다른 곳에서 내린 결정이 깔려 있다. 데이터는 어디서
              오는지, 상태는 누가 가지는지, 실패하면 무엇을 보여 주는지. 이 결정을
              화면마다 그때그때 내리면 같은 고민을 화면 수만큼 반복하고, 코드는
              점점 제각각이 된다.
            </p>
          </Prop>

          <Prop n="2" statement="좋은 아키텍처는 세 가지를 보장한다.">
            <ul className="flex flex-col gap-1.5 text-sm text-subtle">
              <li>· 무엇을 바꾸든 고칠 곳이 정해져 있다.</li>
              <li>· 의존성은 허용된 방향으로만 흐른다.</li>
              <li>· 런타임 실패는 미리 정한 경계 안에서 멈춘다.</li>
            </ul>
          </Prop>

          <Prop n="3" statement="소스 코드는 방향이 있는 모듈 그래프다.">
            <pre className="overflow-x-auto rounded-md border border-hairline bg-surface p-4 font-mono text-xs leading-relaxed text-text">
              <code>{`G = (V, E)
  V = 모듈의 집합
  E = 방향 있는 import  (A → B  ≡  A imports B)

불변식 1 — 순환 없음
  ∀ v ∈ V,  경로 v → … → v 는 존재하지 않는다.

불변식 2 — 계층 순서
  L(module) ∈ ℕ
  A는  L(A) ≥ L(B)  일 때만  B를 import한다.`}</code>
            </pre>
            <p className="text-sm leading-relaxed text-subtle">
              순환이 생기면 &ldquo;한 곳만 고치면 된다&rdquo;는 전제가 무너진다.
              낮은 계층은 높은 계층을 가져다 쓰지 않는다. 둘 중 하나라도 어기면{" "}
              <code className="rounded bg-surface px-1 py-0.5 font-mono text-xs text-text">
                check:arch
              </code>
              가 막는다.
            </p>
          </Prop>

          <Prop n="4" statement="화면보다 먼저 경계 일곱 개를 정한다.">
            <ul className="flex flex-col gap-2">
              {BOUNDARIES.map(([name, desc], i) => (
                <li key={name} className="flex gap-3 text-sm">
                  <span className="shrink-0 font-mono text-xs tabular-nums text-muted">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-text">{name}</span>
                  <span className="text-subtle">— {desc}</span>
                </li>
              ))}
            </ul>
          </Prop>

          <Prop n="5" statement="같은 원리를 세 런타임에 쓴다.">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className="py-2 pr-4 font-medium text-muted">Template</th>
                    <th className="py-2 pr-4 font-medium text-muted">Runtime</th>
                    <th className="py-2 font-medium text-muted">Main Boundary</th>
                  </tr>
                </thead>
                <tbody>
                  {TEMPLATES.map(([name, runtime, boundary]) => (
                    <tr key={name} className="border-b border-hairline">
                      <td className="py-2 pr-4 text-text">{name}</td>
                      <td className="py-2 pr-4 text-subtle">{runtime}</td>
                      <td className="py-2 font-mono text-xs text-subtle">
                        {boundary}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Prop>

          <Prop n="6" statement="규칙은 검증기가 지킨다.">
            <pre className="overflow-x-auto rounded-md border border-hairline bg-surface p-4 font-mono text-xs leading-relaxed text-text">
              <code>{`pnpm check:arch   # forbidden imports · circular deps
                  # env access · deep imports`}</code>
            </pre>
            <p className="text-sm leading-relaxed text-subtle">
              의존성 매트릭스를 실행할 수 있게 옮긴 검사다. 규칙을 어기면 빌드가
              깨지니, 리뷰할 때마다 사람이 기억해 낼 필요가 없다.
            </p>
          </Prop>
        </ol>
      </section>

      {/* ─── 계층 방향 다이어그램 ─── */}
      <section className="flex flex-col gap-5">
        <Heading>Import Direction</Heading>
        <div className="flex flex-col gap-4 rounded-lg border border-hairline bg-raised p-5">
          <div className="flex flex-wrap items-center gap-x-1 gap-y-2 font-mono text-xs">
            {LAYERS.slice()
              .reverse()
              .map((layer, i, arr) => (
                <span key={layer} className="flex items-center gap-1">
                  <span
                    className={
                      i === 0
                        ? "rounded bg-surface px-2 py-1 text-text-high"
                        : i === arr.length - 1
                          ? "rounded bg-surface px-2 py-1 text-text-high"
                          : "rounded bg-surface px-2 py-1 text-subtle"
                    }
                  >
                    {layer}
                  </span>
                  {i < arr.length - 1 && (
                    <span className="text-muted">&rarr;</span>
                  )}
                </span>
              ))}
          </div>
          <p className="text-xs leading-relaxed text-muted">
            import는 위에서 아래로만 흐른다. 앱에 가까운 위쪽 계층은 아래 계층을
            가져다 쓸 수 있지만, 아래 계층은 위를 참조하지 않는다.{" "}
            <code className="rounded bg-surface px-1 py-0.5 text-text">shared</code>
            는 도메인 코드를 모른다.
          </p>
        </div>
        <Link
          href="/boundary-first/graph"
          className="text-sm text-text transition-colors hover:text-text-high"
        >
          세 템플릿의 실제 모듈 그래프를 3D로 보기 →
        </Link>
      </section>

      {/* ─── 문서 ─── */}
      <section className="flex flex-col gap-5">
        <Heading>Specification</Heading>
        <ul className="flex flex-col divide-y divide-hairline">
          {DOCS.map(([slug, desc, file]) => (
            <li key={slug}>
              <a
                href={`${REPO}/blob/main/docs/${file}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-baseline justify-between gap-4 py-3"
              >
                <span className="font-mono text-sm text-text transition-colors group-hover:text-text-high">
                  {slug}
                </span>
                <span className="text-right text-xs text-muted">{desc}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* ─── CTA ─── */}
      <section className="flex flex-col gap-4 border-t border-border pt-8">
        <p className="max-w-xl text-sm leading-relaxed text-subtle">
          따로 실행할 수 있는 스타터 템플릿 세 개와 아키텍처 검증기를 저장소에
          공개했다. 데모 도메인은 일부러 심심하게 골랐다. 보여 주려는 건 기능보다
          경계다.
        </p>
        <div className="flex flex-col gap-2">
          <a
            href={REPO}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-text transition-colors hover:text-text-high"
          >
            GitHub — boundary-first-frontend-templates →
          </a>
          <Link
            href="/now"
            className="text-sm text-muted transition-colors hover:text-text"
          >
            지금 무엇을 붙잡고 있는지 →
          </Link>
        </div>
      </section>
    </div>
  );
}
