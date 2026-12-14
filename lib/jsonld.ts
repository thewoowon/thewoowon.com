import { Frontmatter } from "./mdx";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://thewoowon.com";
const PERSON_NAME = "우원";
const PERSON_URL = SITE_URL;

export function personSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PERSON_NAME,
    url: PERSON_URL,
    sameAs: [
      "https://github.com/thewoowon",
    ],
    jobTitle: "Full-stack Engineer",
    description:
      "금융·의료·제조 현장과 1인 운영 서비스에서 문제 정의부터 설계·개발·운영까지 맡아 온 5년 차 풀스택 엔지니어입니다.",
  };
}

export function projectSchema(slug: string, fm: Frontmatter) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: fm.title,
    description: fm.description,
    dateCreated: fm.date,
    author: {
      "@type": "Person",
      name: PERSON_NAME,
      url: PERSON_URL,
    },
    url: `${SITE_URL}/projects/${slug}`,
  };
}

export function researchSchema(slug: string, fm: Frontmatter) {
  return {
    "@context": "https://schema.org",
    "@type": fm.kind === "essay" || fm.kind === "policy" ? "Article" : "ScholarlyArticle",
    headline: fm.title,
    description: fm.description,
    datePublished: fm.date,
    ...(fm.venue ? { publisher: { "@type": "Organization", name: fm.venue } } : {}),
    author: {
      "@type": "Person",
      name: PERSON_NAME,
      url: PERSON_URL,
    },
    url: `${SITE_URL}/research/${slug}`,
    mainEntityOfPage: `${SITE_URL}/research/${slug}`,
  };
}
