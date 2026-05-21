"use client";

import { useState } from "react";
import { HexColorPicker } from "react-colorful";
import type { ColorMode } from "@/lib/controls";

type Props = {
  mode: ColorMode;
  solidColor: string;
  onModeChange: (mode: ColorMode) => void;
  onSolidColorChange: (hex: string) => void;
};

const MODE_OPTIONS: { value: ColorMode; label: string }[] = [
  { value: "original", label: "원본" },
  { value: "solid", label: "단색" },
  { value: "gradient", label: "그라데이션" },
];

export function ColorModeControl({
  mode,
  solidColor,
  onModeChange,
  onSolidColorChange,
}: Props) {
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--color-fg-muted)]">
        컬러
      </span>

      <div className="grid grid-cols-3 gap-1">
        {MODE_OPTIONS.map((opt) => {
          const active = opt.value === mode;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onModeChange(opt.value)}
              aria-pressed={active}
              className={[
                "py-1.5 text-[11px] rounded-md border transition-colors",
                active
                  ? "bg-white/15 border-white/30 text-[var(--color-fg)]"
                  : "bg-transparent border-white/10 text-[var(--color-fg-muted)] hover:border-white/20 hover:text-[var(--color-fg)]",
              ].join(" ")}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {mode === "solid" && (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setPickerOpen((v) => !v)}
            className="flex items-center gap-2 rounded-md border border-white/10 px-2 py-1.5 hover:border-white/20 transition-colors"
          >
            <span
              className="w-5 h-5 rounded-sm border border-white/20"
              style={{ background: solidColor }}
              aria-hidden
            />
            <span className="text-xs tabular-nums text-[var(--color-fg)] uppercase">
              {solidColor}
            </span>
            <span className="ml-auto text-[10px] text-[var(--color-fg-muted)]">
              {pickerOpen ? "닫기" : "편집"}
            </span>
          </button>
          {pickerOpen && (
            <div className="rounded-lg overflow-hidden border border-white/10">
              <HexColorPicker
                color={solidColor}
                onChange={onSolidColorChange}
                style={{ width: "100%", height: 160 }}
              />
            </div>
          )}
        </div>
      )}

      {mode === "gradient" && (
        <div className="rounded-md border border-dashed border-white/10 px-2 py-2 text-[10px] text-[var(--color-fg-muted)]">
          그라데이션 편집기는 다음 단계에서 추가됩니다 (Phase 2-C).
        </div>
      )}
    </div>
  );
}
