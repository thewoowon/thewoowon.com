import type { Metadata } from "next";
import { PROJECT_STATUS, getAllPosts } from "@/lib/mdx";
import ProjectCard from "@/components/blocks/ProjectCard";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "프로젝트",
  description: "회사 업무와 개인 서비스에서 맡은 일. 문제와 원인, 해결, 결과 순으로 적었습니다.",
  alternates: { canonical: `${siteConfig.url}/projects` },
  openGraph: {
    title: `프로젝트 — ${siteConfig.name}`,
    description: "회사 업무와 개인 서비스에서 맡은 일. 문제와 원인, 해결, 결과 순으로 적었습니다.",
    url: `${siteConfig.url}/projects`,
  },
};

// 포트폴리오 v4.1.0 상태 배지 정의. 상용 운영과 PoC·해커톤을 섞어 보이지 않게 한다.
const STATUS_NOTES: [keyof typeof PROJECT_STATUS, string][] = [
  ["production", "회사 서비스에 배포되어 실제 사용자에게 제공된 것"],
  ["personal", "직접 출시해 운영 중인 서비스 (실사용 로그 있음)"],
  ["product", "회사 프로젝트로 개발한 제품 (운영 지표는 표기하지 않음)"],
  ["poc", "회사 과제로 만들어 팀원 검증·시연까지 진행한 것"],
  ["hackathon", "해커톤 결과물과 개인 사례 분석. 상용 운영 아님"],
  ["archived", "출시 후 서비스를 종료한 것"],
];

export default function ProjectsPage() {
  const projects = getAllPosts("projects");

  return (
    <div className="flex flex-col gap-10 pt-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-text-high">
          프로젝트
        </h1>
        <p className="text-sm text-subtle">
          회사 업무와 개인 서비스에서 맡은 일을 문제와 원인, 해결, 결과 순으로
          적었습니다. 수치는 이력서·포트폴리오와 같은 기준입니다.
        </p>
      </div>

      <dl className="grid gap-x-6 gap-y-2 rounded-lg border border-hairline bg-raised p-4 text-[11px] leading-relaxed sm:grid-cols-2">
        {STATUS_NOTES.map(([key, note]) => (
          <div key={key} className="flex gap-2">
            <dt className="shrink-0 text-text">{PROJECT_STATUS[key]}</dt>
            <dd className="text-muted">{note}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-3">
        {projects.map((post) => (
          <ProjectCard key={post.slug} post={post} />
        ))}
      </div>
    </div>
  );
}
