import fs from "fs";
import path from "path";
import matter from "gray-matter";

const CONTENT_ROOT = path.join(process.cwd(), "content");

export type ContentType = "projects" | "research";

/**
 * 프로젝트 상태. 포트폴리오(v4.1.0) 상태 배지와 같은 분류를 쓴다.
 * 상용 운영과 PoC·연구·해커톤을 섞어 보이지 않게 하는 것이 목적이다.
 */
export const PROJECT_STATUS = {
  production: "상용 운영",
  personal: "개인 서비스 운영",
  product: "제품 개발",
  poc: "사내 과제 · PoC",
  hackathon: "해커톤 · 개인 사례",
  archived: "서비스 종료",
} as const;

export type ProjectStatus = keyof typeof PROJECT_STATUS;

export interface Frontmatter {
  title: string;
  description: string;
  date: string;
  tags?: string[];
  // projects only
  stack?: string[];
  link?: string;
  status?: ProjectStatus;
  role?: string;
  /** 목록 정렬 순서. 작을수록 앞. 없으면 날짜순으로 뒤에 붙는다. */
  order?: number;
  published?: boolean;
  // research only
  venue?: string;
  kind?: "paper" | "essay" | "policy";
  results?: string[];
}

export interface Post {
  slug: string;
  frontmatter: Frontmatter;
  content: string;
}

export function getSlugs(type: ContentType): string[] {
  const dir = path.join(CONTENT_ROOT, type);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""));
}

export function getPost(type: ContentType, slug: string): Post {
  const filePath = path.join(CONTENT_ROOT, type, `${slug}.mdx`);
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);
  return {
    slug,
    frontmatter: data as Frontmatter,
    content,
  };
}

export function getAllPosts(type: ContentType): Post[] {
  return getSlugs(type)
    .map((slug) => getPost(type, slug))
    .filter((p) => p.frontmatter.published !== false)
    .sort((a, b) => {
      const ao = a.frontmatter.order ?? Number.POSITIVE_INFINITY;
      const bo = b.frontmatter.order ?? Number.POSITIVE_INFINITY;
      if (ao !== bo) return ao - bo;
      return (
        new Date(b.frontmatter.date).getTime() -
        new Date(a.frontmatter.date).getTime()
      );
    });
}
