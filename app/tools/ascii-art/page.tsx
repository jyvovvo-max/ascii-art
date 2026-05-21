"use client";

import Link from "next/link";
import { useState } from "react";
import { SvgUploader } from "@/components/svg-uploader";
import { AsciiOutput } from "@/components/ascii-output";

const DEFAULT_MODULE_SIZE = 8;
const DEFAULT_LEVELS = 8;

export default function AsciiArtPage() {
  const [svgSource, setSvgSource] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  return (
    <div className="fixed inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 70% 30%, #1a1a22 0%, #0b0b0d 60%, #08080a 100%)",
        }}
        aria-hidden
      />

      <aside className="glass-deck fixed left-6 top-6 bottom-6 w-80 p-6 flex flex-col gap-6 overflow-y-auto">
        <header>
          <Link
            href="/"
            className="text-xs uppercase tracking-[0.2em] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
          >
            ← 허브
          </Link>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight">
            ASCII Art
          </h1>
          <p className="mt-2 text-sm text-[var(--color-fg-muted)]">
            SVG를 ASCII 아트로 변환합니다.
          </p>
        </header>

        <section className="flex flex-col gap-3">
          <SvgUploader
            onLoad={(svg, name) => {
              setSvgSource(svg);
              setFileName(name);
              setErrorMessage(null);
            }}
            onError={(msg) => setErrorMessage(msg)}
          />

          {fileName && (
            <div className="text-xs text-[var(--color-fg-muted)] truncate">
              <span className="text-[var(--color-fg)]">{fileName}</span>
            </div>
          )}

          {errorMessage && (
            <div className="text-xs text-red-300">{errorMessage}</div>
          )}
        </section>

        <section className="rounded-xl border border-dashed border-white/10 p-4 text-xs text-[var(--color-fg-muted)] space-y-1">
          <p className="font-medium text-[var(--color-fg)]">Phase 1 디폴트</p>
          <p>모듈 크기: {DEFAULT_MODULE_SIZE}px</p>
          <p>명도 단계: {DEFAULT_LEVELS}</p>
          <p className="pt-1 leading-relaxed">
            슬라이더 컨트롤은 Phase 2에서 추가됩니다.
          </p>
        </section>

        <footer className="mt-auto text-[10px] uppercase tracking-[0.2em] text-[var(--color-fg-muted)]">
          v0 · Phase 1
        </footer>
      </aside>

      <main className="absolute inset-0 pl-[22rem] pr-6 py-6 flex items-center justify-center overflow-auto">
        <AsciiOutput
          svgSource={svgSource}
          moduleSize={DEFAULT_MODULE_SIZE}
          levels={DEFAULT_LEVELS}
        />
      </main>
    </div>
  );
}
