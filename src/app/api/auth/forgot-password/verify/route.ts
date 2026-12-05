import { z } from "zod";
import { body, handler, HttpError, ok } from "@/lib/api";
import { safeEqual } from "@/lib/crypto";
import { User, type IUser } from "@/lib/models";
import { OTP_MAX_ATTEMPTS, otpHash } from "@/lib/otp";
import { readResetState, setResetState } from "@/lib/reset";

const Schema = z.object({ code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code.") });

/** Step 2: confirm the emailed code. Unlocks the new-password page for 15 minutes. */
export const POST = handler(async (req) => {
  const st = await readResetState();
  if (!st) throw new HttpError(400, "Your reset session expired. Start again.", "reset_expired");
  if (st.verified) return ok({ ok: true, next: "/reset-password" });
  const { code } = await body(req, Schema);
  const user = await User.findById(st.uid).lean<IUser>();
  const otp = user?.resetOtp;
  if (!user || !otp) throw new HttpError(400, "Request a new code.", "otp_missing", "code");
  if (otp.attempts >= OTP_MAX_ATTEMPTS) throw new HttpError(429, "Too many wrong attempts. Request a new code.", "otp_locked", "code");
  if (new Date(otp.expiresAt).getTime() < Date.now()) throw new HttpError(400, "This code has expired. Request a new one.", "otp_expired", "code");
  if (!safeEqual(otp.hash, otpHash(`reset:${user._id}`, code))) {
    await User.updateOne({ _id: user._id }, { $inc: { "resetOtp.attempts": 1 } });
    const left = OTP_MAX_ATTEMPTS - otp.attempts - 1;
    throw new HttpError(400, left > 0 ? `That code isn't right. ${left} ${left === 1 ? "attempt" : "attempts"} left.` : "Too many wrong attempts. Request a new code.", undefined, "code");
  }
  // Single use: the code can't be replayed once accepted.
  await User.updateOne({ _id: user._id }, { $set: { resetOtp: null } });
  await setResetState({ uid: st.uid, email: st.email, verified: true });
  return ok({ ok: true, next: "/reset-password" });
});
