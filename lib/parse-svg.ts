export type ParsedSvg = {
  /** "0 0 W H" 형식 viewBox */
  viewBox: string;
  /** 외부에서 그대로 인용 가능한 blob URL */
  blobUrl: string;
  /** 정리에 사용하는 revoke 함수 */
  revoke: () => void;
};

/**
 * 모듈 자산 SVG를 파싱해서 viewBox 추출 + blob URL 생성.
 * blob URL 은 사용처에서 revoke 해야 함.
 */
export function parseSvgAsset(source: string): ParsedSvg {
  let viewBox = "0 0 100 100";

  if (typeof DOMParser !== "undefined") {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(source, "image/svg+xml");
      const svgEl = doc.querySelector("svg");
      if (svgEl) {
        const vb = svgEl.getAttribute("viewBox");
        if (vb) {
          viewBox = vb;
        } else {
          const w = parseFloat(svgEl.getAttribute("width") || "100");
          const h = parseFloat(svgEl.getAttribute("height") || "100");
          viewBox = `0 0 ${w} ${h}`;
        }
      }
    } catch {
      // 무시 — 디폴트 viewBox 사용
    }
  }

  const blob = new Blob([source], { type: "image/svg+xml" });
  const blobUrl = URL.createObjectURL(blob);

  return {
    viewBox,
    blobUrl,
    revoke: () => URL.revokeObjectURL(blobUrl),
  };
}
