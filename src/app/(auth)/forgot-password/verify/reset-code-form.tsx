"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, MailCheck } from "lucide-react";
import { AuthHeading, FieldError, friendlyMessage } from "@/components/auth-ui";
import { Icon } from "@/components/icons";
import { api, type ApiError, CodeInput, Spinner } from "@/components/ui";
import { cn } from "@/lib/format";

export function ResetCodeForm({ email, resendAt, devMode }: { email: string; resendAt: number; devMode: boolean }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [until, setUntil] = useState(resendAt);
  const [now, setNow] = useState(() => Date.now());
  const complete = code.length === 6;

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const wait = Math.max(0, Math.ceil((until - now) / 1000));

  /** The 15-minute reset session ran out: start over. */
  function restartIfExpired(err: unknown) {
    if ((err as ApiError).code === "reset_expired") {
      router.replace("/forgot-password");
      return true;
    }
    return false;
  }

  async function verify(e?: React.FormEvent) {
    e?.preventDefault();
    if (!complete) return setError("Enter the 6-digit code from your email.");
    setBusy(true);
    setError("");
    try {
      const r = await api<{ next: string }>("/api/auth/forgot-password/verify", { method: "POST", json: { code } });
      router.push(r.next);
    } catch (err) {
      if (!restartIfExpired(err)) setError(friendlyMessage(err));
      setBusy(false);
    }
  }

  async function resend() {
    setError("");
    try {
      const r = await api<{ resendInMs: number; emailDelivered: boolean }>("/api/auth/forgot-password/resend", { method: "POST" });
      setUntil(Date.now() + r.resendInMs);
      setCode("");
      setNotice(r.emailDelivered ? "A new code is on its way." : "New code generated — check the server console (email isn't configured yet).");
    } catch (err) {
      if (!restartIfExpired(err)) setError(friendlyMessage(err));
    }
  }

  return (
    <form onSubmit={verify} className="flex flex-col gap-[22px]">
      <AuthHeading icon={MailCheck} title="Check your inbox">
        We sent a 6-digit code to <strong className="font-semibold text-ink">{email}</strong>. Enter it below to reset your password.{" "}
        <Link href="/forgot-password" className="font-semibold">
          Wrong email?
        </Link>
      </AuthHeading>
      {devMode && (
        <div className="rounded-[10px] border border-warn-line bg-warn-25 px-3.5 py-3 text-xs leading-normal text-ink-2">
          <strong className="text-warn">Dev mode:</strong> SMTP isn&apos;t configured, so the code is printed in the terminal running <code className="code-chip">npm run dev</code>.
        </div>
      )}
      <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
        <legend className="mb-2.5 text-[13px] font-medium">Reset code</legend>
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
        {error ? (
          <FieldError id="code-error">{error}</FieldError>
        ) : (
          <span className={cn("text-xs", complete ? "font-semibold text-success" : "text-muted")}>{notice || (complete ? "Code complete — ready to continue." : "Paste the code or type it digit by digit.")}</span>
        )}
      </fieldset>
      <button type="submit" disabled={busy} className="btn-lime h-11 rounded-[10px] text-[14.5px]">
        {busy ? <Spinner /> : null}
        {busy ? "Checking…" : "Continue"}
        {!busy && <ArrowRight size={16} strokeWidth={2.2} />}
      </button>
      <div className="flex flex-wrap items-center justify-between gap-3 text-[13px]">
        <span className="text-muted">Didn&apos;t get it? Check spam, or</span>
        {wait > 0 ? (
          <span className="inline-flex items-center gap-1.5 text-muted">
            <Icon name="clock" size={13} />
            Resend code in {Math.floor(wait / 60)}:{String(wait % 60).padStart(2, "0")}
          </span>
        ) : (
          <button type="button" onClick={resend} className="font-semibold text-brand">
            Resend code
          </button>
        )}
      </div>
      <Link href="/login" className="inline-flex items-center justify-center gap-1.5 text-[13.5px] font-semibold">
        <ArrowLeft size={15} />
        Back to log in
      </Link>
    </form>
  );
}
