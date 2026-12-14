/** 리퀴드 크롬 재질 프리셋. three.js를 import하지 않아 페이지 묶음에 그대로 넣어도 가볍다. */

export type ChromePreset = "chrome" | "satin" | "graphite" | "iridescent";

interface MaterialPreset {
  label: string;
  color: string;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  envMapIntensity: number;
  iridescence: number;
}

export const CHROME_PRESETS: Record<ChromePreset, MaterialPreset> = {
  chrome: {
    label: "Mirror chrome",
    color: "#ffffff",
    roughness: 0.06,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.15,
    iridescence: 0,
  },
  satin: {
    label: "Satin steel",
    color: "#dcdcdc",
    roughness: 0.3,
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
    envMapIntensity: 1.3,
    iridescence: 0,
  },
  graphite: {
    label: "Dark chrome",
    color: "#5c5c5c",
    roughness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.6,
    iridescence: 0,
  },
  iridescent: {
    label: "Thin-film",
    color: "#ffffff",
    roughness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.15,
    iridescence: 1,
  },
};
