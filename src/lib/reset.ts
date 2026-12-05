import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

/**
 * Carries the forgot-password flow between pages without signing the user in:
 * `verified: false` after the code is emailed, `true` once the code is confirmed.
 * Short-lived, httpOnly, signed with JWT_SECRET.
 */
const COOKIE = "dv_reset";
const MAX_AGE = 15 * 60; // seconds
/** Distinguishes reset tokens from session tokens (same signing key). */
const AUDIENCE = "devvault:password-reset";

export type ResetState = { uid: string; email: string; verified: boolean };

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET is not set");
  return new TextEncoder().encode(s);
}

export async function setResetState(state: ResetState) {
  const token = await new SignJWT({ ...state, purpose: "reset" }).setProtectedHeader({ alg: "HS256" }).setAudience(AUDIENCE).setIssuedAt().setExpirationTime(`${MAX_AGE}s`).sign(secret());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE });
}

export async function readResetState(): Promise<ResetState | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { audience: AUDIENCE });
    if (payload.purpose !== "reset" || typeof payload.uid !== "string" || typeof payload.email !== "string") return null;
    return { uid: payload.uid, email: payload.email, verified: payload.verified === true };
  } catch {
    return null;
  }
}

export async function clearResetState() {
  (await cookies()).delete(COOKIE);
}
