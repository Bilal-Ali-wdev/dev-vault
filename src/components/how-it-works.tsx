"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { BrandLogo } from "./brand-logos";
import { Icon, type IconName } from "./icons";
import { cn } from "@/lib/format";

/* Landing page "How it works": the four steps are tabs (icon + chevron) that switch the
 * preview on the lime panel. Autoplays while the section is on screen, pauses on hover,
 * and stops for good once the visitor picks a step. No autoplay with reduced motion. */

const STEP_MS = 6000;

const STEPS: { title: string; body: string; icon: IconName; tag: string }[] = [
  { title: "Create your account", body: "Sign up and verify your email with a one-time 6-digit code.", icon: "mail", tag: "Sign up" },
  { title: "Secure it with MFA", body: "Scan a QR code with any authenticator app and save your recovery codes.", icon: "shieldCheck", tag: "Protect" },
  { title: "Bring in your projects", body: "Add services, env variables, docs and tasks. Link GitHub if you like.", icon: "folder", tag: "Import" },
  { title: "Ask where you left off", body: "Log sessions as you work. Resume My Work and the AI handle the remembering.", icon: "sparkles", tag: "Resume" },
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

/** Staggered entrance for the parts of a preview card. */
function In({ i = 0, className, children }: { i?: number; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("animate-step-in motion-reduce:animate-none", className)} style={{ animationDelay: `${i * 80}ms` }}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------- previews */

function AccountPreview() {
  const digits = ["4", "8", "2", "9", "1", ""];
  return (
    <div className="flex flex-col gap-4">
      <In className="flex items-center justify-between">
        <span className={`${jak} text-[17px] font-semibold`}>Verify your email</span>
        <span className="rounded-full bg-lime-50 px-2.5 py-1 text-[11px] font-semibold ring-1 ring-lime">Code sent · 0:42</span>
      </In>
      <In i={1} className="flex flex-col gap-1.5">
        <span className="text-[11px] font-medium text-smoke">Email</span>
        <span className="flex h-10 items-center gap-2 rounded-xl bg-paper px-3 text-[13px]">
          <Icon name="mail" size={14} className="text-smoke" />
          ada@storefront.dev
          <Icon name="check" size={14} strokeWidth={2.8} className="ml-auto text-[#16A34A]" />
        </span>
      </In>
      <In i={2} className="flex flex-col gap-1.5">
        <span className="text-[11px] font-medium text-smoke">6-digit code</span>
        <div className="grid grid-cols-6 gap-2">
          {digits.map((d, i) => (
            <span key={i} className={cn(`${jak} flex h-11 items-center justify-center rounded-xl text-lg font-semibold`, d ? "bg-paper" : "bg-white ring-2 ring-coal")}>
              {d || <span className="h-5 w-0.5 animate-pulse bg-coal" />}
            </span>
          ))}
        </div>
      </In>
      <In i={3}>
        <span className="flex h-11 items-center justify-center gap-2 rounded-full bg-coal text-[13px] font-semibold text-white">
          Verify email
          <Icon name="arrowRight" size={14} strokeWidth={2.4} />
        </span>
      </In>
    </div>
  );
}

function Finder({ x, y }: { x: number; y: number }) {
  return (
    <>
      <rect x={x + 0.5} y={y + 0.5} width={6} height={6} rx={1.5} fill="none" stroke="currentColor" strokeWidth={1} />
      <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.8} />
    </>
  );
}

/** Decorative QR-like grid: three finder squares + a fixed pseudo-random pattern. */
function FakeQr() {
  const n = 21;
  const finder = (x: number, y: number) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  const cells: [number, number][] = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!finder(x, y) && (x * 7 + y * 13 + x * y * 3) % 5 < 2) cells.push([x, y]);
  return (
    <svg viewBox={`0 0 ${n} ${n}`} className="h-full w-full text-coal" fill="currentColor" aria-hidden="true">
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x + 0.1} y={y + 0.1} width={0.8} height={0.8} rx={0.25} />
      ))}
      <Finder x={0} y={0} />
      <Finder x={n - 7} y={0} />
      <Finder x={0} y={n - 7} />
    </svg>
  );
}

