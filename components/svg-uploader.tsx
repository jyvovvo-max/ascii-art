"use client";

import { useId, useRef } from "react";

type Props = {
  onLoad: (svgSource: string, fileName: string) => void;
  onError?: (message: string) => void;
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

export function SvgUploader({ onLoad, onError }: Props) {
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
      className="block cursor-pointer rounded-xl border border-dashed border-white/15 p-5 text-center transition-colors hover:border-white/30 hover:bg-white/5"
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
      <p className="text-sm font-medium">SVG 업로드</p>
      <p className="mt-1 text-xs text-[var(--color-fg-muted)]">
        클릭하거나 화면 어디든 드래그앤드롭
      </p>
    </label>
  );
}
