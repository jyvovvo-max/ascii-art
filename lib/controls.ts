import type { AspectRatio } from "./aspect";

export type ColorMode = "mono" | "original" | "gradient";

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
  monoColor: string;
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
  colorMode: "mono",
  monoColor: "#e8e8ea",
  gradient: [
    { position: 0, color: "#5b6cff" },
    { position: 1, color: "#ff7eb3" },
  ],
};
