"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "./icons";
import { Logo } from "./logo";
import { SignOutButton } from "./sign-out-button";
import { cn } from "@/lib/format";

// Same sections as the user dashboard. Only Overview is live for the admin for now.
const TABS: { icon: IconName; label: string; href?: string }[] = [
  { icon: "home", label: "Overview", href: "/admin" },
  { icon: "folder", label: "Projects" },
  { icon: "checkbox", label: "Tasks" },
  { icon: "clock", label: "Sessions" },
  { icon: "sparkles", label: "AI Assistant" },
  { icon: "padlock", label: "Vault" },
  { icon: "commit", label: "GitHub" },
  { icon: "plug", label: "Services" },
  { icon: "doc", label: "Docs" },
];

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "A";
}

function Tab({ icon, label, href, onClick }: { icon: IconName; label: string; href?: string; onClick?: () => void }) {
  if (!href) {
    return (
      <span aria-disabled="true" title="Coming soon" className="flex h-[34px] cursor-not-allowed items-center gap-[9px] rounded-full px-3 text-[#8A8A86] opacity-55 select-none">
        <Icon name={icon} size={15} />
        <span className="flex-1">{label}</span>
        <Icon name="lock" size={12} />
      </span>
    );
  }
  return (
    <Link href={href} onClick={onClick} aria-current="page" className="flex h-[34px] items-center gap-[9px] rounded-full bg-lime px-3 font-semibold text-coal hover:text-coal">
      <Icon name={icon} size={15} />
      {label}
    </Link>
  );
}

export function AdminShell({ user, children }: { user: { name: string; email: string }; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="flex min-h-screen gap-2.5 bg-[#F6F6F3] p-2.5 text-sm text-coal">
      {open && <div className="fixed inset-0 z-40 bg-[rgba(15,23,42,.35)] md:hidden" onClick={close} />}
      <nav
        aria-label="Admin"
        className={cn(
          "flex w-[220px] flex-none flex-col gap-1 rounded-[16px] bg-white px-3 py-4",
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
        <span className="px-3 pb-1.5 text-[10px] font-semibold tracking-[0.08em] text-[#8A8A86] uppercase">Admin</span>
        <div className="flex flex-col gap-1 overflow-y-auto">
          {TABS.map((t) => (
            <Tab key={t.label} {...t} onClick={close} />
          ))}
        </div>
        <div className="mt-auto flex flex-col gap-1 pt-4">
          <Tab icon="settings" label="Settings" />
          <SignOutButton iconSize={15} className="flex h-[34px] items-center gap-[9px] rounded-full px-3 text-[#6B6B68] hover:bg-paper hover:text-coal" />
        </div>
      </nav>

      <div className="flex min-w-0 flex-1 flex-col gap-3.5">
        <header className="flex h-16 items-center gap-3 rounded-[16px] bg-white px-4">
          <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-paper md:hidden">
            <Icon name="menu" />
          </button>
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-paper px-3.5 py-2 text-[13px] text-[#8A8A86] max-sm:hidden md:max-w-[340px]">
            <Icon name="search" size={14} />
            <span className="truncate">Search users, projects…</span>
          </div>
          <div className="ml-auto flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-paper text-[#6B6B68]" aria-hidden="true">
              <Icon name="bell" size={15} />
            </span>
            <span className="flex items-center gap-2 rounded-full bg-paper py-1 pr-3 pl-1">
              <span className="flex h-[28px] w-[28px] flex-none items-center justify-center rounded-full bg-lime text-[11px] font-bold text-coal ring-2 ring-white">{initials(user.name)}</span>
              <span className="flex flex-col leading-tight">
                <span className="text-[12px] font-semibold">{user.name}</span>
                <span className="text-[9px] tracking-wide text-[#8A8A86]">ADMIN</span>
              </span>
            </span>
          </div>
        </header>
        <main className="flex min-w-0 flex-1 flex-col gap-3.5 px-1 pb-2">{children}</main>
      </div>
    </div>
  );
}
