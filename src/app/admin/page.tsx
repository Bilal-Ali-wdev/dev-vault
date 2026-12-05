import { Icon } from "@/components/icons";
import { scaleSpark, Spark } from "@/components/charts";
import { PillBars, type BarSeries } from "@/components/pill-bars";
import { requireAdmin } from "@/lib/auth";
import { duration } from "@/lib/format";
import { Project, Secret, User, WorkSession, type IWorkSession } from "@/lib/models";
import type { Model } from "mongoose";

const DAY = 86_400_000;
const WEEK = 7 * DAY;
const SPARK_WEEKS = 10;

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

/** Total now, new in the last 7 days, and the running total at the end of each of the last 10 weeks. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function growth(model: Model<any>, filter: Record<string, unknown> = {}) {
  const now = Date.now();
  const since = new Date(now - SPARK_WEEKS * WEEK);
  const [total, recent] = await Promise.all([
    model.countDocuments(filter),
    model.find({ ...filter, createdAt: { $gte: since } }).select("createdAt").lean<{ createdAt: Date }[]>(),
  ]);
  const times = recent.map((r) => new Date(r.createdAt).getTime());
  const series = Array.from({ length: SPARK_WEEKS }, (_, i) => {
    const end = now - (SPARK_WEEKS - 1 - i) * WEEK;
    return total - times.filter((t) => t > end).length;
  });
  return { total, week: times.filter((t) => t > now - WEEK).length, series };
}

function hours(ms: number) {
  return ms / 3_600_000;
}

function bucketSessions(sessions: Pick<IWorkSession, "startedAt" | "endedAt">[], starts: number[], width: number) {
  const out = starts.map(() => 0);
  for (const s of sessions) {
    if (!s.endedAt) continue;
    const t = new Date(s.startedAt).getTime();
    const i = starts.findIndex((st) => t >= st && t < st + width);
    if (i >= 0) out[i] += new Date(s.endedAt).getTime() - t;
  }
  return out;
}

export default async function AdminOverview() {
  const a = await requireAdmin();
  const now = new Date();
  const today = startOfDay(now).getTime();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const weeksStart = today + DAY - 12 * WEEK; // start of the 12W chart, the widest range shown

  const [users, projects, secrets, sessions] = await Promise.all([
    growth(User, { role: { $ne: "admin" } }),
    growth(Project),
    growth(Secret),
    WorkSession.find({ startedAt: { $gte: new Date(Math.min(weeksStart, lastMonthStart.getTime())) }, endedAt: { $ne: null } })
      .select("startedAt endedAt")
      .lean<IWorkSession[]>(),
  ]);

  const spent = (from: number, to: number) =>
    sessions.reduce((sum, s) => {
      const t = new Date(s.startedAt).getTime();
      return t >= from && t < to ? sum + (new Date(s.endedAt!).getTime() - t) : sum;
    }, 0);
  const thisMonth = spent(monthStart.getTime(), Infinity);
  const lastMonth = spent(lastMonthStart.getTime(), monthStart.getTime());
  const monthDelta = lastMonth ? Math.round(((thisMonth - lastMonth) / lastMonth) * 100) : null;

  const sparkWeeks = Array.from({ length: SPARK_WEEKS }, (_, i) => today + DAY - (SPARK_WEEKS - i) * WEEK);
  const weeklyHours = bucketSessions(sessions, sparkWeeks, WEEK);

  const days7 = Array.from({ length: 7 }, (_, i) => today - (6 - i) * DAY);
  const days30 = Array.from({ length: 30 }, (_, i) => today - (29 - i) * DAY);
  const weeks12 = Array.from({ length: 12 }, (_, i) => today + DAY - (12 - i) * WEEK);
  const toBars = (starts: number[], width: number, label: (d: Date) => string) =>
    bucketSessions(sessions, starts, width).map((ms, i) => ({ label: label(new Date(starts[i])), value: hours(ms), display: duration(ms) }));

  const series: BarSeries[] = [
    { label: "7D", bars: toBars(days7, DAY, (d) => d.toLocaleDateString("en-US", { weekday: "short" })) },
    { label: "30D", bars: toBars(days30, DAY, (d) => String(d.getDate())) },
    { label: "12W", bars: toBars(weeks12, WEEK, (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" })) },
  ];

  const kpis = [
    { label: "Total users", value: String(users.total), delta: `+${users.week}`, color: "#22C55E", bg: "#E3F8EA", fg: "#15803D", points: users.series },
    { label: "Projects", value: String(projects.total), delta: `+${projects.week}`, color: "#8B3DFF", bg: "#EFE7FF", fg: "#6B21D8", points: projects.series },
    {
      label: "Hours this month",
      value: duration(thisMonth),
      delta: monthDelta === null ? "new" : `${monthDelta >= 0 ? "+" : ""}${monthDelta}%`,
      color: "#EC4899",
      bg: "#FDE7F3",
      fg: "#BE185D",
      points: weeklyHours,
    },
    { label: "Secrets encrypted", value: String(secrets.total), delta: `+${secrets.week}`, color: "#F59E0B", bg: "#FEF3DC", fg: "#B45309", points: secrets.series },
  ];

  return (
    <>
      <div className="flex flex-col gap-0.5 pt-1">
        <h1 className="font-display text-[26px] font-semibold tracking-[-0.03em]">Welcome back, {a.user.name.split(" ")[0]} 👋</h1>
        <p className="text-[13px] text-[#6B6B68]">Platform overview across every DevVault workspace.</p>
      </div>

      <div className="grid grid-cols-4 gap-2.5 max-xl:grid-cols-2 max-sm:grid-cols-1">
        {kpis.map((k) => (
          <div key={k.label} className="flex flex-col gap-1.5 rounded-[14px] bg-white p-3.5">
            <div className="flex items-center justify-between text-[12px] text-[#6B6B68]">
              <span>{k.label}</span>
              <Icon name="external" size={12} />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[26px] font-semibold tracking-[-0.03em]">{k.value}</span>
              <span className="rounded-full px-1.5 py-px text-[10px] font-semibold" style={{ background: k.bg, color: k.fg }}>
                {k.delta}
              </span>
            </div>
            <Spark points={scaleSpark(k.points)} color={k.color} />
          </div>
        ))}
      </div>

      <PillBars title="Work sessions over time" series={series} />
    </>
  );
}
