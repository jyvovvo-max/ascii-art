"use client";

import { useEffect, useState } from "react";

type Props = {
  svgSource: string;
  fileName: string;
};

export function SvgPreview({ svgSource, fileName }: Props) {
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
          원본 자산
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
          className="block w-full h-[140px] object-contain"
          draggable={false}
        />
      </div>
    </div>
  );
}
