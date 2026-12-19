/**
 * 지원 포지션(트랙)별로 제출 문서와 함께 보여 줄 작업 묶음.
 *
 * 공개 사이트는 세 포지션을 모두 담는 정체성 하나로 두고, 포지션별 강조는
 * `/r/[slug]`에서만 한다. 매니페스트 항목에 `"track"`을 넣으면 그 트랙의
 * 작업 목록이 PDF 아래에 붙는다.
 *
 * - software: v4.0.x 문서 (소프트웨어 엔지니어)
 * - fde:       v4.1.x 문서 (Forward Deployed Engineer)
 * - pm:        v4.2.x 문서 (Technical / AX Product Manager)
 */

export type Track = "software" | "fde" | "pm";

export interface TrackConfig {
  /** 포지션명 */
  label: string;
  /** 작업 목록 위에 붙는 한 줄 */
  intro: string;
  /** 보여 줄 프로젝트 slug, 순서대로 */
  projects: string[];
  /** 보여 줄 연구 slug, 순서대로 */
  research: string[];
  /** 일하는 방식(About) 링크를 함께 보여 줄지 */
  howIWork: boolean;
}

export const TRACKS: Record<Track, TrackConfig> = {
  software: {
    label: "Software Engineer",
    intro: "문서에 적은 사례를 원인 진단과 구조도까지 풀어 둔 페이지입니다.",
    projects: ["ad-runtime", "pointo", "magambel", "cloud-emr"],
    research: [],
    howIWork: false,
  },
  fde: {
    label: "Forward Deployed Engineer",
    intro:
      "문제 정의, AX 설계·도입, 개발, 운영의 근거가 되는 사례를 문서의 쪽 순서대로 모았습니다.",
    projects: ["polaris", "pointo", "ad-runtime", "cloud-emr", "ai-llm-hackathons"],
    research: ["finrca"],
    howIWork: true,
  },
  pm: {
    label: "Technical / AX Product Manager",
    intro:
      "문제 발견, 범위와 비목표 결정, 지표 정의와 검증을 보여 주는 사례를 문서의 쪽 순서대로 모았습니다.",
    projects: ["polaris", "ad-runtime", "pointo", "cloud-emr", "ai-llm-hackathons"],
    research: ["finrca"],
    howIWork: true,
  },
};

/** 예전 매니페스트의 "frontend"·"fullstack"은 지금의 "software"로 읽는다. */
export function toTrack(value: unknown): Track | undefined {
  if (value === "frontend" || value === "fullstack") return "software";
  return value === "software" || value === "fde" || value === "pm" ? value : undefined;
}
