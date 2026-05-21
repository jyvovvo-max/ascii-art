"use client";

import { forwardRef, type ReactNode } from "react";
import { AssetUploader } from "./asset-uploader";

type AcceptKind = "image" | "svg";

type Props = {
  heading: string;
  description?: string;
  uploaderTitle: string;
  uploaderHint?: string;
  acceptKind: AcceptKind;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  errorMessage?: string | null;
  highlight?: boolean;
  /** 업로더 아래 영역 (미리보기, 썸네일 그리드 등) */
  children?: ReactNode;
};

export const AssetSlot = forwardRef<HTMLDivElement, Props>(function AssetSlot(
  {
    heading,
    description,
    uploaderTitle,
    uploaderHint,
    acceptKind,
    multiple,
    onFiles,
    errorMessage,
    highlight = false,
    children,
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
        multiple={multiple}
        title={uploaderTitle}
        hint={uploaderHint}
        onFiles={onFiles}
      />

      {children}

      {errorMessage && (
        <div className="px-1 text-[11px] text-red-300">{errorMessage}</div>
      )}
    </div>
  );
});
