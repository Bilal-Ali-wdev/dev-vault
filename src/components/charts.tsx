// Server-safe chart pieces (no hooks). The interactive bar chart lives in pill-bars.tsx.

/** Tiny line chart for KPI cards. Values 0–28 (use `scaleSpark` for raw numbers). */
export function Spark({ points, color }: { points: number[]; color: string }) {
  const d = points.map((y, i) => `${(i / Math.max(1, points.length - 1)) * 100},${30 - y}`).join(" ");
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="h-8 w-full" aria-hidden="true">
      <polyline points={d} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/** Map raw values onto Spark's 2–28 range. A flat series sits in the middle. */
export function scaleSpark(values: number[]): number[] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (max === min) return values.map(() => 15);
  return values.map((v) => 2 + ((v - min) / (max - min)) * 26);
}
