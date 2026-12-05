"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { DatePicker } from "@/components/date-picker";
import { Select } from "@/components/select";
import { ServiceLogo } from "@/components/service-logo";
import { api, ErrorNote, Field, Spinner } from "@/components/ui";
import { PROJECT_TYPES, SERVICE_CATALOG, SERVICE_CATEGORIES, SIGN_IN_OPTIONS, STACK_GROUPS } from "@/lib/catalog";
import { cn } from "@/lib/format";
import { EnvImportPanel, filledRows, invalidRow, type EnvId, type EnvRow } from "./env-import-panel";

const STEPS = [
  ["Basics", "Name and links"],
  ["Tech stack", "Frameworks and DB"],
  ["Services", "Third-party accounts"],
  ["Review", "Create project"],
];
/** One width for header, stepper and content so everything lines up (matches the dashboard). */
const SHELL = "mx-auto w-full max-w-[1240px] px-6 max-sm:px-4";
const AV = ["#111111", "#F6921E", "#3B6FD8", "#7A5AF8"];
type Acct = { email: string; signIn: string; plan: string; region: string; url: string; notes: string };

export function Wizard({ defaultEmail }: { defaultEmail: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [basics, setBasics] = useState({ name: "", type: PROJECT_TYPES[0], description: "", status: "Planning", startDate: "", repoUrl: "", liveUrl: "" });
  const [stack, setStack] = useState<Record<string, boolean>>({});
  const [customTech, setCustomTech] = useState("");
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Record<string, boolean>>({});
  const [f, setF] = useState<Record<string, Acct>>({});
  const [openId, setOpenId] = useState("");
  const [envRows, setEnvRows] = useState<EnvRow[]>([]);
  const [envTargets, setEnvTargets] = useState<EnvId[]>(["development"]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const selected = SERVICE_CATALOG.filter((s) => sel[s.id]);
  const acct = (id: string): Acct => f[id] ?? { email: defaultEmail, signIn: "Google account", plan: "", region: "", url: "", notes: "" };
  const setAcct = (id: string, k: keyof Acct, v: string) => setF({ ...f, [id]: { ...acct(id), [k]: v } });
  const accounts = useMemo(() => {
    const m = new Map<string, string[]>();
    selected.forEach((s) => {
      const e = acct(s.id).email;
      if (e) m.set(e, [...(m.get(e) ?? []), s.name]);
    });
    return [...m.entries()];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, f]);
  const imported = filledRows(envRows);
  const importedKeys = new Set(imported.map((r) => r.key.trim().toUpperCase()));
  const stackList = Object.keys(stack).filter((k) => stack[k]);
  const catalog = SERVICE_CATALOG.filter((s) => (cat === "All" || s.cat === cat) && (!q || s.name.toLowerCase().includes(q.toLowerCase())));

  function next() {
    setError("");
    if (step === 0) {
      if (!basics.name.trim()) return setError("Give the project a name.");
      for (const [k, v] of [["Repository URL", basics.repoUrl], ["Live URL", basics.liveUrl]]) {
        if (v && !/^https?:\/\/\S+$/.test(v.trim())) return setError(`${k} must start with https://`);
      }
    }
    if (step === 2) {
      const bad = invalidRow(envRows);
      if (bad) return setError(`"${bad.key.trim()}" isn't a valid variable name — use letters, numbers and underscores.`);
    }
    go(step + 1);
  }

  function go(n: number) {
    setError("");
    setStep(Math.max(0, Math.min(3, n)));
    window.scrollTo({ top: 0 });
  }

  async function create() {
    setBusy(true);
    setError("");
    try {
      const r = await api<{ id: string }>("/api/projects", {
        method: "POST",
        json: {
          ...basics,
          repoUrl: basics.repoUrl.trim(),
          liveUrl: basics.liveUrl.trim(),
          startDate: basics.startDate || null,
          stack: stackList,
          services: selected.map((s) => {
            const a = acct(s.id);
            return { catalogId: s.id, accountEmail: a.email, signInWith: a.signIn, plan: a.plan, region: a.region, dashboardUrl: a.url, notes: a.notes };
          }),
          createVaultKeys: true,
          envVars: imported.map((r) => ({ key: r.key.trim(), value: r.value })),
          envEnvironments: envTargets,
        },
      });
      router.push(`/projects/${r.id}/services`);
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <>
      <div className="rounded-[16px] bg-white">
        <header className={cn(SHELL, "flex min-h-14 flex-wrap items-center gap-3 py-2.5")}>
          <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center gap-2 text-sm">
            <Link href="/dashboard" className="text-muted hover:text-ink">
              Projects
            </Link>
            <span className="text-faint">/</span>
            <span className="truncate font-semibold">{basics.name.trim() || "New project"}</span>
          </nav>
          <span className="text-xs font-medium text-muted max-sm:hidden">
            Step {step + 1} of {STEPS.length}
          </span>
          <Link href="/dashboard" className="btn-secondary">
            Cancel
          </Link>
        </header>

        <nav aria-label="Progress" className={cn(SHELL, "pt-1 pb-4")}>
          <ol className="m-0 grid list-none grid-cols-4 gap-3 p-0 max-sm:gap-1.5">
            {STEPS.map(([t, d], i) => {
              const done = i < step;
              const cur = i === step;
              return (
                <li key={t} className="min-w-0">
                  <button
                    type="button"
                    disabled={i > step}
                    onClick={() => i < step && go(i)}
                    aria-current={cur ? "step" : undefined}
                    className="group flex w-full flex-col gap-2 p-0 text-left disabled:cursor-default"
                  >
                    <span className="h-1 w-full overflow-hidden rounded-full bg-line">
                      <span className={cn("block h-full rounded-full bg-coal transition-[width] duration-300", done ? "w-full" : cur ? "w-1/2" : "w-0")} />
                    </span>
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          "flex h-5 w-5 flex-none items-center justify-center rounded-full text-[11px] font-bold",
                          done ? "bg-coal text-lime" : cur ? "bg-lime text-coal ring-1 ring-coal" : "border-[1.5px] border-[#CBD2DA] text-faint"
                        )}
                      >
                        {done ? <Icon name="check" size={11} strokeWidth={3.2} /> : i + 1}
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className={cn("truncate text-[13px] font-semibold", cur ? "text-ink" : done ? "text-ink-2 group-hover:text-ink" : "text-muted")}>{t}</span>
                        <span className="truncate text-xs text-muted max-md:hidden">{d}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      <main className={cn(SHELL, "grid items-start gap-6 pt-6 pb-10 lg:grid-cols-[minmax(0,1fr)_320px]")}>
        <div className="flex min-w-0 flex-col gap-[18px]">
          {step === 0 && (
            <section className="card flex flex-col gap-[18px] p-6">
              <div>
                <h1 className="m-0 text-xl font-bold">Project basics</h1>
                <p className="m-0 mt-1 text-muted">Name it and tell DevVault what it is.</p>
              </div>
              {/* Row 1: name · type · start date — Row 2: status · repo · live URL — then description */}
              <div className="grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
                <Field label="Project name" htmlFor="pname">
                  <input id="pname" autoFocus className="input h-10 rounded-lg" placeholder="Storefront API" value={basics.name} onChange={(e) => setBasics({ ...basics, name: e.target.value })} />
                </Field>
                <Field label="Project type" htmlFor="ptype">
                  <Select id="ptype" size="compact" value={basics.type} onChange={(v) => setBasics({ ...basics, type: v })} options={PROJECT_TYPES} />
                </Field>
                <Field label="Start date" htmlFor="pstart">
                  <DatePicker id="pstart" size="compact" value={basics.startDate} onChange={(v) => setBasics({ ...basics, startDate: v })} />
                </Field>
                <Field label="Status" htmlFor="pstatus">
                  <Select id="pstatus" size="compact" value={basics.status} onChange={(v) => setBasics({ ...basics, status: v })} options={["Planning", "Active", "On Hold", "Paused"]} />
                </Field>
                <Field label="Repository URL" htmlFor="prepo">
                  <input id="prepo" className="input h-10 rounded-lg" placeholder="https://github.com/acme/storefront-api" value={basics.repoUrl} onChange={(e) => setBasics({ ...basics, repoUrl: e.target.value })} />
                </Field>
                <Field label="Live URL" htmlFor="plive">
                  <input id="plive" className="input h-10 rounded-lg" placeholder="https://shop.acme.io" value={basics.liveUrl} onChange={(e) => setBasics({ ...basics, liveUrl: e.target.value })} />
                </Field>
                <Field label="Description" htmlFor="pdesc" className="col-span-full">
                  <textarea id="pdesc" rows={3} className="input-area" placeholder="Headless commerce backend for the Acme storefront" value={basics.description} onChange={(e) => setBasics({ ...basics, description: e.target.value })} />
                </Field>
              </div>
            </section>
          )}

          {step === 1 && (
            <section className="card overflow-hidden">
              <div className="flex flex-wrap items-start gap-3 border-b border-line-soft p-6 pb-5">
                <div className="min-w-[240px] flex-1">
                  <h1 className="m-0 text-xl font-bold">Tech stack</h1>
                  <p className="m-0 mt-1 text-muted">Pick what this project is built with. The AI assistant uses this as context.</p>
                </div>
                {stackList.length > 0 && (
                  <button type="button" onClick={() => setStack({})} className="btn-ghost h-8 px-2.5 text-xs">
                    Clear ({stackList.length})
                  </button>
                )}
              </div>
              {[...STACK_GROUPS, { label: "Other", items: stackList.filter((n) => !STACK_GROUPS.some((g) => (g.items as readonly string[]).includes(n))) }].map((g) => {
                const count = g.items.filter((n) => stack[n]).length;
                if (g.label === "Other" && !g.items.length) return null;
                return (
                  <div key={g.label} className="grid gap-3 border-b border-line-soft px-6 py-5 last:border-0 md:grid-cols-[160px_minmax(0,1fr)]">
                    <div className="flex items-center gap-2 md:flex-col md:items-start md:gap-0.5">
                      <span className="text-[13px] font-semibold">{g.label}</span>
                      <span className="text-xs text-muted">{count ? `${count} selected` : "None selected"}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {g.items.map((n) => {
                        const on = !!stack[n];
                        return (
                          <button
                            key={n}
                            type="button"
                            aria-pressed={on}
                            onClick={() => setStack({ ...stack, [n]: !on })}
                            className={cn(
                              "inline-flex h-[34px] items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition-colors",
                              on ? "border-brand-500 bg-brand-25 text-brand shadow-[0_0_0_1px_var(--color-brand-500)]" : "border-line bg-white text-ink-2 hover:border-field hover:bg-canvas"
                            )}
                          >
                            {on && <Icon name="check" size={13} strokeWidth={2.8} />}
                            {n}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              <form
                className="flex flex-wrap items-center gap-2 bg-canvas px-6 py-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  const v = customTech.trim().slice(0, 40);
                  if (v) setStack({ ...stack, [v]: true });
                  setCustomTech("");
                }}
              >
                <label htmlFor="custom-tech" className="text-[13px] font-medium text-ink-2">
                  Something else?
                </label>
                <input id="custom-tech" className="input-sm h-[34px] w-auto min-w-[200px] flex-1 sm:max-w-[280px]" placeholder="e.g. tRPC, Tailwind, Bun" value={customTech} onChange={(e) => setCustomTech(e.target.value)} />
                <button type="submit" className="btn-secondary h-[34px]" disabled={!customTech.trim()}>
                  <Icon name="plus" size={13} />
                  Add
                </button>
              </form>
            </section>
          )}

          {step === 2 && (
            <>
              <EnvImportPanel
                rows={envRows}
                setRows={setEnvRows}
                envs={envTargets}
                setEnvs={setEnvTargets}
                onDetected={(ids) => {
                  if (!ids.length) return;
                  setSel((prev) => ({ ...prev, ...Object.fromEntries(ids.map((id) => [id, true])) }));
                  setCat("All");
                }}
              />
              <section className="card flex flex-col gap-[18px] p-6">
                <div className="flex flex-wrap items-start gap-3">
                  <div className="min-w-[240px] flex-1">
                    <h1 className="m-0 text-xl font-bold">Third-party services</h1>
                    <p className="m-0 mt-1 leading-normal text-muted">Which services does this project use, and which account owns each one? You can add more later.</p>
                  </div>
                  <label className="flex h-9 items-center gap-1.5 rounded-lg border border-line px-2.5 text-muted">
                    <Icon name="search" size={14} />
                    <span className="sr-only-x">Search services</span>
                    <input placeholder="Search services" value={q} onChange={(e) => setQ(e.target.value)} className="w-[150px] border-0 bg-transparent text-[13px] text-ink outline-none" />
                  </label>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SERVICE_CATEGORIES.map((c) => (
                    <button key={c} type="button" onClick={() => setCat(c)} className={cn("h-[30px] rounded-full border px-3 text-xs font-semibold", cat === c ? "border-ink bg-ink text-white" : "border-line bg-white text-ink-3")}>
                      {c}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-2.5">
                  {catalog.map((s) => {
                    const on = !!sel[s.id];
                    return (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          setSel({ ...sel, [s.id]: !on });
                          if (!on) setOpenId(s.id);
                        }}
                        className={cn("flex items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-left", on ? "border-[1.5px] border-brand-500 bg-brand-25" : "border border-line bg-white")}
                      >
                        <ServiceLogo catalogId={s.id} name={s.name} />
                        <span className="flex min-w-0 flex-1 flex-col items-start gap-px">
                          <span className="max-w-full truncate text-[13px] font-semibold text-ink">{s.name}</span>
                          <span className="text-[11px] text-muted">{s.cat}</span>
                        </span>
                        <span className={cn("flex h-[18px] w-[18px] flex-none items-center justify-center rounded-full", on ? "bg-coal text-lime" : "border-[1.5px] border-[#CBD2DA] text-transparent")}>
                          <Icon name="check" size={11} strokeWidth={3.4} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {selected.length > 0 && (
                <section className="card overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft px-5 py-4">
                    <h2 className="m-0 text-[15px] font-semibold">Account details · {selected.length} selected</h2>
                    <span className="text-xs text-muted">Passwords and keys go in the Vault, not here</span>
                  </div>
                  {selected.map((s) => {
                    const a = acct(s.id);
                    const isOpen = openId === s.id;
                    return (
                      <div key={s.id} className="border-b border-line-soft last:border-0">
                        <button type="button" onClick={() => setOpenId(isOpen ? "" : s.id)} aria-expanded={isOpen} className="flex w-full items-center gap-3 px-5 py-3.5 text-left">
                          <ServiceLogo catalogId={s.id} name={s.name} />
                          <span className="flex min-w-0 flex-1 flex-col">
                            <span className="font-semibold text-ink">{s.name}</span>
                            <span className="truncate text-xs text-muted">{a.email ? `${a.email} · ${a.signIn}${a.plan ? " · " + a.plan : ""}` : "Account not set yet"}</span>
                          </span>
                          <span className={cn("rounded-md px-2 py-[3px] text-[11px] font-semibold", a.email ? "bg-success-50 text-success" : "bg-warn-50 text-warn")}>{a.email ? "Complete" : "Needs account"}</span>
                          <Icon name={isOpen ? "chevronUp" : "chevronDown"} className="text-muted" />
                        </button>
                        {isOpen && (
                          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5 px-5 pb-5 pl-16 max-sm:pl-5">
                            <Field label="Account email used" htmlFor={`${s.id}-e`}>
                              <input id={`${s.id}-e`} type="email" className="input-sm" placeholder="you@gmail.com" value={a.email} onChange={(e) => setAcct(s.id, "email", e.target.value)} />
                            </Field>
                            <Field label="Signs in with" htmlFor={`${s.id}-s`}>
                              <Select id={`${s.id}-s`} size="sm" value={a.signIn} onChange={(v) => setAcct(s.id, "signIn", v)} options={SIGN_IN_OPTIONS} />
                            </Field>
                            <Field label="Plan" htmlFor={`${s.id}-p`}>
                              <input id={`${s.id}-p`} className="input-sm" placeholder="Free" value={a.plan} onChange={(e) => setAcct(s.id, "plan", e.target.value)} />
                            </Field>
                            <Field label="Region / resource name" htmlFor={`${s.id}-r`}>
                              <input id={`${s.id}-r`} className="input-sm" placeholder="us-east-1 · storefront-cache" value={a.region} onChange={(e) => setAcct(s.id, "region", e.target.value)} />
                            </Field>
                            <Field label="Dashboard URL" htmlFor={`${s.id}-u`} className="col-span-full">
                              <input id={`${s.id}-u`} className="input-sm font-mono text-xs" placeholder={s.url} value={a.url} onChange={(e) => setAcct(s.id, "url", e.target.value)} />
                            </Field>
                            <div className="col-span-full flex flex-col gap-2">
                              <span className="text-xs font-medium text-ink-2">Environment variables for this service</span>
                              <div className="flex flex-wrap items-center gap-1.5">
                                {s.env.map((e) => (
                                  <span key={e} className={cn("inline-flex items-center gap-1.5 rounded-md border px-2 py-[3px] font-mono text-xs", importedKeys.has(e) ? "border-brand-500/40 bg-brand-25" : "border-line bg-[#F3F4F6]")}>
                                    <Icon name={importedKeys.has(e) ? "check" : "padlock"} size={11} strokeWidth={2.4} className="text-brand" />
                                    {e}
                                  </span>
                                ))}
                                <span className="text-xs text-muted">
                                  {s.env.every((e) => importedKeys.has(e)) ? "Values imported from your .env." : s.env.some((e) => importedKeys.has(e)) ? "Imported keys get their values; the rest are created empty." : "Created empty in the Vault — add values there."}
                                </span>
                              </div>
                            </div>
                            <Field label="Notes" htmlFor={`${s.id}-n`} className="col-span-full">
                              <input id={`${s.id}-n`} className="input-sm" placeholder="What it's used for, limits, gotchas…" value={a.notes} onChange={(e) => setAcct(s.id, "notes", e.target.value)} />
                            </Field>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </section>
              )}
            </>
          )}

          {step === 3 && (
            <section className="card flex flex-col gap-[18px] p-6">
              <div>
                <h1 className="m-0 text-xl font-bold">Review and create</h1>
                <p className="m-0 mt-1 text-muted">Everything here can be edited later from the project.</p>
              </div>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
                <div className="rounded-[10px] bg-canvas p-3.5">
                  <div className="text-xs text-muted">Project</div>
                  <div className="mt-1 font-semibold">{basics.name}</div>
                  <div className="mt-0.5 text-xs text-muted">
                    {basics.type} · {basics.status}
                  </div>
                </div>
                <div className="rounded-[10px] bg-canvas p-3.5">
                  <div className="text-xs text-muted">Stack</div>
                  <div className="mt-1 font-semibold">{stackList.join(" · ") || "—"}</div>
                </div>
                <div className="rounded-[10px] bg-canvas p-3.5">
                  <div className="text-xs text-muted">Environment variables</div>
                  <div className="mt-1 font-semibold">{imported.length ? `${imported.length} imported` : "—"}</div>
                  {imported.length > 0 && <div className="mt-0.5 text-xs text-muted">Encrypted into {envTargets.join(", ")}</div>}
                </div>
                <div className="rounded-[10px] bg-canvas p-3.5">
                  <div className="text-xs text-muted">Services</div>
                  <div className="mt-1 font-semibold">
                    {selected.length} services · {accounts.length} accounts
                  </div>
                </div>
              </div>
              {selected.length > 0 && (
                <div className="overflow-x-auto rounded-[10px] border border-line">
                  <table className="w-full min-w-[560px] border-collapse text-[13px]">
                    <thead>
                      <tr className="bg-[#FBFBFC] text-left text-xs text-muted">
                        <th className="px-3.5 py-2.5 font-medium">Service</th>
                        <th className="px-3.5 py-2.5 font-medium">Account</th>
                        <th className="px-3.5 py-2.5 font-medium">Sign-in</th>
                        <th className="px-3.5 py-2.5 font-medium">Plan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selected.map((s) => (
                        <tr key={s.id}>
                          <td className="border-t border-line-row px-3.5 py-2.5 font-semibold">
                            <span className="flex items-center gap-2">
                              <ServiceLogo catalogId={s.id} name={s.name} size={22} className="rounded-md" />
                              {s.name}
                            </span>
                          </td>
                          <td className="border-t border-line-row px-3.5 py-2.5">{acct(s.id).email || "—"}</td>
                          <td className="border-t border-line-row px-3.5 py-2.5 text-muted">{acct(s.id).signIn}</td>
                          <td className="border-t border-line-row px-3.5 py-2.5 text-muted">{acct(s.id).plan || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          <ErrorNote>{error}</ErrorNote>
          <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-2.5 rounded-xl border border-line bg-white/95 px-4 py-3 shadow-[0_-4px_16px_rgba(17,17,17,0.06)] backdrop-blur">
            {step > 0 ? (
              <button type="button" onClick={() => go(step - 1)} disabled={busy} className="btn-secondary h-10 px-4">
                Back
              </button>
            ) : (
              <span className="text-xs text-muted max-sm:hidden">You can change any of this later.</span>
            )}
            <span className="flex-1" />
            {step === 2 && (
              <button type="button" onClick={next} className="btn-ghost h-10">
                Skip for now
              </button>
            )}
            {step < 3 ? (
              <button type="button" onClick={next} className="btn-primary h-10 px-[18px]">
                Continue to {STEPS[step + 1][0].toLowerCase()}
                <Icon name="arrowRight" size={15} />
              </button>
            ) : (
              <button type="button" onClick={create} disabled={busy} className="btn-primary h-10 px-[18px]">
                {busy ? <Spinner /> : <Icon name="check" size={15} strokeWidth={2.6} />}
                {busy ? "Creating…" : "Create project"}
              </button>
            )}
          </div>
        </div>

        <aside className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-6">
          <section className="card flex flex-col gap-3 p-[18px]">
            <h2 className="m-0 text-[15px] font-semibold">Summary</h2>
            <dl className="m-0 flex flex-col gap-2.5 text-[13px]">
              {(
                [
                  ["Name", basics.name.trim() || "—"],
                  ["Type", basics.type],
                  ["Status", basics.status],
                  ["Stack", stackList.length ? stackList.join(", ") : "—"],
                  ["Services", selected.length ? String(selected.length) : "—"],
                  ["Env variables", imported.length ? String(imported.length) : "—"],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="flex items-start justify-between gap-3">
                  <dt className="flex-none text-muted">{k}</dt>
                  <dd className="m-0 min-w-0 text-right font-medium break-words text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            {selected.length > 0 && (
              <div className="flex flex-wrap gap-1.5 border-t border-line-soft pt-3">
                {selected.map((s) => (
                  <span key={s.id} title={s.name}>
                    <ServiceLogo catalogId={s.id} name={s.name} size={26} className="rounded-md" />
                  </span>
                ))}
              </div>
            )}
          </section>
          <section className="card flex flex-col gap-3.5 p-[18px]">
            <div>
              <h2 className="m-0 text-[15px] font-semibold">Accounts in this project</h2>
              <p className="m-0 mt-1 text-xs leading-normal text-muted">Which login owns which service — so you never wonder which Gmail you used.</p>
            </div>
            {accounts.length === 0 && <span className="text-[13px] text-muted">Pick services in step 3 to see them here.</span>}
            {accounts.map(([email, names], i) => (
              <div key={email} className="flex flex-col gap-2 rounded-[10px] border border-line-soft p-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-[30px] w-[30px] flex-none items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: AV[i % AV.length] }}>
                    {email[0].toUpperCase()}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-[13px] font-semibold">{email}</span>
                    <span className="text-xs text-muted">
                      {names.length} {names.length === 1 ? "service" : "services"}
                    </span>
                  </span>
                </div>
                <div className="flex flex-wrap gap-[5px]">
                  {names.map((n) => (
                    <span key={n} className="rounded-[5px] bg-chip px-[7px] py-0.5 text-[11px] font-medium text-ink-2">
                      {n}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </section>
          <div className="flex items-start gap-2.5 rounded-xl bg-brand-50 p-3.5 text-xs leading-normal text-ink-2">
            <Icon name="shield" className="mt-px text-brand" />
            Account emails and service notes are private to your workspace. Secret values live only in the encrypted Vault and are never sent to AI.
          </div>
        </aside>
      </main>
    </>
  );
}
