import type { AspectRatio } from "./aspect";

export type ColorMode = "original" | "solid" | "gradient";

export type GradientStop = {
  /** 0-1 */
  position: number;
  /** #RRGGBB */
  color: string;
};

export type AsciiControls = {
  moduleSize: number;
  levels: number;
  aspect: AspectRatio;
  colorMode: ColorMode;
  solidColor: string;
  gradient: GradientStop[];
};

export const MODULE_SIZE_MIN = 2;
export const MODULE_SIZE_MAX = 24;
export const LEVELS_MIN = 4;
export const LEVELS_MAX = 16;

export const DEFAULT_CONTROLS: AsciiControls = {
  moduleSize: 8,
  levels: 8,
  aspect: "1:1",
  colorMode: "solid",
  solidColor: "#e8e8ea",
  gradient: [
    { position: 0, color: "#5b6cff" },
    { position: 1, color: "#ff7eb3" },
  ],
};

/**
 * 명도 (0-1) → 그라데이션 위 색상 샘플링.
 * stops 는 position 오름차순.
 */
export function sampleGradient(stops: GradientStop[], t: number): string {
  if (stops.length === 0) return "#ffffff";
  if (stops.length === 1) return stops[0].color;
  const clamped = Math.max(0, Math.min(1, t));
  // position 정렬 보장
  const sorted = [...stops].sort((a, b) => a.position - b.position);
  if (clamped <= sorted[0].position) return sorted[0].color;
  if (clamped >= sorted[sorted.length - 1].position)
    return sorted[sorted.length - 1].color;
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (clamped >= a.position && clamped <= b.position) {
      const range = b.position - a.position;
      const ratio = range === 0 ? 0 : (clamped - a.position) / range;
      return mixHex(a.color, b.color, ratio);
    }
  }
  return sorted[sorted.length - 1].color;
}

function mixHex(a: string, b: string, t: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const r = Math.round(ca.r + (cb.r - ca.r) * t);
  const g = Math.round(ca.g + (cb.g - ca.g) * t);
  const blue = Math.round(ca.b + (cb.b - ca.b) * t);
  return rgbToHex(r, g, blue);
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
