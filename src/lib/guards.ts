import "server-only";
import { redirect } from "next/navigation";
import { getAuth, homeFor, nextStep, type AuthState } from "./auth";
import { readResetState, type ResetState } from "./reset";

type Page = "verify-email" | "database" | "mfa-login";

/** Gate an onboarding page: only reachable in the right account state, otherwise sent where they belong. */
export async function onboardingGuard(page: Page): Promise<AuthState> {
  const a = await getAuth();
  if (!a) redirect("/login");
  const { user, session } = a;
  const mfaPending = user.mfa.enabled && !session.mfaPassed;
  const allowed =
    page === "mfa-login"
      ? mfaPending
      : page === "verify-email"
        ? !mfaPending && !user.emailVerified
        : !mfaPending && user.emailVerified && !user.onboarding.databaseDone;
  if (!allowed) redirect(nextStep(a) ?? homeFor(user));
  return a;
}

/** Sign-up / log-in pages: bounce signed-in users onward. */
export async function guestOnly() {
  const a = await getAuth();
  if (a) redirect(nextStep(a) ?? homeFor(a.user));
}

/** Forgot-password pages: guests only, and only in the matching step of the flow. */
export async function resetGuard(stage: "code" | "password"): Promise<ResetState> {
  await guestOnly();
  const st = await readResetState();
  if (!st) redirect("/forgot-password");
  if (stage === "code" && st.verified) redirect("/reset-password");
  if (stage === "password" && !st.verified) redirect("/forgot-password/verify");
  return st;
}
