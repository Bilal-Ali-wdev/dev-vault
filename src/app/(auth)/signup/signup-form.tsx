"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, LockKeyhole, Mail, UserRound } from "lucide-react";
import { AuthHeading, emailError, FieldError, FormError, friendlyMessage, IconInput, RevealButton } from "@/components/auth-ui";
import { api, type ApiError, Spinner } from "@/components/ui";
import { cn } from "@/lib/format";

// Mirrors the server-side rules in /api/auth/signup.
const MIN_PASSWORD = 8;
const RULES: [string, (pw: string) => boolean][] = [
  [`${MIN_PASSWORD}+ characters`, (p) => p.length >= MIN_PASSWORD],
  ["an uppercase letter", (p) => /[A-Z]/.test(p)],
  ["a number", (p) => /[0-9]/.test(p)],
  ["a symbol", (p) => /[^A-Za-z0-9]/.test(p)],
];

function passwordError(pw: string) {
  if (!pw) return "Create a password.";
  if (pw.length < MIN_PASSWORD) return `Password must be at least ${MIN_PASSWORD} characters.`;
  const missing = RULES.slice(1).filter(([, t]) => !t(pw)).map(([label]) => label);
  if (!missing.length) return undefined;
  const list = missing.length > 1 ? `${missing.slice(0, -1).join(", ")} and ${missing.at(-1)}` : missing[0];
  return `Add ${list} to make your password stronger.`;
}

const BAR = ["bg-line", "bg-danger-500", "bg-orange", "bg-brand-500", "bg-success-500"];
const LABEL = ["", "Weak", "Fair", "Good", "Strong"];

type Values = { name: string; email: string; password: string; confirm: string; accept: boolean };
type Field = keyof Values;
type Errors = Partial<Record<Field, string>>;

/** Focus order and input ids. */
const IDS: Record<Field, string> = { name: "name", email: "email", password: "pw", confirm: "pw2", accept: "accept" };
/** Server field names → form fields. */
const SERVER_FIELD: Record<string, Field> = { name: "name", email: "email", password: "password", acceptTerms: "accept" };

function validate(v: Values): Errors {
  const name = v.name.trim();
  return {
    name: !name ? "Enter your full name." : name.length > 120 ? "Name must be 120 characters or fewer." : undefined,
    email: emailError(v.email),
    password: passwordError(v.password),
    confirm: !v.confirm ? "Re-enter your password to confirm it." : v.confirm !== v.password ? "Passwords don't match." : undefined,
    accept: v.accept ? undefined : "Please accept the Terms of Service and Privacy Policy to continue.",
  };
}

