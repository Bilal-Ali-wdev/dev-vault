import { handler, HttpError, ok } from "@/lib/api";
import { User, type IUser } from "@/lib/models";
import { issueResetOtp, OTP_RESEND_MS } from "@/lib/otp";
import { readResetState } from "@/lib/reset";

export const POST = handler(async () => {
  const st = await readResetState();
  if (!st || st.verified) throw new HttpError(400, "Your reset session expired. Start again.", "reset_expired");
  const user = await User.findById(st.uid).lean<IUser>();
  if (!user) throw new HttpError(400, "Your reset session expired. Start again.", "reset_expired");
  const sentAt = user.resetOtp?.sentAt ? new Date(user.resetOtp.sentAt).getTime() : 0;
  const wait = sentAt + OTP_RESEND_MS - Date.now();
  if (wait > 0) throw new HttpError(429, `Wait ${Math.ceil(wait / 1000)}s before requesting another code.`);
  const r = await issueResetOtp(user);
  return ok({ ok: true, emailDelivered: r.delivered, resendInMs: OTP_RESEND_MS });
});
