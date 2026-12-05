"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ArrowRight, KeyRound, Mail } from "lucide-react";
import { AuthHeading, emailError, FieldError, FormError, friendlyMessage, IconInput } from "@/components/auth-ui";
import { api, type ApiError, Spinner } from "@/components/ui";

export function ForgotForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState("");
  const [formError, setFormError] = useState("");
  const fieldError = serverError || (submitted ? emailError(email) : undefined);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setFormError("");
    if (emailError(email)) return document.getElementById("email")?.focus();
    setBusy(true);
    try {
      const r = await api<{ next: string }>("/api/auth/forgot-password", { method: "POST", json: { email } });
      router.push(r.next);
    } catch (err) {
      if ((err as ApiError).field === "email") {
        setServerError((err as ApiError).fields?.email ?? (err as Error).message);
        document.getElementById("email")?.focus();
      } else setFormError(friendlyMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-7" noValidate>
      <AuthHeading icon={KeyRound} title="Forgot your password?">
        Enter the email you signed up with and we&apos;ll send you a 6-digit code to reset it.
      </AuthHeading>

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
          invalid={!!fieldError}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setServerError("");
            setFormError("");
          }}
        />
        {fieldError && (
          <FieldError id="email-error">
            {fieldError}
            {serverError && (
              <>
                {" "}
                <Link href="/signup" className="font-semibold underline underline-offset-2">
                  Create an account
                </Link>
              </>
            )}
          </FieldError>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <FormError>{formError}</FormError>
        <button type="submit" disabled={busy} className="btn-lime h-11 rounded-[10px] text-[14.5px]">
          {busy ? <Spinner /> : null}
          {busy ? "Sending code…" : "Send reset code"}
          {!busy && <ArrowRight size={16} strokeWidth={2.2} />}
        </button>
      </div>

      <Link href="/login" className="inline-flex items-center justify-center gap-1.5 text-[13.5px] font-semibold">
        <ArrowLeft size={15} />
        Back to log in
      </Link>
    </form>
  );
}
