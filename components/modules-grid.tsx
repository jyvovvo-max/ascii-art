"use client";

import type { ModuleAsset } from "@/lib/modules-state";

type Props = {
  assets: ModuleAsset[];
  onRemove: (id: string) => void;
};

export function ModulesGrid({ assets, onRemove }: Props) {
  if (assets.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-center">
        <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--color-fg-muted)]">
          모듈 ({assets.length})
        </span>
        <span className="text-[10px] text-[var(--color-fg-muted)]">
          어두움 → 밝음
        </span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {assets.map((asset, i) => (
          <div key={asset.id} className="relative group">
            <div className="svg-preview rounded-md border border-white/10 overflow-hidden aspect-square">
              <img
                src={asset.url}
                alt=""
                className="w-full h-full object-contain"
                draggable={false}
              />
            </div>
            <button
              type="button"
              onClick={() => onRemove(asset.id)}
              className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-black/80 text-white text-[10px] leading-[14px] opacity-0 group-hover:opacity-100 transition-opacity border border-white/30 flex items-center justify-center"
              aria-label="삭제"
              title="삭제"
            >
              ×
            </button>
            <div className="absolute bottom-0.5 right-0.5 text-[9px] leading-[1] text-white/60 bg-black/50 px-1 py-0.5 rounded-[3px] tabular-nums">
              {i + 1}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
