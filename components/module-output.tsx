"use client";

import { useEffect, useMemo, useState } from "react";
import { svgToAscii, type SvgToAsciiResult } from "@/lib/svg-to-ascii";
import { parseSvgAsset } from "@/lib/parse-svg";
import { previewDimensions, ASPECT_DIMENSIONS } from "@/lib/aspect";
import type { AsciiControls } from "@/lib/controls";

type Props = {
  /** 변환 대상 이미지 URL */
  targetUrl: string;
  /** 모듈 자산 SVG 마크업 텍스트 */
  moduleAsset: string;
  controls: AsciiControls;
};

type State =
  | { kind: "loading" }
  | { kind: "ready"; result: SvgToAsciiResult }
  | { kind: "error"; message: string };

const CELL_UNIT = 100; // 출력 SVG 좌표계의 셀 한 변 (단위는 의미 없음)

export function ModuleOutput({ targetUrl, moduleAsset, controls }: Props) {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [moduleUrl, setModuleUrl] = useState<string | null>(null);

  const { moduleSize, levels, aspect } = controls;

  // 모듈 자산 blob URL — moduleAsset 변경 시 재생성
  useEffect(() => {
    const parsed = parseSvgAsset(moduleAsset);
    setModuleUrl(parsed.blobUrl);
    return () => parsed.revoke();
  }, [moduleAsset]);

  // 변환 대상의 명도 그리드 계산
  useEffect(() => {
    const { width, height } = previewDimensions(aspect, 1024);
    let cancelled = false;
    setState({ kind: "loading" });
    svgToAscii(targetUrl, {
      moduleSize,
      levels,
      canvasWidth: width,
      canvasHeight: height,
      cellAspect: 1, // 모듈 모드는 정사각 셀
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
    const W = cols * CELL_UNIT;
    const H = rows * CELL_UNIT;
    // 출력 비율의 실제 픽셀(2560 기준) — 다운로드용 메타정보
    const target = ASPECT_DIMENSIONS[aspect];
    return { W, H, cols, rows, targetW: target.width, targetH: target.height };
  }, [state, aspect]);

  if (state.kind === "loading" || !moduleUrl) {
    return (
      <div className="text-xs uppercase tracking-[0.2em] text-[var(--color-fg-muted)]">
        변환 중…
      </div>
    );
  }

  if (state.kind === "error") {
    return (
      <div className="text-xs text-red-300">에러: {state.message}</div>
    );
  }

  if (!layout) return null;
  const { W, H } = layout;
  const result = state.result;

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
          // 명도(0=어둠, 1=밝음) → opacity (어두울수록 진함)
          // 명도 단계로 양자화
          const bucket = Math.min(levels - 1, Math.floor(cell.lum * levels));
          const lumStep = bucket / (levels - 1);
          const opacity = 1 - lumStep;
          if (opacity < 0.04) return null;
          return (
            <image
              key={`${ri}-${ci}`}
              href={moduleUrl}
              x={ci * CELL_UNIT}
              y={ri * CELL_UNIT}
              width={CELL_UNIT}
              height={CELL_UNIT}
              opacity={opacity}
              preserveAspectRatio="xMidYMid meet"
            />
          );
        }),
      )}
    </svg>
  );
}
