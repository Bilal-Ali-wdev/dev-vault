"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon, type IconName } from "./icons";
import { Logo } from "./logo";
import { Dot } from "./ui";
import { SignOutButton } from "./sign-out-button";
import { EndSessionModal } from "./session-modals";
import { cn, duration } from "@/lib/format";

type Nav = {
  user: { name: string; email: string };
  projects: { id: string; name: string; color: string }[];
  openTasks: number;
  active: { id: string; projectId: string; projectName: string; color: string; startedAt: string } | null;
};

const FREE_LIMIT = 5;
const PAGES: { href: string; icon: IconName; label: string }[] = [
  { href: "/dashboard", icon: "home", label: "Home" },
  { href: "/tasks", icon: "checkbox", label: "My tasks" },
  { href: "/assistant", icon: "sparkles", label: "AI assistant" },
  { href: "/vault", icon: "padlock", label: "Environment vault" },
];

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "U"
  );
}

const item = "flex h-[34px] items-center gap-[9px] rounded-full px-3";
const idle = "text-[#6B6B68] hover:bg-paper hover:text-coal";

function NavLink({ href, icon, label, active, badge, onClick }: { href: string; icon: IconName; label: string; active: boolean; badge?: number; onClick?: () => void }) {
  return (
    <Link href={href} onClick={onClick} aria-current={active ? "page" : undefined} className={cn(item, active ? "bg-lime font-semibold text-coal hover:text-coal" : idle)}>
      <Icon name={icon} size={15} />
      <span className="flex-1 truncate">{label}</span>
      {badge ? <span className={cn("rounded-full px-1.5 text-[11px] font-semibold", active ? "bg-coal text-lime" : "bg-paper text-[#6B6B68]")}>{badge}</span> : null}
    </Link>
  );
}

function SessionCard({ active }: { active: NonNullable<Nav["active"]> }) {
  const [now, setNow] = useState(() => Date.now());
  const [ending, setEnding] = useState(false);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="flex flex-col gap-2 rounded-[14px] bg-coal p-3 text-white">
      <div className="flex items-center gap-2 text-xs font-semibold text-lime">
        <span className="h-2 w-2 animate-pulse rounded-full bg-lime" />
        Session running · {duration(now - new Date(active.startedAt).getTime())}
      </div>
      <Link href={`/projects/${active.projectId}/sessions`} className="flex items-center gap-2 truncate text-[13px] font-medium text-white hover:text-white">
        <Dot color={active.color} />
        <span className="truncate">{active.projectName}</span>
      </Link>
      <button type="button" onClick={() => setEnding(true)} className="btn h-8 rounded-full bg-lime text-xs text-coal hover:bg-[#c6ef2a]">
        <Icon name="stop" size={12} />
        End &amp; log session
      </button>
      <EndSessionModal open={ending} onClose={() => setEnding(false)} projectId={active.projectId} sessionId={active.id} />
    </div>
  );
}

