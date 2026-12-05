import { z } from "zod";
import { body, handler, HttpError, ok } from "@/lib/api";
import { User, type IUser } from "@/lib/models";
import { issueResetOtp, OTP_RESEND_MS } from "@/lib/otp";
import { setResetState } from "@/lib/reset";

const Schema = z.object({ email: z.email("Enter a valid email address.").transform((s) => s.toLowerCase().trim()) });

/** Step 1: email a reset code if the account exists. */
export const POST = handler(async (req) => {
  const { email } = await body(req, Schema);
  const user = await User.findOne({ email }).lean<IUser>();
  if (!user) throw new HttpError(404, "We couldn't find an account with that email.", "no_account", "email");
  const sentAt = user.resetOtp?.sentAt ? new Date(user.resetOtp.sentAt).getTime() : 0;
  const wait = sentAt + OTP_RESEND_MS - Date.now();
  // A code was just sent: don't send another, just continue to the code page.
  const r = wait > 0 ? { delivered: true } : await issueResetOtp(user);
  await setResetState({ uid: String(user._id), email: user.email, verified: false });
  return ok({ ok: true, next: "/forgot-password/verify", emailDelivered: r.delivered });
});
