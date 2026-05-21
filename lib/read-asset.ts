/**
 * 변환 대상용: 모든 이미지 파일을 허용하고 blob URL 반환.
 */
export type ImageAsset = {
  url: string;
  name: string;
  /** 사용처에서 새 파일로 교체될 때/언마운트 시 호출 */
  revoke: () => void;
};

const IMAGE_EXTS = [
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".svg",
  ".bmp",
  ".avif",
];

export function readImageFile(file: File): ImageAsset {
  const lowerName = file.name.toLowerCase();
  const isImageType = file.type.startsWith("image/");
  const isImageExt = IMAGE_EXTS.some((ext) => lowerName.endsWith(ext));
  if (!isImageType && !isImageExt) {
    throw new Error("이미지 파일만 업로드할 수 있습니다.");
  }
  const url = URL.createObjectURL(file);
  return {
    url,
    name: file.name,
    revoke: () => URL.revokeObjectURL(url),
  };
}

/**
 * 모듈 자산용: SVG 전용. 텍스트 마크업으로 반환 (parseSvgAsset 에서 활용).
 */
export type SvgAsset = {
  source: string;
  name: string;
};

export async function readSvgFile(file: File): Promise<SvgAsset> {
  const isSvgType = file.type === "image/svg+xml";
  const isSvgName = file.name.toLowerCase().endsWith(".svg");
  if (!isSvgType && !isSvgName) {
    throw new Error("SVG 파일만 업로드할 수 있습니다.");
  }
  const text = await file.text();
  if (!text.includes("<svg")) {
    throw new Error("유효한 SVG 콘텐츠가 아닙니다.");
  }
  return { source: text, name: file.name };
}
