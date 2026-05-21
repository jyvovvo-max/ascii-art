"use client";

import { useEffect, useState } from "react";

type Props = {
  svgSource: string;
  fileName: string;
  /** 미리보기 높이 (px). 기본 120 */
  height?: number;
  /** 라벨 텍스트. 기본 "원본 자산" */
  label?: string;
};

export function SvgPreview({
  svgSource,
  fileName,
  height = 120,
  label = "원본 자산",
}: Props) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    const blob = new Blob([svgSource], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    setBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [svgSource]);

  if (!blobUrl) return null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--color-fg-muted)]">
          {label}
        </span>
        <span
          className="text-[11px] text-[var(--color-fg-muted)] truncate max-w-[60%]"
          title={fileName}
        >
          {fileName}
        </span>
      </div>
      <div className="svg-preview rounded-xl border border-white/10 overflow-hidden">
        <img
          src={blobUrl}
          alt={fileName}
          className="block w-full object-contain"
          style={{ height: `${height}px` }}
          draggable={false}
        />
      </div>
    </div>
  );
}
