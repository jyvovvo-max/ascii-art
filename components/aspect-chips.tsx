"use client";

import { ASPECT_RATIOS, type AspectRatio } from "@/lib/aspect";

type Props = {
  value: AspectRatio;
  onChange: (value: AspectRatio) => void;
};

export function AspectChips({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <div className="text-[11px] uppercase tracking-[0.18em] text-[var(--color-fg-muted)]">
        비율
      </div>
      <div className="grid grid-cols-7 gap-1">
        {ASPECT_RATIOS.map((ratio) => {
          const active = ratio === value;
          return (
            <button
              key={ratio}
              type="button"
              onClick={() => onChange(ratio)}
              aria-pressed={active}
              title={ratio}
              className={[
                "flex items-center justify-center rounded-md py-2 text-[10px] tabular-nums transition-colors border",
                active
                  ? "bg-white/15 border-white/30 text-[var(--color-fg)]"
                  : "bg-transparent border-white/10 text-[var(--color-fg-muted)] hover:border-white/20 hover:text-[var(--color-fg)]",
              ].join(" ")}
            >
              <AspectIcon ratio={ratio} active={active} />
            </button>
          );
        })}
      </div>
      <div className="text-center text-[10px] uppercase tracking-[0.2em] text-[var(--color-fg-muted)]">
        {value}
      </div>
    </div>
  );
}

function AspectIcon({ ratio, active }: { ratio: AspectRatio; active: boolean }) {
  const [wStr, hStr] = ratio.split(":");
  const w = Number(wStr);
  const h = Number(hStr);
  // 14px 컨테이너 내에서 비율 시각화
  const base = 18;
  const scale = Math.min(base / w, base / h);
  const boxW = Math.max(4, Math.round(w * scale));
  const boxH = Math.max(4, Math.round(h * scale));
  return (
    <span
      aria-hidden
      className={[
        "block rounded-[2px] border",
        active ? "border-white/70" : "border-white/30",
      ].join(" ")}
      style={{ width: boxW, height: boxH }}
    />
  );
}
