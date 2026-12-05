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
    <div className="relative w-[240px] min-w-0 max-lg:w-[180px] max-md:hidden">
      <label className={cn("flex h-9 items-center gap-2 rounded-full border px-3 text-[13px] text-[#8A8A86] transition", focus ? "border-coal bg-white shadow-[0_0_0_3px_rgba(212,249,76,.45)]" : "border-[#EDEDE8] bg-[#FAFAF8] hover:border-[#D9D9D4]")}>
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
          placeholder="Search…"
          className="min-w-0 flex-1 border-0 bg-transparent text-coal outline-none placeholder:text-[#8A8A86]"
        />
        <span className="flex-none rounded-md border border-[#E4E4DF] bg-white px-1.5 py-px font-mono text-[10px] font-medium text-[#8A8A86] max-lg:hidden">Ctrl K</span>
      </label>
      {focus && (
        <div role="listbox" className="absolute top-[calc(100%+8px)] right-0 z-50 w-[320px] overflow-hidden rounded-[14px] border border-line bg-white p-1.5 shadow-[0_18px_40px_-12px_rgba(17,17,17,.25)]">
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

const SECTIONS: Record<string, string> = {
  "": "Overview",
  tasks: "Tasks",
  sessions: "Sessions",
  assistant: "AI assistant",
  github: "GitHub",
  services: "Services",
  vault: "Vault",
  docs: "Docs",
  settings: "Settings",
};

/** What the header shows on the left for the current route. */
function usePageTitle(nav: Nav): { crumb: string; title: string; icon?: IconName; color?: string } {
  const path = usePathname();
  if (path === "/projects/new") return { crumb: "Projects", title: "New project", icon: "plus" };
  const m = path.match(/^\/projects\/([a-f0-9]{24})(?:\/([^/]+))?/);
  if (m) {
    const p = nav.projects.find((x) => x.id === m[1]);
    return { crumb: `Projects / ${p?.name ?? "Project"}`, title: SECTIONS[m[2] ?? ""] ?? "Overview", color: p?.color, icon: "folder" };
  }
  const page = [...PAGES, { href: "/settings", icon: "settings" as IconName, label: "Settings" }].find((x) => x.href === path);
  return { crumb: "Workspace", title: page?.label ?? "DevVault", icon: page?.icon ?? "home" };
}

function SessionChip({ active }: { active: NonNullable<Nav["active"]> }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);
  return (
    <Link
      href={`/projects/${active.projectId}/sessions`}
      title={`Session running on ${active.projectName}`}
      className="flex h-9 items-center gap-2 rounded-full bg-coal pr-3.5 pl-3 text-xs font-medium text-white hover:text-white max-lg:hidden"
    >
      <span className="h-2 w-2 animate-pulse rounded-full bg-lime" />
      <span className="max-w-[120px] truncate">{active.projectName}</span>
      <span className="font-mono text-lime">{duration(now - new Date(active.startedAt).getTime())}</span>
    </Link>
  );
}

function ProfileMenu({ user }: { user: Nav["user"] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn("flex h-10 items-center gap-2.5 rounded-full py-1 pr-2.5 pl-1 transition-colors", open ? "bg-paper" : "hover:bg-paper")}
      >
        <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-coal text-[11px] font-bold text-lime">{initials(user.name)}</span>
        <span className="flex flex-col items-start leading-tight max-sm:hidden">
          <span className="max-w-[140px] truncate text-[13px] font-semibold text-coal">{user.name}</span>
          <span className="text-[11px] text-[#8A8A86]">Member</span>
        </span>
        <Icon name="chevronDown" size={14} className={cn("text-[#8A8A86] transition-transform duration-200 max-sm:hidden", open && "rotate-180")} />
      </button>
      {/* Always mounted so it can animate out (and so the sign-out confirm modal survives); hidden via inert when closed. */}
      <div
        role="menu"
        inert={!open}
        aria-hidden={!open}
        className={cn(
          "absolute top-[calc(100%+8px)] right-0 z-50 w-[248px] origin-top-right overflow-hidden rounded-[14px] border border-line bg-white p-1.5 shadow-[0_18px_40px_-12px_rgba(17,17,17,.25)]",
          "transition-[opacity,transform,visibility] duration-200 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none",
          open ? "visible translate-y-0 scale-100 opacity-100" : "invisible -translate-y-1.5 scale-95 opacity-0"
        )}
      >
        <div className="flex items-center gap-2.5 rounded-[10px] bg-paper px-2.5 py-2.5">
          <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-coal text-xs font-bold text-lime">{initials(user.name)}</span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-[13px] font-semibold text-coal">{user.name}</span>
            <span className="truncate text-xs text-[#6B6B68]">{user.email}</span>
          </span>
        </div>
        <div className="mt-1 flex flex-col">
          <Link href="/settings" role="menuitem" onClick={() => setOpen(false)} className="flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-[13px] text-ink-2 hover:bg-paper hover:text-coal">
            <Icon name="settings" size={15} />
            Account settings
          </Link>
          <Link href="/#pricing" role="menuitem" onClick={() => setOpen(false)} className="flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-[13px] text-ink-2 hover:bg-paper hover:text-coal">
            <Icon name="sparkle" size={15} />
            Upgrade to Pro
          </Link>
          <span className="my-1 h-px bg-line-soft" />
          <SignOutButton iconSize={15} className="flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[13px] text-danger hover:bg-danger-50" />
        </div>
      </div>
    </div>
  );
}

