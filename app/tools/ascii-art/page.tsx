"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AssetSlot } from "@/components/asset-slot";
import { AssetPreview } from "@/components/asset-preview";
import { ModulesGrid } from "@/components/modules-grid";
import { AsciiOutput } from "@/components/ascii-output";
import { ModuleOutput } from "@/components/module-output";
import { Slider } from "@/components/slider";
import { AspectChips } from "@/components/aspect-chips";
import { ColorModeControl } from "@/components/color-mode-control";
import { useFileDrop } from "@/lib/use-file-drop";
import { readImageFile, readSvgFile } from "@/lib/read-asset";
import { generateAssetId, type ModuleAsset } from "@/lib/modules-state";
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

const EMPTY_TARGET: TargetState = {
  url: null,
  name: null,
  revoke: null,
  error: null,
};

export default function AsciiArtPage() {
  const [target, setTarget] = useState<TargetState>(EMPTY_TARGET);
  const [moduleAssets, setModuleAssets] = useState<ModuleAsset[]>([]);
  const [moduleError, setModuleError] = useState<string | null>(null);
  const [controls, setControls] = useState<AsciiControls>(DEFAULT_CONTROLS);

  const targetSlotRef = useRef<HTMLDivElement>(null);
  const moduleSlotRef = useRef<HTMLDivElement>(null);

  const updateControls = <K extends keyof AsciiControls>(
    key: K,
    value: AsciiControls[K],
  ) => {
    setControls((prev) => ({ ...prev, [key]: value }));
  };

  // 언마운트 시 blob URL 모두 정리
  useEffect(() => {
    return () => {
      target.revoke?.();
      moduleAssets.forEach((m) => m.revoke());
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

  const addModuleFiles = useCallback(async (files: File[]) => {
    const added: ModuleAsset[] = [];
    const errors: string[] = [];
    for (const file of files) {
      try {
        const svg = await readSvgFile(file);
        const blob = new Blob([svg.source], { type: "image/svg+xml" });
        const url = URL.createObjectURL(blob);
        added.push({
          id: generateAssetId(),
          source: svg.source,
          url,
          name: svg.name,
          revoke: () => URL.revokeObjectURL(url),
        });
      } catch (err) {
        errors.push(
          err instanceof Error ? err.message : "파일을 읽을 수 없습니다.",
        );
      }
    }
    if (added.length > 0) {
      setModuleAssets((prev) => [...prev, ...added]);
    }
    setModuleError(errors.length ? errors.join(" / ") : null);
  }, []);

  const removeModule = useCallback((id: string) => {
    setModuleAssets((prev) => {
      const removed = prev.find((m) => m.id === id);
      removed?.revoke();
      return prev.filter((m) => m.id !== id);
    });
  }, []);

  const handleGlobalDrop = useCallback(
    (files: File[], event: DragEvent) => {
      const node = event.target as Node | null;
      // 모듈 슬롯 위로 떨어뜨리면 모든 파일을 모듈로
      if (node && moduleSlotRef.current?.contains(node)) {
        void addModuleFiles(files);
        return;
      }
      // 그 외: 첫 파일만 변환 대상으로 (변환 대상은 1개)
      if (files[0]) loadTarget(files[0]);
    },
    [loadTarget, addModuleFiles],
  );

  const isDragging = useFileDrop({ onFiles: handleGlobalDrop });

  const isModuleMode = moduleAssets.length > 0 && !!target.url;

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
          acceptKind="image"
          onFiles={(files) => files[0] && loadTarget(files[0])}
          errorMessage={target.error}
          highlight={isDragging}
        >
          {target.url && target.name && (
            <AssetPreview
              url={target.url}
              fileName={target.name}
              label="원본"
              height={120}
            />
          )}
        </AssetSlot>

        <AssetSlot
          ref={moduleSlotRef}
          heading="모듈 자산"
          description="B · SVG · 어두움 → 밝음 순서"
          uploaderTitle="모듈 SVG 추가"
          uploaderHint="여러 개 선택 가능"
          acceptKind="svg"
          multiple
          onFiles={addModuleFiles}
          errorMessage={moduleError}
          highlight={isDragging}
        >
          <ModulesGrid assets={moduleAssets} onRemove={removeModule} />
        </AssetSlot>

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
            label={
              isModuleMode
                ? `명도 단계 (모듈 ${moduleAssets.length}개)`
                : "명도 단계"
            }
            value={isModuleMode ? moduleAssets.length : controls.levels}
            min={LEVELS_MIN}
            max={LEVELS_MAX}
            disabled={isModuleMode}
            onChange={(v) => updateControls("levels", v)}
          />
          <AspectChips
            value={controls.aspect}
            onChange={(v) => updateControls("aspect", v)}
          />
          <ColorModeControl
            mode={controls.colorMode}
            solidColor={controls.solidColor}
            onModeChange={(m) => updateControls("colorMode", m)}
            onSolidColorChange={(c) => updateControls("solidColor", c)}
          />
        </section>

        <section className="rounded-xl border border-dashed border-white/10 p-3 text-[10px] leading-relaxed text-[var(--color-fg-muted)] space-y-1">
          <p className="text-[var(--color-fg)]">
            현재 모드: {isModuleMode ? "모듈 자산" : "ASCII 문자"}
          </p>
          <p>
            {isModuleMode
              ? `자산 ${moduleAssets.length}개 = 명도 ${moduleAssets.length}단계. 어두운 셀일수록 앞쪽 자산이.`
              : "모듈 자산을 추가하면 자산 개수만큼 명도 단계가 정해집니다."}
          </p>
          {isModuleMode && controls.colorMode !== "original" && (
            <p>
              컬러 모드는 자산의 <b className="text-[var(--color-fg)]">밝은 부분</b>에 적용됩니다(luminance mask). 자산을 "어두운 배경 + 밝은 모양"으로 만드세요.
            </p>
          )}
        </section>

        <footer className="mt-auto px-1 text-[10px] uppercase tracking-[0.2em] text-[var(--color-fg-muted)]">
          v0 · Phase 2-A++
        </footer>
      </aside>

      <main className="absolute inset-0 pl-[22rem] pr-6 py-6 flex items-center justify-center overflow-auto">
        {isModuleMode && target.url ? (
          <ModuleOutput
            targetUrl={target.url}
            moduleAssets={moduleAssets}
            controls={controls}
          />
        ) : (
          <AsciiOutput targetUrl={target.url} controls={controls} />
        )}
      </main>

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
              슬롯 B(모듈)에 놓으면 모듈로(여러 개 OK), 그 외는 변환 대상으로
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
