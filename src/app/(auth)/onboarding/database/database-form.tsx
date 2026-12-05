"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Check, CircleCheck, Server, Zap } from "lucide-react";
import { BrandLogo, type BrandName } from "@/components/brand-logos";
import { DatabaseConnect, type Provider } from "@/components/database-connect";
import { AuthHeading, FormError, friendlyMessage } from "@/components/auth-ui";
import { api, type ApiError, Spinner } from "@/components/ui";
import { cn } from "@/lib/format";

type Mode = "devvault" | "own";

const MODES: { id: Mode; title: string; body: string; icon: typeof Zap; badge?: string }[] = [
  { id: "devvault", title: "DevVault database", body: "Fully managed and encrypted. Nothing to set up — start right away.", icon: Zap, badge: "Recommended" },
  { id: "own", title: "My own database", body: "Connect your Supabase, MongoDB or PostgreSQL database.", icon: Server },
];

const PROVIDERS: { id: Provider; label: string; logo: BrandName }[] = [
  { id: "supabase", label: "Supabase", logo: "supabase" },
  { id: "mongodb", label: "MongoDB", logo: "mongodb" },
  { id: "postgres", label: "PostgreSQL", logo: "postgresql" },
];

export function DatabaseForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("devvault");
  const [provider, setProvider] = useState<Provider>("supabase");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [urlError, setUrlError] = useState("");
  const [formError, setFormError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setUrlError("");
    if (mode === "own" && !url.trim()) {
      setUrlError("Paste your connection URL, or choose the DevVault database instead.");
      return document.getElementById("dburl")?.focus();
    }
    setBusy(true);
    try {
      // "skip" = keep project data in DevVault's managed database.
      const r = await api<{ next: string }>("/api/onboarding/database/save", { method: "POST", json: mode === "devvault" ? { skip: true } : { provider, url } });
      router.push(r.next);
      router.refresh();
    } catch (err) {
      if ((err as ApiError).field === "url") {
        setUrlError((err as Error).message);
        document.getElementById("dburl")?.focus();
      } else setFormError(friendlyMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-7" noValidate>
      <div className="flex flex-col gap-4">
        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-success-50 px-2.5 py-1 text-xs font-semibold text-success">
          <CircleCheck size={13} strokeWidth={2.4} />
          Email verified
        </span>
        <AuthHeading title="Where should your data live?">Use DevVault&apos;s managed database to get started instantly, or connect one you already run. You can change this later in Settings.</AuthHeading>
      </div>

      <fieldset className="m-0 grid gap-3 border-0 p-0 sm:grid-cols-2">
        <legend className="sr-only">Database</legend>
        {MODES.map((m) => {
          const on = mode === m.id;
          return (
            <label
              key={m.id}
              className={cn(
                "relative flex cursor-pointer flex-col gap-3 rounded-[16px] border-2 p-5 transition",
                on ? "border-[#111] bg-lime-50" : "border-line bg-white hover:border-[#c9cdd3]",
              )}
            >
              <input type="radio" name="mode" value={m.id} checked={on} onChange={() => setMode(m.id)} className="sr-only" />
              <div className="flex items-start justify-between gap-3">
                <span className={cn("flex h-10 w-10 items-center justify-center rounded-[12px] transition", on ? "bg-lime text-[#111]" : "bg-chip text-ink-3")}>
                  <m.icon size={19} />
                </span>
                <span
                  aria-hidden="true"
                  className={cn("flex h-5 w-5 items-center justify-center rounded-full border-2 transition", on ? "border-[#111] bg-[#111] text-lime" : "border-[#c9cdd3]")}
                >
                  {on && <Check size={11} strokeWidth={3.4} />}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-[#111]">
                  {m.title}
                  {m.badge && <span className="rounded-full bg-[#111] px-2 py-0.5 text-[10.5px] font-bold tracking-wide text-lime uppercase">{m.badge}</span>}
                </span>
                <span className="text-[13px] leading-relaxed text-muted">{m.body}</span>
              </div>
            </label>
          );
        })}
      </fieldset>

      {mode === "own" && (
        <div className="flex animate-rise flex-col gap-5 rounded-[16px] border border-line p-5 [animation-duration:.3s]">
          <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
            <legend className="label mb-2.5">Which database do you use?</legend>
            <div className="grid grid-cols-3 gap-2.5 max-[420px]:grid-cols-1">
              {PROVIDERS.map((p) => {
                const on = provider === p.id;
                return (
                  <label
                    key={p.id}
                    className={cn(
                      "flex cursor-pointer items-center gap-2.5 rounded-[12px] border-2 px-3.5 py-3 text-[13.5px] font-semibold transition",
                      on ? "border-[#111] bg-white text-[#111]" : "border-line bg-canvas text-ink-2 hover:border-[#c9cdd3]",
                    )}
                  >
                    <input
                      type="radio"
                      name="provider"
                      value={p.id}
                      checked={on}
                      onChange={() => {
                        setProvider(p.id);
                        setUrlError("");
                      }}
                      className="sr-only"
                    />
                    <BrandLogo name={p.logo} size={20} decorative />
                    {p.label}
                  </label>
                );
              })}
            </div>
          </fieldset>
          <DatabaseConnect
            provider={provider}
            setProvider={setProvider}
            url={url}
            setUrl={(u) => {
              setUrl(u);
              setUrlError("");
            }}
            hideProviderSelect
            urlError={urlError}
          />
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-line-soft pt-6">
        <FormError>{formError}</FormError>
        <button type="submit" disabled={busy} className="btn-lime h-11 rounded-[10px] text-[14.5px]">
          {busy ? <Spinner /> : null}
          {busy ? "Setting up your workspace…" : mode === "devvault" ? "Continue with DevVault database" : "Save and continue"}
          {!busy && <ArrowRight size={16} strokeWidth={2.2} />}
        </button>
      </div>
    </form>
  );
}
