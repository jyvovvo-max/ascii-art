"use client";

import { useCallback, useId, useRef, useState } from "react";

type Props = {
  onLoad: (svgSource: string, fileName: string) => void;
  onError?: (message: string) => void;
};

export function SvgUploader({ onLoad, onError }: Props) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(
    async (file: File | undefined | null) => {
      if (!file) return;
      const isSvgType = file.type === "image/svg+xml";
      const isSvgName = file.name.toLowerCase().endsWith(".svg");
      if (!isSvgType && !isSvgName) {
        onError?.("SVG 파일만 업로드할 수 있습니다.");
        return;
      }
      try {
        const text = await file.text();
        if (!text.includes("<svg")) {
          onError?.("유효한 SVG 콘텐츠가 아닙니다.");
          return;
        }
        onLoad(text, file.name);
      } catch (err) {
        onError?.(
          err instanceof Error ? err.message : "파일을 읽을 수 없습니다.",
        );
      }
    },
    [onLoad, onError],
  );

  return (
    <label
      htmlFor={inputId}
      onDragEnter={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        setIsDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        void handleFile(file);
      }}
      className={[
        "block cursor-pointer rounded-xl border border-dashed p-5 text-center transition-colors",
        isDragging
          ? "border-white/40 bg-white/10"
          : "border-white/15 hover:border-white/30 hover:bg-white/5",
      ].join(" ")}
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
      <p className="text-sm font-medium">SVG 파일 업로드</p>
      <p className="mt-1 text-xs text-[var(--color-fg-muted)]">
        드래그앤드롭 또는 클릭해서 선택
      </p>
    </label>
  );
}
