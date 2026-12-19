export const siteConfig = {
  name: "우원",
  handle: "thewoowon",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://thewoowon.com",
  title: "우원 — 소프트웨어 엔지니어",
  description:
    "금융·의료·제조 현장과 1인 운영 서비스에서 문제 정의부터 설계·개발·운영까지 맡아 온 5년 차 소프트웨어 엔지니어 우원(thewoowon)입니다.",
  github: "https://github.com/thewoowon",
  email: "thewoowon@gmail.com",
  nav: [
    { label: "프로젝트", href: "/projects" },
    { label: "연구", href: "/research" },
    { label: "Boundary-First", href: "/boundary-first" },
    { label: "어바웃", href: "/about" },
    { label: "지금", href: "/now" },
  ],
  repos: {
    boundaryFirst: "https://github.com/thewoowon/boundary-first-frontend-templates",
  },
} as const;
