/**
 * 지원 포지션(트랙)별로 제출 문서와 함께 보여 줄 작업 묶음.
 *
 * 공개 사이트는 두 포지션을 모두 담는 정체성 하나로 두고, 포지션별 강조는
 * `/r/[slug]`에서만 한다. 매니페스트 항목에 `"track": "frontend" | "fde"`를 넣으면
 * 그 트랙의 작업 목록이 PDF 아래에 붙는다.
 *
 * - frontend: v4.0.2 문서 (Frontend / Product Engineer)
 * - fde:      v4.1.0 문서 (Forward Deployed Engineer)
 */

export type Track = "frontend" | "fde";

export interface TrackConfig {
  /** 문서 표지의 포지션명 */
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
  frontend: {
    label: "Frontend / Product Engineer",
    intro:
      "문서에 적은 사례를 원인 진단과 구조도까지 풀어 둔 페이지입니다.",
    projects: ["kb-ad-monetization", "pointo-kbffee", "magambel", "dentium-emr"],
    research: [],
    howIWork: false,
  },
  fde: {
    label: "Forward Deployed Engineer",
    intro:
      "문제 정의, AX 설계·도입, 개발, 운영의 근거가 되는 사례를 문서의 쪽 순서대로 모았습니다.",
    projects: ["kb-polaris", "pointo-kbffee", "kb-ad-monetization", "dentium-emr", "ai-llm-hackathons"],
    research: ["finrca"],
    howIWork: true,
  },
};

export function isTrack(value: unknown): value is Track {
  return value === "frontend" || value === "fde";
}
