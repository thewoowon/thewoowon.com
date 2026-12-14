import type { Metadata } from "next";
import HeroLab from "./HeroLab";

// 메인 히어로 3D 오브젝트 프로토타입. 링크하지 않고 색인도 막는다.
export const metadata: Metadata = {
  title: "Hero lab",
  robots: { index: false, follow: false, nocache: true },
  alternates: { canonical: null },
};

export default function HeroLabPage() {
  return <HeroLab />;
}
