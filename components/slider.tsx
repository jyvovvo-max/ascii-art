"use client";

import { useId } from "react";

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  disabled?: boolean;
  onChange: (value: number) => void;
};

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  disabled = false,
  onChange,
}: Props) {
  const id = useId();
  return (
    <div
      className={[
        "flex flex-col gap-1.5",
        disabled ? "opacity-60" : "",
      ].join(" ")}
    >
      <div className="flex items-baseline justify-between">
        <label
          htmlFor={id}
          className="text-[11px] uppercase tracking-[0.18em] text-[var(--color-fg-muted)]"
        >
          {label}
        </label>
        <span className="text-xs tabular-nums text-[var(--color-fg)]">
          {value}
          {unit && (
            <span className="ml-0.5 text-[var(--color-fg-muted)]">{unit}</span>
          )}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="ascii-slider"
      />
    </div>
  );
}
