"use client";

import { forwardRef } from "react";
import { AssetUploader } from "./asset-uploader";
import { AssetPreview } from "./asset-preview";

type AcceptKind = "image" | "svg";

type Props = {
  /** 슬롯 헤더 라벨 (예: "변환 대상", "모듈 자산") */
  heading: string;
  /** 슬롯 한 줄 설명 (예: "A", "B · 옵션") */
  description?: string;
  /** 업로더 버튼 텍스트 */
  uploaderTitle: string;
  /** 업로더 안내 텍스트 */
  uploaderHint?: string;
  /** 미리보기 라벨 (예: "원본", "모듈") */
  previewLabel?: string;
  /** 미리보기 높이 */
  previewHeight?: number;

  acceptKind: AcceptKind;

  /** 미리보기에 표시할 이미지 URL (blob 또는 data URL). null 이면 미리보기 미표시 */
  previewUrl: string | null;
  fileName: string | null;

  onFile: (file: File) => void;
  errorMessage?: string | null;

  /** 드래그 중 시각 강조 */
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
    acceptKind,
    previewUrl,
    fileName,
    onFile,
    errorMessage,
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

      <AssetUploader
        acceptKind={acceptKind}
        title={uploaderTitle}
        hint={uploaderHint}
        onFile={onFile}
      />

      {previewUrl && fileName && (
        <AssetPreview
          url={previewUrl}
          fileName={fileName}
          label={previewLabel ?? "원본"}
          height={previewHeight}
        />
      )}

      {errorMessage && (
        <div className="px-1 text-[11px] text-red-300">{errorMessage}</div>
      )}
    </div>
  );
});
