"use client";

type Props = {
  /** 이미지 URL (blob 또는 일반 URL) */
  url: string;
  fileName: string;
  /** 미리보기 높이 (px). 기본 120 */
  height?: number;
  /** 라벨 텍스트. 기본 "원본 자산" */
  label?: string;
};

export function AssetPreview({
  url,
  fileName,
  height = 120,
  label = "원본 자산",
}: Props) {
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
          src={url}
          alt={fileName}
          className="block w-full object-contain"
          style={{ height: `${height}px` }}
          draggable={false}
        />
      </div>
    </div>
  );
}
