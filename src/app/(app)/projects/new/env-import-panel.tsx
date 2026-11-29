"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { ServiceLogo } from "@/components/service-logo";
import { ENV_META, SERVICE_CATALOG } from "@/lib/catalog";
import { looksLikeEnv, parseEnv, serviceForVar, type EnvPair } from "@/lib/env-import";
import { cn } from "@/lib/format";

export type EnvRow = { id: number; key: string; value: string };
export type EnvId = (typeof ENV_META)[number]["id"];

const VALID_KEY = /^[A-Za-z_][A-Za-z0-9_]*$/;
let seq = 0;
export const newRow = (key = "", value = ""): EnvRow => ({ id: ++seq, key, value });

/** Rows that will actually be saved (blank rows dropped). */
export const filledRows = (rows: EnvRow[]) => rows.filter((r) => r.key.trim());
export const invalidRow = (rows: EnvRow[]) => filledRows(rows).find((r) => !VALID_KEY.test(r.key.trim()));

/**
 * Vercel-style .env import: drop or pick a .env file, or paste its contents into any
 * key field and it splits into rows. Detected services are reported via `onDetected`.
 */
export function EnvImportPanel({
  rows,
  setRows,
  envs,
  setEnvs,
  onDetected,
}: {
  rows: EnvRow[];
  setRows: (r: EnvRow[]) => void;
  envs: EnvId[];
  setEnvs: (e: EnvId[]) => void;
  onDetected: (ids: string[]) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [note, setNote] = useState("");
  const filled = filledRows(rows);

  function merge(pairs: EnvPair[], replaceId?: number) {
    if (!pairs.length) {
      setNote("No KEY=value lines found in that text.");
      return;
    }
    const incoming = new Map(pairs.map((p) => [p.key, p.value]));
    // Existing keys are overwritten in place; the row being pasted into (and blank rows) are dropped.
    const kept = rows
      .filter((r) => r.id !== replaceId && r.key.trim())
      .map((r) => (incoming.has(r.key) ? { ...r, value: incoming.get(r.key)! } : r));
    const have = new Set(kept.map((r) => r.key));
    const added = pairs.filter((p) => !have.has(p.key)).map((p) => newRow(p.key, p.value));
    setRows([...kept, ...added]);

    const ids = [...new Set(pairs.map(serviceForVar).filter((x): x is string => !!x))];
    onDetected(ids);
    const names = ids.map((id) => SERVICE_CATALOG.find((s) => s.id === id)?.name).filter(Boolean);
    setNote(`Imported ${pairs.length} ${pairs.length === 1 ? "variable" : "variables"}${names.length ? ` · detected ${names.join(", ")}` : ""}.`);
  }

  async function readFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 512 * 1024) return setNote("That file is over 512 KB — is it really a .env file?");
    merge(parseEnv(await file.text()));
  }

  const update = (id: number, k: "key" | "value", v: string) => setRows(rows.map((r) => (r.id === id ? { ...r, [k]: v } : r)));
  const remove = (id: number) => setRows(rows.filter((r) => r.id !== id));
  const toggleEnv = (id: EnvId) => {
    const next = envs.includes(id) ? envs.filter((e) => e !== id) : [...envs, id];
    if (next.length) setEnvs(ENV_META.map((m) => m.id).filter((e) => next.includes(e)));
  };

  return (
    <section
      className={cn("card flex flex-col gap-4 p-6 transition-colors", drag && "border-brand-500 bg-brand-25")}
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDrag(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        readFile(e.dataTransfer.files[0]);
      }}
    >
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[240px] flex-1">
          <h2 className="m-0 text-[17px] font-bold">Environment variables</h2>
          <p className="m-0 mt-1 leading-normal text-muted">Import a .env file or paste its contents into a key field. We&apos;ll detect the services it uses and save the values encrypted in the Vault.</p>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".env,.txt,text/plain,application/octet-stream"
          className="hidden"
          onChange={(e) => {
            readFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <button type="button" onClick={() => fileRef.current?.click()} className="btn-secondary h-9 gap-1.5 px-3 font-semibold text-ink">
          <Icon name="upload" size={14} />
          Import .env
        </button>
      </div>

      {rows.length === 0 ? (
        <div className={cn("flex flex-col items-center justify-center gap-1 rounded-[10px] border-[1.5px] border-dashed px-4 py-6 text-center", drag ? "border-brand-500" : "border-[#CBD2DA]")}>
          <Icon name="upload" size={18} className="text-muted" />
          <button type="button" onClick={() => fileRef.current?.click()} className="p-0 text-[13px] font-semibold text-ink hover:text-brand">
            Drop a .env file here, or browse
          </button>
          <span className="text-xs text-muted">
            or{" "}
            <button type="button" onClick={() => setRows([newRow()])} className="p-0 font-semibold text-brand underline-offset-2 hover:underline">
              add variables manually
            </button>{" "}
            — pasting KEY=value lines splits them automatically
          </span>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-ink-2">Save to</span>
            {ENV_META.map((m) => {
              const on = envs.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleEnv(m.id)}
                  className={cn("flex h-[30px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold", on ? "border-ink bg-ink text-white" : "border-line bg-white text-ink-3")}
                >
                  <span className="h-2 w-2 rounded-full" style={{ background: m.dot }} />
                  {m.name}
                </button>
              );
            })}
            <span className="flex-1" />
            <button type="button" onClick={() => setReveal(!reveal)} className="btn-ghost h-[30px] gap-1.5 px-2 text-xs">
              <Icon name={reveal ? "eyeOff" : "eye"} size={13} />
              {reveal ? "Hide values" : "Show values"}
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_32px] gap-2 text-xs font-medium text-muted max-sm:hidden">
              <span>Key</span>
              <span>Value</span>
            </div>
            {rows.map((r) => {
              const key = r.key.trim();
              const bad = !!key && !VALID_KEY.test(key);
              const svc = key ? serviceForVar({ key, value: r.value }) : null;
              return (
                <div key={r.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_32px] items-start gap-2 max-sm:grid-cols-[minmax(0,1fr)_32px]">
                  <div className="relative">
                    <input
                      aria-label="Key"
                      aria-invalid={bad}
                      className={cn("input-sm w-full font-mono text-xs", svc && "pl-8", bad && "border-danger")}
                      placeholder="e.g. CLIENT_KEY"
                      value={r.key}
                      onChange={(e) => update(r.id, "key", e.target.value)}
                      onPaste={(e) => {
                        const text = e.clipboardData.getData("text");
                        if (looksLikeEnv(text)) {
                          e.preventDefault();
                          merge(parseEnv(text), r.id);
                        }
                      }}
                    />
                    {svc && <ServiceLogo catalogId={svc} size={20} className="pointer-events-none absolute top-1/2 left-1.5 -translate-y-1/2 rounded-[5px] border-0" />}
                  </div>
                  <textarea
                    aria-label={`Value for ${key || "new variable"}`}
                    rows={1}
                    spellCheck={false}
                    autoComplete="off"
                    className={cn("input-sm min-h-[34px] w-full resize-y py-[7px] font-mono text-xs leading-[18px] max-sm:col-span-1 max-sm:col-start-1", !reveal && "[-webkit-text-security:disc]")}
                    placeholder="value"
                    value={r.value}
                    onChange={(e) => update(r.id, "value", e.target.value)}
                  />
                  <button type="button" onClick={() => remove(r.id)} aria-label={`Remove ${key || "row"}`} className="flex h-[34px] w-8 items-center justify-center rounded-lg text-muted hover:bg-[#F3F4F6] hover:text-danger max-sm:row-start-1 max-sm:col-start-2">
                    <Icon name="trash" size={14} />
                  </button>
                  {bad && <span className="col-span-full -mt-1 text-[11px] text-danger">Use letters, numbers and underscores, starting with a letter or _.</span>}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setRows([...rows, newRow()])} className="btn-secondary h-8 gap-1.5 px-3 text-xs font-semibold text-ink">
              <Icon name="plus" size={13} />
              Add another
            </button>
            {filled.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setRows([]);
                  setNote("");
                }}
                className="btn-ghost h-8 px-2 text-xs"
              >
                Clear all
              </button>
            )}
            <span className="flex-1" />
            <span className="text-xs text-muted">
              {filled.length} {filled.length === 1 ? "variable" : "variables"} · encrypted on save
            </span>
          </div>
        </>
      )}

      {note && (
        <p role="status" className="m-0 flex items-start gap-1.5 text-xs text-ink-2">
          <Icon name="check" size={13} strokeWidth={2.6} className="mt-px text-success-500" />
          {note}
        </p>
      )}
    </section>
  );
}
