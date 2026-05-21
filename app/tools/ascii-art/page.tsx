"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AssetSlot } from "@/components/asset-slot";
import { AsciiOutput } from "@/components/ascii-output";
import { ModuleOutput } from "@/components/module-output";
import { Slider } from "@/components/slider";
import { AspectChips } from "@/components/aspect-chips";
import { useFileDrop } from "@/lib/use-file-drop";
import { readImageFile, readSvgFile } from "@/lib/read-asset";
import {
  DEFAULT_CONTROLS,
  LEVELS_MAX,
  LEVELS_MIN,
  MODULE_SIZE_MAX,
  MODULE_SIZE_MIN,
  type AsciiControls,
} from "@/lib/controls";

type TargetState = {
  url: string | null;
  name: string | null;
  revoke: (() => void) | null;
  error: string | null;
};

type ModuleState = {
  source: string | null;
  url: string | null; // 미리보기용 blob URL
  name: string | null;
  revoke: (() => void) | null;
  error: string | null;
};

const EMPTY_TARGET: TargetState = {
  url: null,
  name: null,
  revoke: null,
  error: null,
};
const EMPTY_MODULE: ModuleState = {
  source: null,
  url: null,
  name: null,
  revoke: null,
  error: null,
};

export default function AsciiArtPage() {
  const [target, setTarget] = useState<TargetState>(EMPTY_TARGET);
  const [moduleAsset, setModuleAsset] = useState<ModuleState>(EMPTY_MODULE);
  const [controls, setControls] = useState<AsciiControls>(DEFAULT_CONTROLS);

  const targetSlotRef = useRef<HTMLDivElement>(null);
  const moduleSlotRef = useRef<HTMLDivElement>(null);

  const updateControls = <K extends keyof AsciiControls>(
    key: K,
    value: AsciiControls[K],
  ) => {
    setControls((prev) => ({ ...prev, [key]: value }));
  };

  // 언마운트 시 blob URL 정리
  useEffect(() => {
    return () => {
      target.revoke?.();
      moduleAsset.revoke?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadTarget = useCallback((file: File) => {
    try {
      const asset = readImageFile(file);
      setTarget((prev) => {
        prev.revoke?.();
        return {
          url: asset.url,
          name: asset.name,
          revoke: asset.revoke,
          error: null,
        };
      });
    } catch (err) {
      setTarget((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : "파일을 읽을 수 없습니다.",
      }));
    }
  }, []);

  const loadModule = useCallback(async (file: File) => {
    try {
      const svg = await readSvgFile(file);
      const blob = new Blob([svg.source], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      setModuleAsset((prev) => {
        prev.revoke?.();
        return {
          source: svg.source,
          url,
          name: svg.name,
          revoke: () => URL.revokeObjectURL(url),
          error: null,
        };
      });
    } catch (err) {
      setModuleAsset((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : "파일을 읽을 수 없습니다.",
      }));
    }
  }, []);

  const handleGlobalDrop = useCallback(
    (file: File, event: DragEvent) => {
      const node = event.target as Node | null;
      // 드롭 위치가 모듈 슬롯이면 모듈로
      if (node && moduleSlotRef.current?.contains(node)) {
        void loadModule(file);
        return;
      }
      // 슬롯 B 외 (변환 대상 슬롯 또는 캔버스 등): 변환 대상
      void loadTarget(file);
    },
    [loadTarget, loadModule],
  );

  const isDragging = useFileDrop({ onFile: handleGlobalDrop });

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

      <aside className="glass-deck fixed left-6 top-6 bottom-6 w-80 p-5 flex flex-col gap-5 overflow-y-auto z-10">
        <header className="px-1">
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
            이미지를 ASCII 격자 패턴으로 변환합니다.
          </p>
        </header>

        <AssetSlot
          ref={targetSlotRef}
          heading="변환 대상"
          description="A · 모든 이미지"
          uploaderTitle="대상 이미지"
          uploaderHint="PNG · JPG · SVG · WebP 등"
          previewLabel="원본"
          previewHeight={120}
          acceptKind="image"
          previewUrl={target.url}
          fileName={target.name}
          onFile={loadTarget}
          errorMessage={target.error}
          highlight={isDragging}
        />

        <AssetSlot
          ref={moduleSlotRef}
          heading="모듈 자산"
          description="B · SVG 전용"
          uploaderTitle="모듈 SVG"
          uploaderHint="문자 자리에 들어갈 자산"
          previewLabel="모듈"
          previewHeight={96}
          acceptKind="svg"
          previewUrl={moduleAsset.url}
          fileName={moduleAsset.name}
          onFile={loadModule}
          errorMessage={moduleAsset.error}
          highlight={isDragging}
        />

        <section className="flex flex-col gap-5 px-1">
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
          <p className="text-[var(--color-fg)] mb-1">
            현재 모드: {moduleAsset.source ? "모듈 자산" : "ASCII 문자"}
          </p>
          <p>
            {moduleAsset.source
              ? "모듈 자산이 명도 단계에 따라 채움 강도가 조절돼 격자에 배치됩니다."
              : "모듈 자산을 등록하면 ASCII 문자 대신 자산이 명도별로 배치됩니다."}
          </p>
        </section>

        <footer className="mt-auto px-1 text-[10px] uppercase tracking-[0.2em] text-[var(--color-fg-muted)]">
          v0 · Phase 2-A++
        </footer>
      </aside>

      <main className="absolute inset-0 pl-[22rem] pr-6 py-6 flex items-center justify-center overflow-auto">
        {target.url && moduleAsset.source ? (
          <ModuleOutput
            targetUrl={target.url}
            moduleAsset={moduleAsset.source}
            controls={controls}
          />
        ) : (
          <AsciiOutput targetUrl={target.url} controls={controls} />
        )}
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
            <p className="text-2xl font-medium">파일을 놓으세요</p>
            <p className="mt-2 text-sm text-[var(--color-fg-muted)]">
              슬롯 B(모듈)에 놓으면 모듈로, 그 외는 변환 대상으로
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
