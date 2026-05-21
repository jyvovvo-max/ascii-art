"use client";

import { forwardRef } from "react";
import { SvgUploader } from "./svg-uploader";
import { SvgPreview } from "./svg-preview";

type Props = {
  /** 슬롯 헤더 라벨 (예: "변환 대상", "모듈 자산") */
  heading: string;
  /** 슬롯 한 줄 설명 (예: "ASCII로 바꿀 이미지") */
  description?: string;
  /** 업로더 버튼 텍스트 */
  uploaderTitle: string;
  /** 업로더 안내 텍스트 */
  uploaderHint?: string;
  /** 미리보기 라벨 (예: "원본 자산", "모듈") */
  previewLabel?: string;
  /** 미리보기 높이 */
  previewHeight?: number;

  svgSource: string | null;
  fileName: string | null;

  onLoad: (svgSource: string, fileName: string) => void;
  onError: (message: string) => void;

  /** 드래그 중 시각 강조 여부 */
  highlight?: boolean;
};

export const AssetSlot = forwardRef<HTMLDivElement, Props>(function AssetSlot(
  {
    heading,
    description,
    uploaderTitle,
    uploaderHint,
    previewLabel,
    previewHeight,
    svgSource,
    fileName,
    onLoad,
    onError,
    highlight = false,
  },
  ref,
) {
  return (
    <div
      ref={ref}
      data-asset-slot
      className={[
        "flex flex-col gap-3 rounded-2xl p-3 transition-colors",
        highlight ? "bg-white/5 ring-1 ring-white/20" : "",
      ].join(" ")}
    >
      <div className="flex items-baseline justify-between">
        <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--color-fg-muted)]">
          {heading}
        </span>
        {description && (
          <span className="text-[10px] text-[var(--color-fg-muted)]">
            {description}
          </span>
        )}
      </div>

      <SvgUploader
        title={uploaderTitle}
        hint={uploaderHint}
        onLoad={onLoad}
        onError={onError}
      />

      {svgSource && fileName && (
        <SvgPreview
          svgSource={svgSource}
          fileName={fileName}
          label={previewLabel ?? "원본"}
          height={previewHeight}
        />
      )}
    </div>
  );
});
