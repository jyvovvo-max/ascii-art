"use client";

import { useId, useRef } from "react";

type Props = {
  onLoad: (svgSource: string, fileName: string) => void;
  onError?: (message: string) => void;
  title?: string;
  hint?: string;
};

export async function readSvgFile(
  file: File,
): Promise<{ source: string; name: string }> {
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

export function SvgUploader({
  onLoad,
  onError,
  title = "SVG 업로드",
  hint = "클릭하거나 드래그앤드롭",
}: Props) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | undefined | null) => {
    if (!file) return;
    try {
      const { source, name } = await readSvgFile(file);
      onLoad(source, name);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "파일을 읽을 수 없습니다.");
    }
  };

  return (
    <label
      htmlFor={inputId}
      className="block cursor-pointer rounded-xl border border-dashed border-white/15 px-4 py-4 text-center transition-colors hover:border-white/30 hover:bg-white/5"
    >
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept=".svg,image/svg+xml"
        className="sr-only"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-1 text-[11px] text-[var(--color-fg-muted)]">{hint}</p>
    </label>
  );
}
