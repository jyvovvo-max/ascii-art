"use client";

import { useEffect, useMemo, useState } from "react";
import { svgToAscii, type SvgToAsciiResult } from "@/lib/svg-to-ascii";
import { previewDimensions } from "@/lib/aspect";
import { sampleGradient, type AsciiControls } from "@/lib/controls";
import type { ModuleAsset } from "@/lib/modules-state";

type Props = {
  targetUrl: string;
  /** 어두움 → 밝음 순서의 모듈 자산 배열 (1개 이상) */
  moduleAssets: ModuleAsset[];
  controls: AsciiControls;
};

type State =
  | { kind: "loading" }
  | { kind: "ready"; result: SvgToAsciiResult }
  | { kind: "error"; message: string };

const CELL_UNIT = 100;

export function ModuleOutput({ targetUrl, moduleAssets, controls }: Props) {
  const [state, setState] = useState<State>({ kind: "loading" });

  const { moduleSize, aspect, colorMode, solidColor, gradient } = controls;
  const levels = moduleAssets.length;

  useEffect(() => {
    if (levels < 1) return;
    const { width, height } = previewDimensions(aspect, 1024);
    let cancelled = false;
    setState({ kind: "loading" });
    svgToAscii(targetUrl, {
      moduleSize,
      levels: Math.max(2, levels),
      canvasWidth: width,
      canvasHeight: height,
      cellAspect: 1,
    })
      .then((result) => {
        if (!cancelled) setState({ kind: "ready", result });
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setState({
            kind: "error",
            message: err instanceof Error ? err.message : "변환 실패",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [targetUrl, moduleSize, levels, aspect]);

  const layout = useMemo(() => {
    if (state.kind !== "ready") return null;
    const { cols, rows } = state.result;
    return { W: cols * CELL_UNIT, H: rows * CELL_UNIT };
  }, [state]);

  if (state.kind === "loading") {
    return (
      <div className="text-xs uppercase tracking-[0.2em] text-[var(--color-fg-muted)]">
        변환 중…
      </div>
    );
  }
  if (state.kind === "error") {
    return <div className="text-xs text-red-300">에러: {state.message}</div>;
  }
  if (!layout) return null;

  const { W, H } = layout;
  const result = state.result;
  const N = moduleAssets.length;
  const useMask = colorMode !== "original";

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
      style={{
        maxWidth: "100%",
        maxHeight: "100%",
        width: "auto",
        height: "auto",
        display: "block",
      }}
    >
      {/* 컬러 모드일 때 자산을 luminance mask 로 사용 (밝은 부분에만 색 적용)
           bounding box 기준이라 어느 위치/크기의 rect 든 자동 fit */}
      {useMask && (
        <defs>
          {moduleAssets.map((asset) => (
            <mask
              key={asset.id}
              id={`mask-${asset.id}`}
              maskUnits="objectBoundingBox"
              maskContentUnits="objectBoundingBox"
            >
              <image
                href={asset.url}
                x={0}
                y={0}
                width={1}
                height={1}
                preserveAspectRatio="xMidYMid meet"
              />
            </mask>
          ))}
        </defs>
      )}

      {result.cells.map((row, ri) =>
        row.map((cell, ci) => {
          const idx = Math.min(N - 1, Math.floor(cell.lum * N));
          const asset = moduleAssets[idx];
          const x = ci * CELL_UNIT;
          const y = ri * CELL_UNIT;

          if (!useMask) {
            // 원본 모드: 자산 그대로
            return (
              <image
                key={`${ri}-${ci}`}
                href={asset.url}
                x={x}
                y={y}
                width={CELL_UNIT}
                height={CELL_UNIT}
                preserveAspectRatio="xMidYMid meet"
              />
            );
          }

          // 마스크 모드: 자산 모양으로 색상 사각형을 깎음
          const fill =
            colorMode === "solid"
              ? solidColor
              : sampleGradient(gradient, cell.lum);

          return (
            <rect
              key={`${ri}-${ci}`}
              x={x}
              y={y}
              width={CELL_UNIT}
              height={CELL_UNIT}
              fill={fill}
              mask={`url(#mask-${asset.id})`}
            />
          );
        }),
      )}
    </svg>
  );
}
