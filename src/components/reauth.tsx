"use client";

import { useCallback, useRef, useState } from "react";
import { Icon } from "./icons";
import { api, CodeInput, Modal, Spinner } from "./ui";
import { cn } from "@/lib/format";

type Mode = "mfa" | "password";
const MODE_FOR: Record<string, Mode> = { mfa_required: "mfa", password_required: "password" };

/**
 * Wraps sensitive calls: if the API answers `mfa_required` (account has an authenticator) or
 * `password_required` (no MFA), asks for a code or the password, refreshes the session's
 * re-auth timestamp, then retries once.
 */
export function useReauth() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("password");
  const [value, setValue] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef<{ resolve: () => void; reject: (e: Error) => void } | null>(null);

  const run = useCallback(async <T,>(fn: () => Promise<T>): Promise<T> => {
    try {
      return await fn();
    } catch (e) {
      const m = MODE_FOR[(e as { code?: string }).code ?? ""];
      if (!m) throw e;
      await new Promise<void>((resolve, reject) => {
        pending.current = { resolve, reject };
        setMode(m);
        setValue("");
        setShow(false);
        setError("");
        setOpen(true);
      });
      return fn();
    }
  }, []);

  const ready = mode === "mfa" ? value.replace(/\D/g, "").length === 6 : value.length > 0;

  async function confirm(e?: React.FormEvent) {
    e?.preventDefault();
    if (!ready) return;
    setBusy(true);
    setError("");
    try {
      if (mode === "mfa") await api("/api/auth/mfa/challenge", { method: "POST", json: { code: value } });
      else await api("/api/auth/reauth", { method: "POST", json: { password: value } });
      setOpen(false);
      pending.current?.resolve();
      pending.current = null;
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  function cancel() {
    setOpen(false);
    pending.current?.reject(new Error("cancelled"));
    pending.current = null;
  }

  const dialog = (
    <Modal
      open={open}
      onClose={cancel}
      title={mode === "mfa" ? "Confirm with your authenticator" : "Confirm it's you"}
      width={440}
      footer={
        <>
          <button type="button" onClick={cancel} className="btn-secondary h-10 px-4 font-semibold text-ink">
            Cancel
          </button>
          <button type="submit" form="reauth-form" disabled={busy || !ready} className="btn-primary h-10 px-[18px]">
            {busy && <Spinner />}Confirm
          </button>
        </>
      }
    >
      <form id="reauth-form" onSubmit={confirm} className="flex flex-col gap-3">
        <p className="m-0 text-[13px] leading-normal text-muted">
          Revealing, copying and exporting secrets needs a fresh {mode === "mfa" ? "authenticator code" : "password check"}. It stays valid for 15 minutes.
        </p>
        {mode === "mfa" ? (
          <CodeInput
            value={value}
            onChange={(v) => {
              setValue(v);
              setError("");
            }}
            autoFocus
            invalid={!!error}
            describedBy={error ? "reauth-error" : undefined}
          />
        ) : (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="reauth-pw" className="label">
              Password
            </label>
            <div
              className={cn(
                "flex h-11 items-center rounded-[9px] border pr-1 pl-3",
                error ? "border-danger-500" : "border-field focus-within:border-brand-500 focus-within:shadow-[0_0_0_3px_var(--color-brand-50)]",
              )}
            >
              <input
                id="reauth-pw"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                autoFocus
                aria-invalid={!!error || undefined}
                aria-describedby={error ? "reauth-error" : undefined}
                className="min-w-0 flex-1 border-0 bg-transparent text-sm text-ink outline-none"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  setError("");
                }}
              />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="inline-flex h-9 w-9 items-center justify-center rounded-[7px] text-muted">
                <Icon name={show ? "eyeOff" : "eye"} />
              </button>
            </div>
          </div>
        )}
        {error && (
          <p id="reauth-error" role="alert" className="m-0 flex items-start gap-1.5 text-[12.5px] font-medium text-danger">
            <Icon name="alert" size={14} className="mt-px flex-none" />
            {error}
          </p>
        )}
      </form>
    </Modal>
  );

  return { run, dialog };
}
