"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon, type IconName } from "./icons";
import { cn } from "@/lib/format";

/* Landing "Your day, before and after": one switch flips five topic cards between the
 * "without" and "with DevVault" story, in a staggered wave, and a bar shows the time cost.
 * Flips to "with" by itself once when it scrolls into view (unless reduced motion or the
 * visitor already used the switch). */

const TOPICS: { icon: IconName; topic: string; before: string; after: string; feature: string; cost: [string, string] }[] = [
  { icon: "clock", topic: "Where you left off", before: "Scroll Slack, old commits and browser history to piece it together.", after: "Last session, last finished task, blockers and next step — the moment you open it.", feature: "Resume My Work", cost: ["~15 min", "10 sec"] },
  { icon: "padlock", topic: "Environment secrets", before: "Hunt for the right .env in a notes app, a DM or an old laptop.", after: "Every environment in one encrypted, versioned vault. Reveal with MFA.", feature: "Environment Vault", cost: ["~20 min", "5 sec"] },
  { icon: "doc", topic: "Architecture", before: "Rebuild the whole system in your head before you dare touch the code.", after: "Records and docs are one search away, and the AI can explain them.", feature: "Docs + AI Assistant", cost: ["~15 min", "30 sec"] },
  { icon: "alert", topic: "Known blockers", before: "Forget last week’s bug and walk straight into it again.", after: "Issues logged with each session surface before you start.", feature: "Work Sessions", cost: ["~5 min", "Instant"] },
  { icon: "commit", topic: "Repo activity", before: "Open GitHub in another tab and skim commits to guess what changed.", after: "Commits sit right next to your tasks, synced read-only.", feature: "GitHub Integration", cost: ["~5 min", "Synced"] },
];

const jak = "font-display";
const REDUCED = "(prefers-reduced-motion: reduce)";

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(REDUCED);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(REDUCED).matches,
    () => false
  );
}

/** Two layers stacked in one grid cell so the card keeps the height of the taller one. */
function Swap({ on, before, after, className }: { on: boolean; before: React.ReactNode; after: React.ReactNode; className?: string }) {
  const layer = "col-start-1 row-start-1 transition-all duration-500 ease-out";
  return (
    <div className={cn("grid", className)}>
      <div aria-hidden={on} className={cn(layer, on ? "pointer-events-none -translate-y-1.5 opacity-0" : "opacity-100")}>
        {before}
      </div>
      <div aria-hidden={!on} className={cn(layer, on ? "opacity-100" : "pointer-events-none translate-y-1.5 opacity-0")}>
        {after}
      </div>
    </div>
  );
}