/** Member app frame — same look as the admin shell: floating sidebar + rounded header card. */
export function AppShell({ nav, children }: { nav: Nav; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const page = usePageTitle(nav);

  return (
    <div className="flex min-h-screen gap-2.5 bg-[#F6F6F3] p-2.5 text-sm text-coal">
      <Sidebar nav={nav} open={open} close={close} />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header, page headers and page content share one centred column so their edges line up. */}
        <div className="mx-auto flex w-full max-w-[1240px] min-w-0 flex-1 flex-col gap-3.5 [&_main]:px-0 [&_main]:pt-0">
          <header className="sticky top-2.5 z-30 flex h-[68px] items-center gap-3 rounded-[16px] border border-[#EDEDE8] bg-white/90 px-3 shadow-[0_1px_2px_rgba(17,17,17,.04)] backdrop-blur-md sm:px-4">
            <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-full border border-[#EDEDE8] md:hidden">
              <Icon name="menu" />
            </button>

            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span
                className={cn("flex h-10 w-10 flex-none items-center justify-center rounded-[12px] max-sm:hidden", page.color ? "text-[15px] font-bold text-white" : "bg-lime text-coal")}
                style={page.color ? { background: page.color } : undefined}
              >
                {page.color ? page.crumb.split(" / ")[1]?.[0]?.toUpperCase() : <Icon name={page.icon ?? "home"} size={17} />}
              </span>
              <div className="flex min-w-0 flex-col leading-tight">
                <span className="truncate text-[11px] font-medium tracking-[0.02em] text-[#8A8A86]">{page.crumb}</span>
                <span className="truncate font-display text-[17px] font-bold tracking-[-0.02em] text-coal">{page.title}</span>
              </div>
            </div>

            <QuickSearch nav={nav} />
            {nav.active && <SessionChip active={nav.active} />}
            <Link href="/projects/new" className="btn h-9 rounded-full bg-lime px-3.5 text-coal hover:bg-[#c6ef2a] hover:text-coal max-sm:w-9 max-sm:px-0" aria-label="New project">
              <Icon name="plus" size={15} strokeWidth={2.4} />
              <span className="max-sm:hidden">New project</span>
            </Link>

            <span className="h-7 w-px bg-[#EDEDE8] max-sm:hidden" aria-hidden="true" />

            <Link
              href="/tasks"
              aria-label={`${nav.openTasks} open tasks`}
              title="Open tasks"
              className="relative inline-flex h-9 w-9 flex-none items-center justify-center rounded-full border border-[#EDEDE8] text-[#6B6B68] hover:border-[#D9D9D4] hover:text-coal"
            >
              <Icon name="bell" size={16} />
              {nav.openTasks > 0 && <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-lime ring-2 ring-white" />}
            </Link>
            <ProfileMenu user={nav.user} />
          </header>
          <div className="flex min-w-0 flex-1 flex-col gap-3.5 px-1 pb-2">{children}</div>
        </div>
      </div>
    </div>
  );
}