function MfaPreview() {
  return (
    <div className="flex flex-col gap-4">
      <In className="flex items-center justify-between">
        <span className={`${jak} text-[17px] font-semibold`}>Two-factor setup</span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-coal px-2.5 py-1 text-[11px] font-semibold text-lime">
          <Icon name="shieldCheck" size={12} strokeWidth={2.4} />
          TOTP
        </span>
      </In>
      <div className="flex gap-4">
        <In i={1} className="relative h-[108px] w-[108px] flex-none overflow-hidden rounded-2xl bg-paper p-2">
          <FakeQr />
          <span className="absolute inset-x-0 top-0 h-8 animate-scan bg-gradient-to-b from-transparent via-lime/60 to-transparent motion-reduce:hidden" />
        </In>
        <In i={2} className="flex min-w-0 flex-1 flex-col justify-center gap-2 text-[12px] text-smoke">
          <span className="flex items-center gap-2">
            <span className="flex h-5 w-5 flex-none items-center justify-center rounded-full bg-lime text-[10px] font-bold text-coal">1</span>
            Scan with your authenticator
          </span>
          <span className="flex items-center gap-2">
            <span className="flex h-5 w-5 flex-none items-center justify-center rounded-full bg-lime text-[10px] font-bold text-coal">2</span>
            Enter the 6-digit code
          </span>
          <span className={`${jak} mt-1 rounded-xl bg-paper px-3 py-2 text-center text-[18px] font-semibold tracking-[0.3em] text-coal`}>318 604</span>
        </In>
      </div>
      <In i={3} className="flex flex-col gap-1.5">
        <span className="text-[11px] font-medium text-smoke">Recovery codes</span>
        <div className="grid grid-cols-3 gap-1.5 font-mono text-[11px]">
          {["k7f2-9qd1", "mx4p-2hv8", "r9ct-5wz3", "b2ne-7yk6", "q8sd-1lu4", "t3gj-6ra9"].map((c) => (
            <span key={c} className="rounded-lg bg-paper px-2 py-1.5 text-center">
              {c}
            </span>
          ))}
        </div>
      </In>
    </div>
  );
}

function ProjectsPreview() {
  const rows: { icon: React.ReactNode; name: string; meta: string; badge: string }[] = [
    { icon: <BrandLogo name="github" size={18} decorative />, name: "acme/storefront-api", meta: "Read-only · 4 commits synced", badge: "Linked" },
    { icon: <BrandLogo name="supabase" size={18} decorative />, name: "Supabase", meta: "ada.dev@gmail.com · Free", badge: "Service" },
    { icon: <Icon name="padlock" size={16} />, name: "DATABASE_URL", meta: "Production · encrypted", badge: "Secret" },
  ];
  return (
    <div className="flex flex-col gap-3">
      <In className="flex items-center justify-between">
        <span className={`${jak} text-[17px] font-semibold`}>Import Storefront API</span>
        <span className="text-[11px] font-medium text-smoke">3 of 3 added</span>
      </In>
      {rows.map((r, i) => (
        <In key={r.name} i={i + 1} className="flex items-center gap-3 rounded-2xl bg-paper px-3 py-2.5">
          <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-white shadow-sm">{r.icon}</span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-[13px] font-semibold">{r.name}</span>
            <span className="truncate text-[11px] text-smoke">{r.meta}</span>
          </span>
          <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", r.badge === "Secret" ? "bg-coal text-lime" : r.badge === "Linked" ? "bg-lime" : "bg-white")}>{r.badge}</span>
        </In>
      ))}
    </div>
  );
}

function ResumePreview() {
  return (
    <div className="flex flex-col gap-3.5">
      <In className="flex items-center gap-3">
        <span className={`${jak} flex h-[44px] w-[44px] items-center justify-center rounded-full bg-coal font-bold text-lime`}>SF</span>
        <div>
          <div className="text-[15px] font-semibold">Storefront API</div>
          <div className="text-[12px] text-smoke">Last session · 2h 14m ago</div>
        </div>
        <span className="ml-auto rounded-full bg-lime px-2.5 py-1 text-[11px] font-bold">Active</span>
      </In>
      <In i={1} className="grid grid-cols-3 gap-2">
        {[["Progress", "68%"], ["Open tasks", "7"], ["Secrets", "6"]].map(([l, v]) => (
          <div key={l} className="rounded-2xl bg-paper p-3">
            <div className="text-[11px] text-smoke">{l}</div>
            <div className={`${jak} text-[18px] font-semibold`}>{v}</div>
          </div>
        ))}
      </In>
      <In i={2}>
        <div className="h-2 overflow-hidden rounded-full bg-grape-50">
          <div className="h-2 w-[68%] origin-left animate-grow rounded-full bg-grape motion-reduce:animate-none" />
        </div>
      </In>
      <In i={3} className="self-end rounded-[16px_16px_4px_16px] bg-coal px-3.5 py-2 text-[13px] text-white">Where did I stop?</In>
      <In i={4} className="rounded-2xl bg-lime-50 p-3 text-[13px] leading-normal ring-1 ring-lime">
        <strong>Next step:</strong> store processed webhook IDs before issuing refunds. <span className="text-[11px] font-bold text-grape">[1] [2]</span>
      </In>
    </div>
  );
}

const PREVIEWS = [AccountPreview, MfaPreview, ProjectsPreview, ResumePreview];

