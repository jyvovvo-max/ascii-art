"use client";

import { useEffect, useMemo, useState } from "react";
import { svgToAscii, type SvgToAsciiResult } from "@/lib/svg-to-ascii";
import { previewDimensions } from "@/lib/aspect";
import { sampleGradient, type AsciiControls } from "@/lib/controls";

type Props = {
  /** 변환 대상 이미지 URL (blob URL 등) */
  targetUrl: string | null;
  controls: AsciiControls;
};

type State =
  | { kind: "empty" }
  | { kind: "loading" }
  | { kind: "ready"; result: SvgToAsciiResult }
  | { kind: "error"; message: string };

export function AsciiOutput({ targetUrl, controls }: Props) {
  const [state, setState] = useState<State>({ kind: "empty" });

  const { moduleSize, levels, aspect, colorMode, solidColor, gradient } =
    controls;

  useEffect(() => {
    if (!targetUrl) {
      setState({ kind: "empty" });
      return;
    }
    const { width, height } = previewDimensions(aspect, 1024);
    let cancelled = false;
    setState({ kind: "loading" });
    svgToAscii(targetUrl, {
      moduleSize,
      levels,
      canvasWidth: width,
      canvasHeight: height,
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

  const fontSize = useMemo(() => {
    if (state.kind !== "ready") return 12;
    const { cols, rows } = state.result;
    if (typeof window === "undefined") return 12;
    const availW = window.innerWidth - 384;
    const availH = window.innerHeight - 64;
    const byW = availW / cols / 0.6;
    const byH = availH / rows;
    return Math.max(3, Math.min(20, Math.floor(Math.min(byW, byH))));
  }, [state]);

  if (state.kind === "empty") {
    return (
      <div className="text-xs uppercase tracking-[0.2em] text-[var(--color-fg-muted)]">
        이미지를 업로드하면 여기에 ASCII가 나타납니다
      </div>
    );
  }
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

  const { cells } = state.result;

  // 컬러 모드 단일색: 전체에 같은 색 → <pre>에 color 적용으로 충분
  if (colorMode === "solid") {
    return (
      <pre
        className="font-mono leading-none whitespace-pre"
        style={{
          fontSize: `${fontSize}px`,
          letterSpacing: 0,
          color: solidColor,
        }}
      >
        {state.result.text}
      </pre>
    );
  }

  // 원본 또는 그라데이션: 셀별로 색이 다름 → span 으로 감싸기
  return (
    <pre
      className="font-mono leading-none whitespace-pre"
      style={{ fontSize: `${fontSize}px`, letterSpacing: 0 }}
    >
      {cells.map((row, ri) => (
        <span key={ri} style={{ display: "block" }}>
          {row.map((cell, ci) => {
            const color =
              colorMode === "original"
                ? `rgb(${Math.round(cell.r)} ${Math.round(cell.g)} ${Math.round(cell.b)})`
                : sampleGradient(gradient, cell.lum);
            return (
              <span key={ci} style={{ color }}>
                {cell.char}
              </span>
            );
          })}
        </span>
      ))}
    </pre>
  );
}