function Sidebar({ nav, open, close }: { nav: Nav; open: boolean; close: () => void }) {
  const path = usePathname();
  const activeProject = path.match(/^\/projects\/([a-f0-9]{24})/)?.[1];
  const used = nav.projects.length;
  const isActive = (href: string) => (href === "/assistant" || href === "/vault" ? path.endsWith(href) : path === href);

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-[rgba(15,23,42,.35)] md:hidden" onClick={close} />}
      <nav
        aria-label="Main"
        className={cn(
          "flex w-[236px] flex-none flex-col gap-1 rounded-[16px] bg-white px-3 py-4",
          "max-md:fixed max-md:inset-y-2.5 max-md:left-2.5 max-md:z-50 max-md:shadow-xl max-md:transition-transform",
          open ? "max-md:translate-x-0" : "max-md:-translate-x-[110%]",
          "md:sticky md:top-2.5 md:h-[calc(100vh-20px)]"
        )}
      >
        <div className="flex items-center justify-between px-1.5 pb-5">
          <Logo height={30} />
          <button type="button" onClick={close} aria-label="Close menu" className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8A8A86] md:hidden">
            <Icon name="x" />
          </button>
        </div>

        <span className="px-3 pb-1.5 text-[10px] font-semibold tracking-[0.08em] text-[#8A8A86] uppercase">Workspace</span>
        <div className="flex flex-col gap-1">
          {PAGES.map((p) => (
            <NavLink key={p.href} {...p} active={isActive(p.href)} badge={p.href === "/tasks" ? nav.openTasks : undefined} onClick={close} />
          ))}
        </div>

        <div className="flex items-center justify-between px-3 pt-5 pb-1.5">
          <span className="text-[10px] font-semibold tracking-[0.08em] text-[#8A8A86] uppercase">Projects</span>
          <Link href="/projects/new" onClick={close} aria-label="New project" title="New project" className="flex h-6 w-6 items-center justify-center rounded-full bg-paper text-coal hover:bg-lime hover:text-coal">
            <Icon name="plus" size={13} strokeWidth={2.4} />
          </Link>
        </div>
        <div className="flex min-h-0 flex-col gap-1 overflow-y-auto">
          {nav.projects.length === 0 && (
            <Link href="/projects/new" onClick={close} className="mx-1 rounded-[12px] border border-dashed border-[#D9D9D4] px-3 py-2.5 text-[13px] text-[#6B6B68] hover:border-coal hover:text-coal">
              Create your first project
            </Link>
          )}
          {nav.projects.map((p) => (
            <Link key={p.id} href={`/projects/${p.id}`} onClick={close} aria-current={activeProject === p.id ? "page" : undefined} className={cn(item, "flex-none", activeProject === p.id ? "bg-paper font-semibold text-coal hover:text-coal" : idle)}>
              <span className="flex h-[18px] w-[18px] flex-none items-center justify-center rounded-md text-[10px] font-bold text-white" style={{ background: p.color }}>
                {p.name[0]?.toUpperCase()}
              </span>
              <span className="flex-1 truncate">{p.name}</span>
              {nav.active?.projectId === p.id && <span className="h-1.5 w-1.5 rounded-full bg-lime ring-2 ring-lime/30" title="Session running" />}
            </Link>
          ))}
        </div>

        <div className="mt-auto flex flex-col gap-1 pt-4">
          {nav.active && (
            <div className="pb-2">
              <SessionCard active={nav.active} />
            </div>
          )}
          <div className="mb-2 flex flex-col gap-2 rounded-[14px] bg-paper p-3">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-coal">Free plan</span>
              <span className="text-[#6B6B68]">
                {used} / {FREE_LIMIT} projects
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-white">
              <div className="h-1.5 rounded-full bg-coal" style={{ width: `${Math.min(100, (used / FREE_LIMIT) * 100)}%` }} />
            </div>
            <Link href="/#pricing" className="inline-flex items-center gap-1 text-xs font-semibold text-coal hover:text-coal hover:underline">
              Upgrade to Pro
              <Icon name="arrowRight" size={12} />
            </Link>
          </div>
          <NavLink href="/settings" icon="settings" label="Settings" active={path === "/settings"} onClick={close} />
          <SignOutButton iconSize={15} className={cn(item, idle)} />
        </div>
      </nav>
    </>
  );
}

