"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { AssetSlot } from "@/components/asset-slot";
import { readSvgFile } from "@/components/svg-uploader";
import { AsciiOutput } from "@/components/ascii-output";
import { ModuleOutput } from "@/components/module-output";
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

type AssetState = {
  svg: string | null;
  name: string | null;
  error: string | null;
};

const EMPTY_ASSET: AssetState = { svg: null, name: null, error: null };

export default function AsciiArtPage() {
  const [target, setTarget] = useState<AssetState>(EMPTY_ASSET);
  const [moduleAsset, setModuleAsset] = useState<AssetState>(EMPTY_ASSET);
  const [controls, setControls] = useState<AsciiControls>(DEFAULT_CONTROLS);

  const targetSlotRef = useRef<HTMLDivElement>(null);
  const moduleSlotRef = useRef<HTMLDivElement>(null);

  const updateControls = <K extends keyof AsciiControls>(
    key: K,
    value: AsciiControls[K],
  ) => {
    setControls((prev) => ({ ...prev, [key]: value }));
  };

  const loadInto = useCallback(
    async (file: File, slot: "target" | "module") => {
      const setter = slot === "target" ? setTarget : setModuleAsset;
      try {
        const { source, name } = await readSvgFile(file);
        setter({ svg: source, name, error: null });
      } catch (err) {
        setter((prev) => ({
          ...prev,
          error: err instanceof Error ? err.message : "파일을 읽을 수 없습니다.",
        }));
      }
    },
    [],
  );

  const handleGlobalDrop = useCallback(
    (file: File, event: DragEvent) => {
      const target = event.target as Node | null;
      // 1) 드롭 위치가 모듈 슬롯 안이면 모듈로
      if (target && moduleSlotRef.current?.contains(target)) {
        void loadInto(file, "module");
        return;
      }
      // 2) 드롭 위치가 변환 대상 슬롯 안이면 변환 대상으로
      if (target && targetSlotRef.current?.contains(target)) {
        void loadInto(file, "target");
        return;
      }
      // 3) 그 외(캔버스 영역 등)는 비어있는 슬롯 우선
      // 둘 다 비어있으면 변환 대상부터, 변환 대상이 있으면 모듈 채움
      const slot = !target ? "target" : "target";
      // 위 로직은 단순화: 캔버스에 떨어뜨리면 항상 "변환 대상"
      void loadInto(file, "target");
      void slot; // ts-unused 방지
    },
    [loadInto],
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
            SVG를 ASCII 또는 모듈 패턴으로 변환합니다.
          </p>
        </header>

        <AssetSlot
          ref={targetSlotRef}
          heading="변환 대상"
          description="A"
          uploaderTitle="대상 SVG"
          uploaderHint="이 그림을 변환합니다"
          previewLabel="원본"
          previewHeight={120}
          svgSource={target.svg}
          fileName={target.name}
          onLoad={(svg, name) => setTarget({ svg, name, error: null })}
          onError={(msg) =>
            setTarget((prev) => ({ ...prev, error: msg }))
          }
          highlight={isDragging}
        />
        {target.error && (
          <div className="px-1 text-[11px] text-red-300">{target.error}</div>
        )}

        <AssetSlot
          ref={moduleSlotRef}
          heading="모듈 자산"
          description="B · 옵션"
          uploaderTitle="모듈 SVG"
          uploaderHint="문자 대신 사용할 자산"
          previewLabel="모듈"
          previewHeight={96}
          svgSource={moduleAsset.svg}
          fileName={moduleAsset.name}
          onLoad={(svg, name) =>
            setModuleAsset({ svg, name, error: null })
          }
          onError={(msg) =>
            setModuleAsset((prev) => ({ ...prev, error: msg }))
          }
          highlight={isDragging}
        />
        {moduleAsset.error && (
          <div className="px-1 text-[11px] text-red-300">
            {moduleAsset.error}
          </div>
        )}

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
            현재 모드:{" "}
            {moduleAsset.svg ? "모듈 자산" : "ASCII 문자"}
          </p>
          <p>
            {moduleAsset.svg
              ? "명도 단계에 따라 모듈 자산의 채움 강도(opacity)가 조절됩니다. 두께·획수 조절은 다음 단계."
              : "모듈 자산을 등록하면 ASCII 문자 대신 자산이 명도별로 배치됩니다."}
          </p>
        </section>

        <footer className="mt-auto px-1 text-[10px] uppercase tracking-[0.2em] text-[var(--color-fg-muted)]">
          v0 · Phase 2-A++
        </footer>
      </aside>

      <main className="absolute inset-0 pl-[22rem] pr-6 py-6 flex items-center justify-center overflow-auto">
        {target.svg && moduleAsset.svg ? (
          <ModuleOutput
            targetSvg={target.svg}
            moduleAsset={moduleAsset.svg}
            controls={controls}
          />
        ) : (
          <AsciiOutput targetSvg={target.svg} controls={controls} />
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
            <p className="text-2xl font-medium">SVG 파일을 놓으세요</p>
            <p className="mt-2 text-sm text-[var(--color-fg-muted)]">
              좌측 슬롯 위에 놓으면 그 슬롯으로, 캔버스에 놓으면 변환 대상으로
              들어갑니다
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
