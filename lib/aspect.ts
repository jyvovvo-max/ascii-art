export type AspectRatio =
  | "16:9"
  | "4:3"
  | "5:4"
  | "1:1"
  | "4:5"
  | "3:4"
  | "9:16";

export const ASPECT_RATIOS: AspectRatio[] = [
  "16:9",
  "4:3",
  "5:4",
  "1:1",
  "4:5",
  "3:4",
  "9:16",
];

/**
 * 2560 px 기준 출력 해상도.
 * 가로가 긴 비율은 width=2560, 세로가 긴 비율은 height=2560.
 */
export const ASPECT_DIMENSIONS: Record<
  AspectRatio,
  { width: number; height: number }
> = {
  "16:9": { width: 2560, height: 1440 },
  "4:3": { width: 2560, height: 1920 },
  "5:4": { width: 2560, height: 2048 },
  "1:1": { width: 2560, height: 2560 },
  "4:5": { width: 2048, height: 2560 },
  "3:4": { width: 1920, height: 2560 },
  "9:16": { width: 1440, height: 2560 },
};

/**
 * 미리보기용 캔버스 크기 (성능을 위해 풀 2560 대신 축소된 크기로 ASCII 변환).
 * 가로/세로 중 긴 쪽이 previewMax 가 되도록 스케일.
 */
export function previewDimensions(
  aspect: AspectRatio,
  previewMax = 1024,
): { width: number; height: number } {
  const { width, height } = ASPECT_DIMENSIONS[aspect];
  const longSide = Math.max(width, height);
  const scale = previewMax / longSide;
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  };
}
