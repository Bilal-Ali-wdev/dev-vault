"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, LockKeyhole, ShieldCheck } from "lucide-react";
import { AuthHeading, FieldError, FormError, friendlyMessage, IconInput, PasswordStrength, RevealButton } from "@/components/auth-ui";
import { api, type ApiError, Spinner } from "@/components/ui";
import { MIN_PASSWORD, passwordError, passwordScore } from "@/lib/password";

type Field = "password" | "confirm";
const IDS: Record<Field, string> = { password: "pw", confirm: "pw2" };

export function ResetPasswordForm({ email }: { email: string }) {
  const router = useRouter();
  const [v, setV] = useState<Record<Field, string>>({ password: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [server, setServer] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState("");

  const client: Partial<Record<Field, string>> = {
    password: passwordError(v.password, "Enter a new password."),
    confirm: !v.confirm ? "Re-enter your new password to confirm it." : v.confirm !== v.password ? "Passwords don't match." : undefined,
  };
  const errorFor = (k: Field) => server[k] || (submitted || touched[k] ? client[k] : undefined);
  const ePw = errorFor("password");
  const eConfirm = errorFor("confirm");

  function update(k: Field, value: string) {
    setV((s) => ({ ...s, [k]: value }));
    setServer((s) => ({ ...s, [k]: undefined }));
    setFormError("");
  }
  const blur = (k: Field) => () => v[k] && setTouched((t) => ({ ...t, [k]: true }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setFormError("");
    const first = (Object.keys(IDS) as Field[]).find((k) => client[k]);
    if (first) return document.getElementById(IDS[first])?.focus();
    setBusy(true);
    try {
      const r = await api<{ next: string }>("/api/auth/reset-password", { method: "POST", json: { password: v.password } });
      router.push(r.next);
      router.refresh();
    } catch (err) {
      const ae = err as ApiError;
      if (ae.code === "reset_expired") return router.replace("/forgot-password");
      if (ae.field === "password") {
        setServer({ password: ae.fields?.password ?? ae.message });
        document.getElementById("pw")?.focus();
      } else setFormError(friendlyMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-7" noValidate>
      <AuthHeading icon={ShieldCheck} title="Choose a new password">
        Code confirmed. Set a new password for <strong className="font-semibold text-ink">{email}</strong>. You&apos;ll be signed in right after.
      </AuthHeading>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="pw" className="label">
            New password
          </label>
          <IconInput
            icon={LockKeyhole}
            id="pw"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            autoFocus
            placeholder={`At least ${MIN_PASSWORD} characters`}
            invalid={!!ePw}
            value={v.password}
            onChange={(e) => update("password", e.target.value)}
            onBlur={blur("password")}
            trailing={<RevealButton shown={show} onToggle={() => setShow(!show)} />}
          />
          <PasswordStrength password={v.password} score={passwordScore(v.password)} />
          <FieldError id="pw-error">{ePw}</FieldError>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="pw2" className="label">
            Confirm new password
          </label>
          <IconInput
            icon={LockKeyhole}
            id="pw2"
            type={showConfirm ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            invalid={!!eConfirm}
            value={v.confirm}
            onChange={(e) => update("confirm", e.target.value)}
            onBlur={blur("confirm")}
            trailing={<RevealButton shown={showConfirm} onToggle={() => setShowConfirm(!showConfirm)} />}
          />
          <FieldError id="pw2-error">{eConfirm}</FieldError>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <FormError>{formError}</FormError>
        <button type="submit" disabled={busy} className="btn-lime h-11 rounded-[10px] text-[14.5px]">
          {busy ? <Spinner /> : null}
          {busy ? "Saving…" : "Reset password and log in"}
          {!busy && <ArrowRight size={16} strokeWidth={2.2} />}
        </button>
      </div>
    </form>
  );
}
