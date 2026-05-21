"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { SvgUploader, readSvgFile } from "@/components/svg-uploader";
import { AsciiOutput } from "@/components/ascii-output";
import { Slider } from "@/components/slider";
import { AspectChips } from "@/components/aspect-chips";
import { useFileDrop } from "@/lib/use-file-drop";
import {
  DEFAULT_CONTROLS,
  LEVELS_MAX,
  LEVELS_MIN,
  MODULE_SIZE_MAX,
  MODULE_SIZE_MIN,
  type AsciiControls,
} from "@/lib/controls";

export default function AsciiArtPage() {
  const [svgSource, setSvgSource] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [controls, setControls] = useState<AsciiControls>(DEFAULT_CONTROLS);

  const updateControls = <K extends keyof AsciiControls>(
    key: K,
    value: AsciiControls[K],
  ) => {
    setControls((prev) => ({ ...prev, [key]: value }));
  };

  const handleFile = useCallback(async (file: File) => {
    try {
      const { source, name } = await readSvgFile(file);
      setSvgSource(source);
      setFileName(name);
      setErrorMessage(null);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "파일을 읽을 수 없습니다.",
      );
    }
  }, []);

  const isDragging = useFileDrop({ onFile: handleFile });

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

      <aside className="glass-deck fixed left-6 top-6 bottom-6 w-80 p-6 flex flex-col gap-6 overflow-y-auto z-10">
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

        <section className="flex flex-col gap-5">
          <Slider
            label="모듈 크기"
            value={controls.moduleSize}
            min={MODULE_SIZE_MIN}
            max={MODULE_SIZE_MAX}
            unit="px"
            onChange={(v) => updateControls("moduleSize", v)}
          />
          <Slider
            label="명도 단계"
            value={controls.levels}
            min={LEVELS_MIN}
            max={LEVELS_MAX}
            onChange={(v) => updateControls("levels", v)}
          />
          <AspectChips
            value={controls.aspect}
            onChange={(v) => updateControls("aspect", v)}
          />
        </section>

        <section className="rounded-xl border border-dashed border-white/10 p-3 text-[10px] leading-relaxed text-[var(--color-fg-muted)]">
          <p>컬러 모드 · 그라데이션은 Phase 2-B/C 에서 추가됩니다.</p>
        </section>

        <footer className="mt-auto text-[10px] uppercase tracking-[0.2em] text-[var(--color-fg-muted)]">
          v0 · Phase 2-A
        </footer>
      </aside>

      <main className="absolute inset-0 pl-[22rem] pr-6 py-6 flex items-center justify-center overflow-auto">
        <AsciiOutput svgSource={svgSource} controls={controls} />
      </main>

      {/* 드래그 중 전체 화면 오버레이 */}
      <div
        className={[
          "fixed inset-0 z-50 pointer-events-none transition-opacity duration-150",
          isDragging ? "opacity-100" : "opacity-0",
        ].join(" ")}
        aria-hidden={!isDragging}
      >
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
        <div className="absolute inset-6 rounded-2xl border-2 border-dashed border-white/40 flex items-center justify-center">
          <div className="text-center">
            <p className="text-2xl font-medium">여기에 놓으세요</p>
            <p className="mt-2 text-sm text-[var(--color-fg-muted)]">
              SVG 파일을 드롭하면 ASCII로 변환됩니다
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