export function SignupForm() {
  const router = useRouter();
  const [f, setF] = useState<Values>({ name: "", email: "", password: "", confirm: "", accept: false });
  const [show, setShow] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [server, setServer] = useState<Errors>({});
  const [formError, setFormError] = useState("");

  const score = RULES.filter(([, test]) => test(f.password)).length;
  const client = validate(f);
  const errorFor = (k: Field) => server[k] || (submitted || touched[k] ? client[k] : undefined);
  const e = { name: errorFor("name"), email: errorFor("email"), password: errorFor("password"), confirm: errorFor("confirm"), accept: errorFor("accept") };

  function update<K extends Field>(k: K, value: Values[K]) {
    setF((s) => ({ ...s, [k]: value }));
    setServer((s) => ({ ...s, [k]: undefined }));
    setFormError("");
  }
  /** Validate a field once the user leaves it with something typed. */
  const blur = (k: Field) => () => f[k] && setTouched((t) => ({ ...t, [k]: true }));

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setSubmitted(true);
    setFormError("");
    const first = (Object.keys(IDS) as Field[]).find((k) => client[k]);
    if (first) return document.getElementById(IDS[first])?.focus();

    setBusy(true);
    try {
      const r = await api<{ next: string }>("/api/auth/signup", { method: "POST", json: { name: f.name, email: f.email, password: f.password, acceptTerms: f.accept } });
      router.push(r.next);
      router.refresh();
    } catch (err) {
      const ae = err as ApiError;
      const mapped: Errors = {};
      for (const [k, msg] of Object.entries(ae.fields ?? {})) if (SERVER_FIELD[k]) mapped[SERVER_FIELD[k]] = msg;
      if (ae.field && SERVER_FIELD[ae.field] && !mapped[SERVER_FIELD[ae.field]]) mapped[SERVER_FIELD[ae.field]] = ae.message;
      const first = (Object.keys(IDS) as Field[]).find((k) => mapped[k]);
      if (first) {
        setServer(mapped);
        document.getElementById(IDS[first])?.focus();
      } else setFormError(friendlyMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-7" noValidate>
      <AuthHeading title="Create your account">Start organising your projects in minutes. Free for side projects.</AuthHeading>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="label">
            Full name
          </label>
          <IconInput
            icon={UserRound}
            id="name"
            autoComplete="name"
            autoFocus
            placeholder="Ada Lovelace"
            invalid={!!e.name}
            value={f.name}
            onChange={(ev) => update("name", ev.target.value)}
            onBlur={blur("name")}
          />
          <FieldError id="name-error">{e.name}</FieldError>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="label">
            Email address
          </label>
          <IconInput
            icon={Mail}
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            invalid={!!e.email}
            value={f.email}
            onChange={(ev) => update("email", ev.target.value)}
            onBlur={blur("email")}
          />
          {e.email && (
            <FieldError id="email-error">
              {e.email}
              {server.email && (
                <>
                  {" "}
                  <Link href="/login" className="font-semibold underline underline-offset-2">
                    Log in instead
                  </Link>
                </>
              )}
            </FieldError>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="pw" className="label">
            Password
          </label>
          <IconInput
            icon={LockKeyhole}
            id="pw"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            placeholder={`At least ${MIN_PASSWORD} characters`}
            invalid={!!e.password}
            value={f.password}
            onChange={(ev) => update("password", ev.target.value)}
            onBlur={blur("password")}
            trailing={<RevealButton shown={show} onToggle={() => setShow(!show)} />}
          />
          <div className="mt-1.5 flex items-center gap-3" aria-hidden="true">
            <div className="grid flex-1 grid-cols-4 gap-1.5">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={cn("h-1 rounded-full transition-colors", i < score ? BAR[score] : "bg-line")} />
              ))}
            </div>
            <span className="w-12 text-right text-xs font-semibold text-ink-3">{f.password ? LABEL[score] || "Weak" : ""}</span>
          </div>
          <FieldError id="pw-error">{e.password}</FieldError>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="pw2" className="label">
            Confirm password
          </label>
          <IconInput
            icon={LockKeyhole}
            id="pw2"
            type={showConfirm ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            invalid={!!e.confirm}
            value={f.confirm}
            onChange={(ev) => update("confirm", ev.target.value)}
            onBlur={blur("confirm")}
            trailing={<RevealButton shown={showConfirm} onToggle={() => setShowConfirm(!showConfirm)} />}
          />
          <FieldError id="pw2-error">{e.confirm}</FieldError>
        </div>

        <div className="mt-1 flex flex-col gap-1.5">
          <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-normal text-ink-3">
            <input
              id="accept"
              type="checkbox"
              className={cn("mt-0.75 h-4 w-4 flex-none accent-brand", e.accept && "outline-2 outline-offset-1 outline-danger-500")}
              aria-invalid={!!e.accept || undefined}
              aria-describedby={e.accept ? "accept-error" : undefined}
              checked={f.accept}
              onChange={(ev) => update("accept", ev.target.checked)}
            />
            <span>
              I agree to the{" "}
              <Link href="/#faq" className="font-medium">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/#faq" className="font-medium">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          <FieldError id="accept-error">{e.accept}</FieldError>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <FormError>{formError}</FormError>
        <button type="submit" disabled={busy} className="btn-lime h-11 rounded-[10px] text-[14.5px]">
          {busy ? <Spinner /> : null}
          {busy ? "Creating account…" : "Create account"}
          {!busy && <ArrowRight size={16} strokeWidth={2.2} />}
        </button>
        <p className="m-0 text-center text-xs text-muted">We&apos;ll email you a 6-digit code to verify your address.</p>
      </div>

      <p className="m-0 text-center text-[13.5px] text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold">
          Log in
        </Link>
      </p>
    </form>
  );
}
