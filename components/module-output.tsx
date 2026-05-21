"use client";

import { useEffect, useMemo, useState } from "react";
import { svgToAscii, type SvgToAsciiResult } from "@/lib/svg-to-ascii";
import { previewDimensions } from "@/lib/aspect";
import type { AsciiControls } from "@/lib/controls";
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

  const { moduleSize, aspect } = controls;
  // 자산 개수가 명도 단계가 됨
  const levels = moduleAssets.length;

  useEffect(() => {
    if (levels < 1) return;
    const { width, height } = previewDimensions(aspect, 1024);
    let cancelled = false;
    setState({ kind: "loading" });
    svgToAscii(targetUrl, {
      moduleSize,
      levels: Math.max(2, levels), // svgToAscii 가 levels>=2 강제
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
      {result.cells.map((row, ri) =>
        row.map((cell, ci) => {
          // 명도(0=어둠, 1=밝음) → 자산 인덱스 (0=어두움용, N-1=밝음용)
          const idx = Math.min(N - 1, Math.floor(cell.lum * N));
          const asset = moduleAssets[idx];
          return (
            <image
              key={`${ri}-${ci}`}
              href={asset.url}
              x={ci * CELL_UNIT}
              y={ri * CELL_UNIT}
              width={CELL_UNIT}
              height={CELL_UNIT}
              preserveAspectRatio="xMidYMid meet"
            />
          );
        }),
      )}
    </svg>
  );
}
