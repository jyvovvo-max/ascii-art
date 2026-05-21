"use client";

import { useEffect, useMemo, useState } from "react";
import { svgToAscii, type SvgToAsciiResult } from "@/lib/svg-to-ascii";
import { previewDimensions } from "@/lib/aspect";
import type { AsciiControls } from "@/lib/controls";

type Props = {
  /** 변환 대상 SVG (그림으로 표현하고 싶은 원본) */
  targetSvg: string | null;
  /** 모듈 자산 SVG. 있으면 모듈 모드, 없으면 ASCII 문자 모드 */
  moduleAsset?: string | null;
  controls: AsciiControls;
};

type State =
  | { kind: "empty" }
  | { kind: "loading" }
  | { kind: "ready"; result: SvgToAsciiResult }
  | { kind: "error"; message: string };

export function AsciiOutput({ targetSvg, controls }: Props) {
  const [state, setState] = useState<State>({ kind: "empty" });

  const { moduleSize, levels, aspect } = controls;

  useEffect(() => {
    if (!targetSvg) {
      setState({ kind: "empty" });
      return;
    }
    const { width, height } = previewDimensions(aspect, 1024);
    let cancelled = false;
    setState({ kind: "loading" });
    svgToAscii(targetSvg, {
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
  }, [targetSvg, moduleSize, levels, aspect]);

  const fontSize = useMemo(() => {
    if (state.kind !== "ready") return 12;
    const { cols, rows } = state.result;
    if (typeof window === "undefined") return 12;
    // 좌측 데크(약 22rem ≈ 352px) + 양옆 패딩 고려
    const availW = window.innerWidth - 384;
    const availH = window.innerHeight - 64;
    // 모노스페이스 가로:세로 ≒ 0.6:1 가정
    const byW = (availW / cols) / 0.6;
    const byH = availH / rows;
    return Math.max(3, Math.min(20, Math.floor(Math.min(byW, byH))));
  }, [state]);

  if (state.kind === "empty") {
    return (
      <div className="text-xs uppercase tracking-[0.2em] text-[var(--color-fg-muted)]">
        SVG를 업로드하면 여기에 ASCII가 나타납니다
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
    return (
      <div className="text-xs text-red-300">에러: {state.message}</div>
    );
  }

  return (
    <pre
      className="font-mono leading-none whitespace-pre text-[var(--color-fg)]"
      style={{
        fontSize: `${fontSize}px`,
        letterSpacing: "0",
        color: controls.monoColor,
      }}
    >
      {state.result.text}
    </pre>
  );
}
