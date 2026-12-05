"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/format";

const TABS = [
  ["Overview", ""],
  ["Tasks", "/tasks"],
  ["Sessions", "/sessions"],
  ["AI Assistant", "/assistant"],
  ["GitHub", "/github"],
  ["Services", "/services"],
  ["Vault", "/vault"],
  ["Docs", "/docs"],
  ["Settings", "/settings"],
] as const;

export function ProjectTabs({ id }: { id: string }) {
  const path = usePathname();
  const base = `/projects/${id}`;
  return (
    <nav aria-label="Project sections" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-3">
      {TABS.map(([label, sub]) => {
        const href = base + sub;
        const on = sub ? path.startsWith(href) : path === base;
        return (
          <Link
            key={label}
            href={href}
            aria-current={on ? "page" : undefined}
            className={cn("inline-flex h-[34px] items-center rounded-full px-3.5 text-[13px] whitespace-nowrap", on ? "bg-lime font-semibold text-coal hover:text-coal" : "font-medium text-[#6B6B68] hover:bg-paper hover:text-coal")}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