/* ------------------------------------------------------------ component */

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hover, setHover] = useState(false);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const reduced = usePrefersReducedMotion();

  // Only autoplay while the section is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (i: number, manual = false) => {
    setActive((i + STEPS.length) % STEPS.length);
    if (manual) setAuto(false);
  };

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const next = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: STEPS.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const n = (next + STEPS.length) % STEPS.length;
    go(n, true);
    tabRefs.current[n]?.focus();
  };

  const autoplay = auto && !reduced;
  const running = autoplay && inView && !hover;
  const Preview = PREVIEWS[active];

  return (
    <div ref={rootRef} className="grid items-stretch gap-10 lg:grid-cols-[1.08fr_1fr] max-lg:gap-6" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      {/* Preview panel */}
      <div
        role="tabpanel"
        id="how-panel"
        aria-labelledby={`how-tab-${active}`}
        className="relative h-[480px] overflow-hidden rounded-[32px] bg-lime max-sm:h-[460px] lg:h-auto"
      >
        {/* Absolute so the preview never sets the height: the panel always matches the step list. */}
        <div className="absolute inset-0 flex flex-col p-6 max-sm:p-4">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(0,0,0,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,.05)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_75%)]" />
        <p className="sr-only-x">
          Step {active + 1} of {STEPS.length}: {STEPS[active].title}. {STEPS[active].body}
        </p>

        <div aria-hidden="true" className="relative flex items-center justify-between">
          <span className={`${jak} inline-flex items-center gap-2 rounded-full bg-coal px-3 py-1.5 text-[12px] font-semibold text-lime`}>
            <Icon name={STEPS[active].icon} size={13} strokeWidth={2.2} />
            {STEPS[active].tag}
          </span>
          <span className={`${jak} text-[13px] font-semibold text-coal/60 tabular-nums`}>
            <span className="text-coal">0{active + 1}</span> / 0{STEPS.length}
          </span>
        </div>

        <div aria-hidden="true" className="relative flex min-h-0 flex-1 items-center justify-center py-3">
          <div key={active} className="w-full max-w-[400px] animate-step-card rounded-[24px] bg-white p-5 text-[13px] text-coal shadow-[0_24px_50px_rgba(0,0,0,.12)] motion-reduce:animate-none max-sm:p-4">
            <Preview />
          </div>
        </div>

        <div className="relative flex items-center justify-between">
          <div className="flex gap-1.5" aria-hidden="true">
            {STEPS.map((s, i) => (
              <span key={s.title} className={cn("h-2 rounded-full transition-all duration-500", i === active ? "w-7 bg-coal" : "w-2 bg-coal/25")} />
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" aria-label="Previous step" onClick={() => go(active - 1, true)} className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-coal shadow-sm transition hover:-translate-x-0.5 hover:bg-coal hover:text-lime">
              <Icon name="chevronLeft" size={18} strokeWidth={2.4} />
            </button>
            <button type="button" aria-label="Next step" onClick={() => go(active + 1, true)} className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-coal text-lime shadow-sm transition hover:translate-x-0.5 hover:bg-black">
              <Icon name="chevronRight" size={18} strokeWidth={2.4} />
            </button>
          </div>
        </div>
        </div>
      </div>

      {/* Step tabs */}
      <div role="tablist" aria-orientation="vertical" aria-label="How DevVault works" className="flex flex-col gap-3">
        {STEPS.map((s, i) => {
          const on = i === active;
          return (
            <button
              key={s.title}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`how-tab-${i}`}
              aria-selected={on}
              aria-controls="how-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => go(i, true)}
              onKeyDown={(e) => onTabKey(e, i)}
              className={cn(
                "group relative flex items-start gap-4 overflow-hidden rounded-[24px] p-5 text-left transition-all duration-300 outline-none",
                "focus-visible:ring-2 focus-visible:ring-coal focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
                on ? "bg-white shadow-[0_1px_2px_rgba(0,0,0,.04),0_22px_44px_rgba(0,0,0,.08)] ring-1 ring-black/5" : "bg-white/50 hover:bg-white hover:shadow-[0_12px_30px_rgba(0,0,0,.05)]"
              )}
            >
              <span className={cn("flex h-12 w-12 flex-none items-center justify-center rounded-full transition-all duration-300", on ? "scale-105 bg-lime text-coal" : "bg-coal text-lime group-hover:scale-105")}>
                <Icon name={s.icon} size={20} strokeWidth={2} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
                <span className="font-mono text-[11px] font-medium tracking-wider text-smoke">STEP 0{i + 1}</span>
                <span className={`${jak} text-[19px] font-semibold tracking-[-0.02em] text-coal`}>{s.title}</span>
                {/* Description expands on the active tab */}
                <span className={cn("grid transition-[grid-template-rows,opacity] duration-500 ease-out", on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                  <span className="overflow-hidden">
                    <span className="block pt-1.5 text-[15px] leading-relaxed text-smoke">{s.body}</span>
                  </span>
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "mt-2.5 flex h-9 w-9 flex-none items-center justify-center rounded-full transition-all duration-300",
                  on ? "rotate-90 bg-coal text-lime" : "bg-paper text-coal group-hover:translate-x-1 group-hover:bg-lime"
                )}
              >
                <Icon name="chevronRight" size={16} strokeWidth={2.4} />
              </span>

              {/* Autoplay progress; finishing it moves to the next step */}
              {on && autoplay && (
                <span aria-hidden="true" className="absolute inset-x-5 bottom-0 h-[3px] overflow-hidden rounded-full bg-black/5">
                  <span
                    key={active}
                    className="block h-full origin-left animate-step-progress rounded-full bg-coal"
                    style={{ animationDuration: `${STEP_MS}ms`, animationPlayState: running ? "running" : "paused" }}
                    onAnimationEnd={() => go(active + 1)}
                  />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
