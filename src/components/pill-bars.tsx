"use client";

import { useState } from "react";
import { cn } from "@/lib/format";

export type BarSeries = { label: string; bars: { label: string; value: number; display: string }[] };

/** Pill bar chart with a range switcher; the two highest bars are highlighted and labelled. */
export function PillBars({ title, series, initial = series.length - 1 }: { title: string; series: BarSeries[]; initial?: number }) {
  const [sel, setSel] = useState(initial);
  const { bars } = series[sel];
  const max = Math.max(...bars.map((b) => b.value));
  const top = max > 0 ? [...bars.keys()].sort((a, b) => bars[b].value - bars[a].value).slice(0, 2).filter((i) => bars[i].value > 0) : [];
  const dense = bars.length > 14;

  return (
    <div className="flex min-h-[300px] flex-1 flex-col gap-3 rounded-[14px] bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-semibold">{title}</span>
        <span className="flex gap-1 text-[10px] text-[#8A8A86]" role="tablist" aria-label="Range">
          {series.map((s, i) => (
            <button
              key={s.label}
              type="button"
              role="tab"
              aria-selected={i === sel}
              onClick={() => setSel(i)}
              className={cn("rounded-full px-2 py-0.5", i === sel ? "bg-coal text-white" : "bg-paper hover:text-coal")}
            >
              {s.label}
            </button>
          ))}
        </span>
      </div>
      <div className={cn("flex flex-1 items-end justify-between px-2 pt-5", dense ? "gap-1" : "gap-3")}>
        {bars.map((b, i) => {
          const hi = top.includes(i);
          const h = max > 0 ? Math.max(4, (b.value / max) * 100) : 4;
          return (
            <div key={i} className="group relative flex h-full flex-1 flex-col items-center justify-end gap-1.5" title={`${b.label}: ${b.display}`}>
              {hi && <span className="absolute -top-5 z-10 rounded-md bg-coal px-1.5 py-0.5 text-[9px] whitespace-nowrap text-white">{b.display}</span>}
              <span className="relative w-full max-w-[22px] flex-1 rounded-full bg-grape-50">
                <span className="absolute inset-x-0 bottom-0 rounded-full transition-[height] duration-300" style={{ height: `${h}%`, background: hi ? "#8B3DFF" : "#C9AEFF" }} />
              </span>
              <span className={cn("text-[9px] whitespace-nowrap text-[#8A8A86]", dense && i % 5 !== 0 && "invisible")}>{b.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
