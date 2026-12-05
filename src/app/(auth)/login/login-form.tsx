"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { AuthHeading, emailError, FieldError, FormError, friendlyMessage, IconInput, RevealButton } from "@/components/auth-ui";
import { api, type ApiError, Spinner } from "@/components/ui";

type Field = "email" | "password";
const IDS: Record<Field, string> = { email: "email", password: "pw" };

function validate(v: Record<Field, string>): Partial<Record<Field, string>> {
  return {
    email: emailError(v.email),
    password: v.password ? undefined : "Enter your password.",
  };
}

export function LoginForm() {
  const router = useRouter();
  const [v, setV] = useState<Record<Field, string>>({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [server, setServer] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState("");

  const client = validate(v);
  const errorFor = (k: Field) => server[k] || (submitted || touched[k] ? client[k] : undefined);

  function update(k: Field, value: string) {
    setV((s) => ({ ...s, [k]: value }));
    // A wrong password is tied to both fields — clear it when either changes.
    setServer({});
    setFormError("");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setFormError("");
    const first = (Object.keys(IDS) as Field[]).find((k) => client[k]);
    if (first) return document.getElementById(IDS[first])?.focus();

    setBusy(true);
    try {
      const r = await api<{ next: string }>("/api/auth/login", { method: "POST", json: v });
      router.push(r.next);
      router.refresh();
    } catch (err) {
      const f = (err as ApiError).field as Field | undefined;
      if (f && f in IDS) {
        setServer({ [f]: (err as ApiError).fields?.[f] ?? (err as Error).message });
        document.getElementById(IDS[f])?.focus();
      } else setFormError(friendlyMessage(err));
      setBusy(false);
    }
  }

  const eEmail = errorFor("email");
  const ePw = errorFor("password");

  return (
    <form onSubmit={submit} className="flex flex-col gap-7" noValidate>
      <AuthHeading title="Log in to DevVault">Welcome back. Enter your details to access your workspace.</AuthHeading>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="label">
            Email address
          </label>
          <IconInput
            icon={Mail}
            id="email"
            type="email"
            autoComplete="email"
            autoFocus
            placeholder="you@company.com"
            invalid={!!eEmail}
            value={v.email}
            onChange={(e) => update("email", e.target.value)}
            onBlur={() => v.email && setTouched((t) => ({ ...t, email: true }))}
          />
          <FieldError id="email-error">{eEmail}</FieldError>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="pw" className="label">
            Password
          </label>
          <IconInput
            icon={LockKeyhole}
            id="pw"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            invalid={!!ePw}
            value={v.password}
            onChange={(e) => update("password", e.target.value)}
            trailing={<RevealButton shown={show} onToggle={() => setShow(!show)} />}
          />
          <FieldError id="pw-error">{ePw}</FieldError>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <FormError>{formError}</FormError>
        <button type="submit" disabled={busy} className="btn-lime h-11 rounded-[10px] text-[14.5px]">
          {busy ? <Spinner /> : null}
          {busy ? "Signing in…" : "Continue"}
          {!busy && <ArrowRight size={16} strokeWidth={2.2} />}
        </button>
        <div className="flex items-center gap-2.5 rounded-[10px] border border-line-soft bg-canvas px-3.5 py-3 text-[12.5px] leading-normal text-ink-3">
          <ShieldCheck size={16} className="flex-none text-brand" />
          You&apos;ll confirm it&apos;s you with your authenticator app next.
        </div>
      </div>

      <p className="m-0 text-center text-[13.5px] text-muted">
        New to DevVault?{" "}
        <Link href="/signup" className="font-semibold">
          Create an account
        </Link>
      </p>
    </form>
  );
}
