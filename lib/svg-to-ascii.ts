export type SvgToAsciiOptions = {
  moduleSize: number;
  levels: number;
  charset?: string;
  canvasWidth?: number;
  cellAspect?: number;
};

export const DEFAULT_CHARSET = " .:-=+*#%@";

export type SvgToAsciiResult = {
  text: string;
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
    cellAspect = 2,
  } = opts;

  if (moduleSize < 1) throw new Error("moduleSize must be >= 1");
  if (levels < 2) throw new Error("levels must be >= 2");
  if (charset.length < 2) throw new Error("charset must have >= 2 characters");

  const img = await loadSvgImage(svgSource);

  const naturalW = img.naturalWidth || img.width || canvasWidth;
  const naturalH = img.naturalHeight || img.height || canvasWidth;
  const scale = canvasWidth / naturalW;
  const renderW = Math.max(1, Math.round(naturalW * scale));
  const renderH = Math.max(1, Math.round(naturalH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = renderW;
  canvas.height = renderH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D context not available");

  ctx.clearRect(0, 0, renderW, renderH);
  ctx.drawImage(img, 0, 0, renderW, renderH);

  const cellW = moduleSize;
  const cellH = Math.max(1, Math.round(moduleSize * cellAspect));
  const cols = Math.max(1, Math.floor(renderW / cellW));
  const rows = Math.max(1, Math.floor(renderH / cellH));

  const lines: string[] = [];
  for (let r = 0; r < rows; r++) {
    let line = "";
    for (let c = 0; c < cols; c++) {
      const x = c * cellW;
      const y = r * cellH;
      const w = Math.min(cellW, renderW - x);
      const h = Math.min(cellH, renderH - y);
      const sample = sampleCellLuminance(ctx, x, y, w, h);
      line += luminanceToChar(sample, charset, levels);
    }
    lines.push(line);
  }

  return {
    text: lines.join("\n"),
    cols,
    rows,
    width: renderW,
    height: renderH,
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

function sampleCellLuminance(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): number {
  const data = ctx.getImageData(x, y, w, h).data;
  let sum = 0;
  let weight = 0;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3] / 255;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    sum += lum * a;
    weight += a;
  }
  if (weight === 0) return 0;
  return sum / (weight * 255);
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