export function BeforeAfter() {
  const [on, setOn] = useState(false);
  const touched = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  // One automatic flip the first time the section is well into view.
  useEffect(() => {
    if (reduced) return;
    const el = rootRef.current;
    if (!el) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        t = setTimeout(() => !touched.current && setOn(true), 900);
      },
      { threshold: 0.45 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(t);
    };
  }, [reduced]);

  const set = (v: boolean) => {
    touched.current = true;
    setOn(v);
  };

  return (
    <div ref={rootRef} className="flex flex-col items-center gap-8">
      {/* Switch */}
      <div role="radiogroup" aria-label="Show your day" className="relative grid grid-cols-2 rounded-full bg-white p-1.5 shadow-[0_10px_30px_rgba(0,0,0,.06)] ring-1 ring-black/5">
        <span
          aria-hidden="true"
          className={cn("absolute inset-y-1.5 left-1.5 w-[calc(50%-6px)] rounded-full transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)]", on ? "translate-x-full bg-coal" : "translate-x-0 bg-paper")}
        />
        {[
          { v: false, label: "Without DevVault", icon: "board" as IconName },
          { v: true, label: "With DevVault", icon: "lock" as IconName },
        ].map((o) => {
          const active = on === o.v;
          return (
            <button
              key={o.label}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => set(o.v)}
              className={cn(
                `${jak} relative z-10 inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[14px] font-semibold whitespace-nowrap transition-colors duration-300 max-sm:px-3 max-sm:text-[13px]`,
                active ? (o.v ? "text-white" : "text-coal") : "text-smoke hover:text-coal"
              )}
            >
              <span className={cn("flex h-6 w-6 items-center justify-center rounded-full transition-colors duration-300", active && o.v ? "bg-lime text-coal" : "")}>
                <Icon name={o.icon} size={14} strokeWidth={2.2} />
              </span>
              {o.label}
            </button>
          );
        })}
      </div>

      {/* Cards: 3 on top, 2 below (each a third / half of a 6-col grid) */}
      <div className="grid w-full grid-cols-6 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
        {TOPICS.map((t, i) => (
          <article
            key={t.topic}
            className={cn(
              "relative flex flex-col gap-4 overflow-hidden rounded-[26px] p-6 transition-[background-color,box-shadow,color] duration-500 ease-out",
              i < 3 ? "lg:col-span-2" : "lg:col-span-3",
              i === 4 && "max-lg:col-span-2 max-sm:col-span-1",
              on ? "bg-coal text-white shadow-[0_24px_50px_rgba(0,0,0,.18)]" : "bg-white text-coal shadow-[0_1px_2px_rgba(0,0,0,.04)] ring-1 ring-black/5"
            )}
            style={{ transitionDelay: `${i * 70}ms` }}
          >
            {on && <span aria-hidden="true" className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-lime/10 blur-2xl" />}
            <div className="relative flex items-center justify-between gap-3">
              <span className="flex items-center gap-3">
                <span
                  className={cn("flex h-10 w-10 flex-none items-center justify-center rounded-full transition-colors duration-500", on ? "bg-lime text-coal" : "bg-paper text-smoke")}
                  style={{ transitionDelay: `${i * 70}ms` }}
                >
                  <Icon name={t.icon} size={17} strokeWidth={2.1} />
                </span>
                <h3 className={`${jak} m-0 text-[17px] font-semibold tracking-[-0.02em]`}>{t.topic}</h3>
              </span>
              <Swap
                on={on}
                className="flex-none justify-items-end"
                before={
                  <span className="inline-flex items-center gap-1 rounded-full bg-danger-50 px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-danger">
                    <Icon name="x" size={10} strokeWidth={3} />
                    {t.cost[0]}
                  </span>
                }
                after={
                  <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-coal">
                    <Icon name="check" size={11} strokeWidth={3} />
                    {t.cost[1]}
                  </span>
                }
              />
            </div>
            <Swap
              on={on}
              className="relative flex-1"
              before={<p className="m-0 text-[15px] leading-relaxed text-smoke">{t.before}</p>}
              after={
                <div className="flex flex-col items-start gap-3">
                  <p className="m-0 text-[15px] leading-relaxed text-white/85">{t.after}</p>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[.07] px-2.5 py-1 text-[11px] font-medium text-lime ring-1 ring-white/10">
                    <Icon name="sparkle" size={10} strokeWidth={2.4} />
                    {t.feature}
                  </span>
                </div>
              }
            />
          </article>
        ))}
      </div>

      {/* Summary: time to get back into flow */}
      <div className="flex w-full flex-wrap items-center gap-x-10 gap-y-5 rounded-[26px] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,.04)] ring-1 ring-black/5 max-sm:p-5">
        <div className="flex min-w-[240px] flex-1 flex-col gap-3">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-[13px] font-medium text-smoke">Time to get back into flow</span>
            <Swap
              on={on}
              className="justify-items-end"
              before={<span className={`${jak} text-[28px] leading-none font-semibold tracking-[-0.04em] text-danger`}>~60 min</span>}
              after={<span className={`${jak} text-[28px] leading-none font-semibold tracking-[-0.04em] text-coal`}>~2 min</span>}
            />
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-paper">
            <div className={cn("h-full rounded-full transition-all duration-700 ease-[cubic-bezier(.2,.8,.2,1)]", on ? "w-[4%] bg-lime" : "w-full bg-danger-500/80")} style={{ transitionDelay: on ? "250ms" : "0ms" }} />
          </div>
          <Swap
            on={on}
            before={
              <div className="flex flex-wrap gap-1.5">
                {["slack", "notes.txt", ".env.local", "git log", "your memory"].map((x) => (
                  <span key={x} className="rounded-full border border-dashed border-black/15 px-2.5 py-0.5 font-mono text-[11px] text-smoke">
                    {x}
                  </span>
                ))}
              </div>
            }
            after={
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-coal">
                <Icon name="check" size={13} strokeWidth={3} className="text-[#16A34A]" />
                Everything in one workspace that remembers
              </span>
            }
          />
        </div>
        <Link href="/signup" className="inline-flex h-12 flex-none items-center gap-2 rounded-full bg-coal px-6 text-[14px] font-semibold text-white transition hover:-translate-y-px hover:bg-black hover:text-white">
          Try it on your next switch
          <Icon name="arrowRight" size={15} strokeWidth={2.4} />
        </Link>
      </div>
    </div>
  );
}