/** Jump to any project or page. Ctrl/⌘+K or "/" focuses it. */
function QuickSearch({ nav }: { nav: Nav }) {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const [hi, setHi] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName));
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing)) {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    const all = [
      ...nav.projects.map((p) => ({ href: `/projects/${p.id}`, label: p.name, hint: "Project", color: p.color as string | undefined, icon: undefined as IconName | undefined })),
      ...[...PAGES, { href: "/settings", icon: "settings" as IconName, label: "Settings" }, { href: "/projects/new", icon: "plus" as IconName, label: "New project" }].map((p) => ({ href: p.href, label: p.label, hint: "Page", color: undefined, icon: p.icon })),
    ];
    return (t ? all.filter((r) => r.label.toLowerCase().includes(t)) : all).slice(0, 8);
  }, [q, nav.projects]);

  function go(href: string) {
    router.push(href);
    setQ("");
    ref.current?.blur();
  }

  return (
    <div className="relative min-w-0 flex-1 max-sm:hidden md:max-w-[380px]">
      <label className={cn("flex items-center gap-2 rounded-full bg-paper px-3.5 py-2 text-[13px] text-[#8A8A86] ring-1 transition", focus ? "bg-white ring-coal" : "ring-transparent")}>
        <Icon name="search" size={14} />
        <span className="sr-only-x">Search projects and pages</span>
        <input
          ref={ref}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setHi(0);
          }}
          onFocus={() => setFocus(true)}
          onBlur={() => setTimeout(() => setFocus(false), 120)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setHi((h) => Math.min(results.length - 1, h + 1));
            }
            if (e.key === "ArrowUp") {
              e.preventDefault();
              setHi((h) => Math.max(0, h - 1));
            }
            if (e.key === "Enter" && results[hi]) go(results[hi].href);
            if (e.key === "Escape") ref.current?.blur();
          }}
          placeholder="Search projects, pages…"
          className="min-w-0 flex-1 border-0 bg-transparent text-coal outline-none placeholder:text-[#8A8A86]"
        />
        <span className="kbd border-[#E4E4DF] text-[10px] text-[#8A8A86] max-md:hidden">Ctrl K</span>
      </label>
      {focus && (
        <div role="listbox" className="absolute top-[calc(100%+8px)] left-0 z-50 w-full min-w-[300px] overflow-hidden rounded-[14px] border border-line bg-white p-1.5 shadow-[0_18px_40px_-12px_rgba(17,17,17,.25)]">
          {results.length === 0 && <div className="px-3 py-3 text-[13px] text-muted">No matches for “{q}”.</div>}
          {results.map((r, i) => (
            <button
              key={r.href + r.label}
              type="button"
              role="option"
              aria-selected={i === hi}
              onMouseEnter={() => setHi(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(r.href)}
              className={cn("flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left text-[13px]", i === hi ? "bg-paper text-coal" : "text-ink-2")}
            >
              {r.color ? (
                <span className="flex h-5 w-5 flex-none items-center justify-center rounded-md text-[10px] font-bold text-white" style={{ background: r.color }}>
                  {r.label[0]?.toUpperCase()}
                </span>
              ) : (
                <span className="flex h-5 w-5 flex-none items-center justify-center rounded-md bg-paper text-[#6B6B68]">
                  <Icon name={r.icon ?? "arrowRight"} size={12} />
                </span>
              )}
              <span className="flex-1 truncate font-medium">{r.label}</span>
              <span className="text-[11px] text-[#8A8A86]">{r.hint}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Member app frame — same look as the admin shell: floating sidebar + rounded header card. */
export function AppShell({ nav, children }: { nav: Nav; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="flex min-h-screen gap-2.5 bg-[#F6F6F3] p-2.5 text-sm text-coal">
      <Sidebar nav={nav} open={open} close={close} />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header, page headers and page content share one centred column so their edges line up. */}
        <div className="mx-auto flex w-full max-w-[1240px] min-w-0 flex-1 flex-col gap-3.5 [&_main]:px-0 [&_main]:pt-0">
          <header className="sticky top-2.5 z-30 flex h-16 items-center gap-3 rounded-[16px] bg-white/95 px-4 backdrop-blur">
            <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-full bg-paper md:hidden">
              <Icon name="menu" />
            </button>
            <span className="md:hidden">
              <Logo height={24} />
            </span>
            <QuickSearch nav={nav} />
            <div className="ml-auto flex items-center gap-2.5">
              <Link href="/projects/new" className="btn-primary h-9 rounded-full px-3.5 max-sm:hidden">
                <Icon name="plus" size={14} strokeWidth={2.4} />
                New project
              </Link>
              <Link href="/tasks" aria-label={`${nav.openTasks} open tasks`} title="Open tasks" className="relative inline-flex h-9 w-9 items-center justify-center rounded-full bg-paper text-[#6B6B68] hover:text-coal">
                <Icon name="bell" size={15} />
                {nav.openTasks > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-lime px-1 text-[9px] font-bold text-coal ring-2 ring-white">{nav.openTasks > 99 ? "99+" : nav.openTasks}</span>
                )}
              </Link>
              <Link href="/settings" title={nav.user.email} className="flex items-center gap-2 rounded-full bg-paper py-1 pr-3 pl-1 text-coal hover:text-coal max-sm:pr-1">
                <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-lime text-[11px] font-bold text-coal ring-2 ring-white">{initials(nav.user.name)}</span>
                <span className="flex flex-col leading-tight max-sm:hidden">
                  <span className="max-w-[140px] truncate text-[12px] font-semibold">{nav.user.name}</span>
                  <span className="text-[9px] tracking-wide text-[#8A8A86]">MEMBER</span>
                </span>
              </Link>
            </div>
          </header>
          <div className="flex min-w-0 flex-1 flex-col gap-3.5 px-1 pb-2">{children}</div>
        </div>
      </div>
    </div>
  );
}
