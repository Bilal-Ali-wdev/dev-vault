import { z } from "zod";

/** Password rules shared by the sign-up and reset-password forms and their API routes. */
export const MIN_PASSWORD = 8;

export const PASSWORD_RULES: [string, (pw: string) => boolean][] = [
  [`${MIN_PASSWORD}+ characters`, (p) => p.length >= MIN_PASSWORD],
  ["an uppercase letter", (p) => /[A-Z]/.test(p)],
  ["a number", (p) => /[0-9]/.test(p)],
  ["a symbol", (p) => /[^A-Za-z0-9]/.test(p)],
];

/** 0–4: how many rules the password meets (drives the strength bar). */
export const passwordScore = (pw: string) => PASSWORD_RULES.filter(([, t]) => t(pw)).length;

/** Human message for the first problem, or undefined when the password is acceptable. */
export function passwordError(pw: string, empty = "Create a password.") {
  if (!pw) return empty;
  if (pw.length < MIN_PASSWORD) return `Password must be at least ${MIN_PASSWORD} characters.`;
  const missing = PASSWORD_RULES.slice(1)
    .filter(([, t]) => !t(pw))
    .map(([label]) => label);
  if (!missing.length) return undefined;
  const list = missing.length > 1 ? `${missing.slice(0, -1).join(", ")} and ${missing.at(-1)}` : missing[0];
  return `Add ${list} to make your password stronger.`;
}

export const passwordSchema = z
  .string()
  .min(MIN_PASSWORD, `Password must be at least ${MIN_PASSWORD} characters.`)
  .max(200)
  .refine((p) => /[A-Z]/.test(p) && /[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p), "Password must include an uppercase letter, a number and a symbol.");
