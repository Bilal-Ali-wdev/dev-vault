"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { AuthHeading, FieldError, friendlyMessage } from "@/components/auth-ui";
import { api, CodeInput, Spinner } from "@/components/ui";
import { cn } from "@/lib/format";

export function MfaChallenge({ email }: { email: string }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [recovery, setRecovery] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (recovery && !code.trim()) {
      setError("Enter one of your recovery codes.");
      return document.getElementById("rc")?.focus();
    }
    setBusy(true);
    setError("");
    try {
      const r = await api<{ next: string }>("/api/auth/mfa/challenge", { method: "POST", json: { code } });
      router.push(r.next);
      router.refresh();
    } catch (err) {
      setError(friendlyMessage(err));
      setBusy(false);
    }
  }

  async function signOut() {
    await api("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-[22px]">
      <AuthHeading icon={ShieldCheck} title="Two-factor authentication">
        Signing in as <strong className="font-semibold text-ink">{email}</strong>.{" "}
        {recovery ? "Enter one of your recovery codes." : "Enter the 6-digit code from your authenticator app."}
      </AuthHeading>
      {recovery ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="rc" className="label">
            Recovery code
          </label>
          <input
            id="rc"
            autoFocus
            autoComplete="off"
            placeholder="XXXX-XXXX"
            aria-invalid={!!error || undefined}
            aria-describedby={error ? "rc-error" : undefined}
            className={cn("input h-11 rounded-[10px] font-mono tracking-widest uppercase", error && "border-danger-500 focus:border-danger-500 focus:shadow-[0_0_0_3px_var(--color-danger-50)]")}
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setError("");
            }}
          />
          {error ? <FieldError id="rc-error">{error}</FieldError> : <span className="text-xs text-muted">Each recovery code works once.</span>}
        </div>
      ) : (
        <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
          <legend className="mb-2.5 text-[13px] font-medium">Authentication code</legend>
          <CodeInput
            value={code}
            onChange={(c) => {
              setCode(c);
              setError("");
            }}
            autoFocus
            invalid={!!error}
            describedBy={error ? "code-error" : undefined}
          />
          {error ? <FieldError id="code-error">{error}</FieldError> : <span className="text-xs text-muted">Codes refresh every 30 seconds.</span>}
        </fieldset>
      )}
      <button type="submit" disabled={busy || (!recovery && code.length !== 6)} className="btn-lime h-11 rounded-[10px] text-[14.5px]">
        {busy ? <Spinner /> : null}
        {busy ? "Verifying…" : "Verify and continue"}
        {!busy && <ArrowRight size={16} strokeWidth={2.2} />}
      </button>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-5 text-[13px]">
        <button
          type="button"
          className="font-semibold text-brand hover:text-brand-700"
          onClick={() => {
            setRecovery(!recovery);
            setCode("");
            setError("");
          }}
        >
          {recovery ? "Use authenticator code" : "Use a recovery code"}
        </button>
        <button type="button" onClick={signOut} className="text-muted hover:text-ink">
          Use a different account
        </button>
      </div>
    </form>
  );
}
