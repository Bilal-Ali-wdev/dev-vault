import bcrypt from "bcryptjs";
import { z } from "zod";
import { apiUser, body, handler, HttpError, ok } from "@/lib/api";
import { setSession } from "@/lib/auth";

// Simple in-memory brute-force limiter per user (5 tries / 5 min), same as the MFA challenge.
const tries = new Map<string, { n: number; at: number }>();
const WINDOW = 5 * 60_000;

/** Re-authentication with the account password, for users without MFA, before sensitive vault actions. */
export const POST = handler(async (req) => {
  const a = await apiUser();
  if (a.user.mfa.enabled) throw new HttpError(400, "Use your authenticator code to confirm.", "mfa_required");
  const { password } = await body(req, z.object({ password: z.string().min(1, "Enter your password.").max(200) }));
  const k = String(a.user._id);
  const t = tries.get(k);
  const fresh = t && Date.now() - t.at < WINDOW;
  if (fresh && t.n >= 5) throw new HttpError(429, "Too many attempts. Wait a few minutes and try again.");
  if (!(await bcrypt.compare(password, a.user.passwordHash))) {
    tries.set(k, { n: (fresh ? t.n : 0) + 1, at: fresh ? t.at : Date.now() });
    throw new HttpError(400, "That password isn't right.", "bad_password", "password");
  }
  tries.delete(k);
  await setSession({ uid: k, mfaPassed: a.session.mfaPassed, mfaAt: Date.now() });
  return ok({ ok: true });
});
