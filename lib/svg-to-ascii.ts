export type SvgToAsciiOptions = {
  moduleSize: number;
  levels: number;
  charset?: string;
  canvasWidth?: number;
  canvasHeight?: number;
  cellAspect?: number;
};

export const DEFAULT_CHARSET = " .:-=+*#%@";

export type AsciiCell = {
  char: string;
  /** 0-1 휘도 */
  lum: number;
  /** 셀의 평균 색상 (원본 컬러용) */
  r: number;
  g: number;
  b: number;
  a: number;
};

export type SvgToAsciiResult = {
  text: string;
  cells: AsciiCell[][];
  cols: number;
  rows: number;
  width: number;
  height: number;
};

export async function svgToAscii(
  svgSource: string,
  opts: SvgToAsciiOptions,
): Promise<SvgToAsciiResult> {
  const {
    moduleSize,
    levels,
    charset = DEFAULT_CHARSET,
    canvasWidth = 1024,
    canvasHeight = canvasWidth,
    cellAspect = 2,
  } = opts;

  if (moduleSize < 1) throw new Error("moduleSize must be >= 1");
  if (levels < 2) throw new Error("levels must be >= 2");
  if (charset.length < 2) throw new Error("charset must have >= 2 characters");

  const img = await loadSvgImage(svgSource);

  const naturalW = img.naturalWidth || img.width || canvasWidth;
  const naturalH = img.naturalHeight || img.height || canvasHeight;

  // contain fit: 캔버스 안에 비율 유지하며 들어가도록
  const scale = Math.min(canvasWidth / naturalW, canvasHeight / naturalH);
  const drawW = Math.max(1, Math.round(naturalW * scale));
  const drawH = Math.max(1, Math.round(naturalH * scale));
  const offsetX = Math.round((canvasWidth - drawW) / 2);
  const offsetY = Math.round((canvasHeight - drawH) / 2);

  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D context not available");

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

  const cellW = moduleSize;
  const cellH = Math.max(1, Math.round(moduleSize * cellAspect));
  const cols = Math.max(1, Math.floor(canvasWidth / cellW));
  const rows = Math.max(1, Math.floor(canvasHeight / cellH));

  const cells: AsciiCell[][] = [];
  const lines: string[] = [];
  for (let r = 0; r < rows; r++) {
    const row: AsciiCell[] = [];
    let line = "";
    for (let c = 0; c < cols; c++) {
      const x = c * cellW;
      const y = r * cellH;
      const w = Math.min(cellW, canvasWidth - x);
      const h = Math.min(cellH, canvasHeight - y);
      const sample = sampleCell(ctx, x, y, w, h);
      const char = luminanceToChar(sample.lum, charset, levels);
      row.push({ char, ...sample });
      line += char;
    }
    cells.push(row);
    lines.push(line);
  }

  return {
    text: lines.join("\n"),
    cells,
    cols,
    rows,
    width: canvasWidth,
    height: canvasHeight,
  };
}

function loadSvgImage(svgSource: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svgSource], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("SVG 이미지를 로드할 수 없습니다."));
    };
    img.src = url;
  });
}

type CellSample = { lum: number; r: number; g: number; b: number; a: number };

function sampleCell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): CellSample {
  const data = ctx.getImageData(x, y, w, h).data;
  let lumSum = 0;
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let alphaSum = 0;
  let weight = 0;
  const pixelCount = data.length / 4;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3] / 255;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    lumSum += lum * a;
    rSum += r * a;
    gSum += g * a;
    bSum += b * a;
    alphaSum += a;
    weight += a;
  }
  if (weight === 0) {
    return { lum: 0, r: 0, g: 0, b: 0, a: 0 };
  }
  return {
    lum: lumSum / (weight * 255),
    r: rSum / weight,
    g: gSum / weight,
    b: bSum / weight,
    a: alphaSum / pixelCount,
  };
}

function luminanceToChar(
  lum: number,
  charset: string,
  levels: number,
): string {
  const clamped = Math.max(0, Math.min(1, lum));
  const bucket = Math.min(levels - 1, Math.floor(clamped * levels));
  const charIndex = Math.round((bucket / (levels - 1)) * (charset.length - 1));
  return charset[charIndex];
}
