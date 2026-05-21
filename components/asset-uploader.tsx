"use client";

import { useId } from "react";

type AcceptKind = "image" | "svg";

type Props = {
  /** image = 모든 이미지, svg = SVG 전용 */
  acceptKind: AcceptKind;
  /** 여러 파일을 한 번에 업로드 허용 */
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  title: string;
  hint?: string;
};

const ACCEPT_ATTR: Record<AcceptKind, string> = {
  image: "image/*,.svg,.png,.jpg,.jpeg,.webp,.gif,.bmp,.avif",
  svg: ".svg,image/svg+xml",
};

export function AssetUploader({
  acceptKind,
  multiple = false,
  onFiles,
  title,
  hint,
}: Props) {
  const inputId = useId();

  return (
    <label
      htmlFor={inputId}
      className="block cursor-pointer rounded-xl border border-dashed border-white/15 px-4 py-4 text-center transition-colors hover:border-white/30 hover:bg-white/5"
    >
      <input
        id={inputId}
        type="file"
        accept={ACCEPT_ATTR[acceptKind]}
        multiple={multiple}
        className="sr-only"
        onChange={(e) => {
          const files = e.target.files ? Array.from(e.target.files) : [];
          if (files.length) onFiles(files);
          e.target.value = "";
        }}
      />
      <p className="text-sm font-medium">{title}</p>
      {hint && (
        <p className="mt-1 text-[11px] text-[var(--color-fg-muted)]">{hint}</p>
      )}
    </label>
  );
}
