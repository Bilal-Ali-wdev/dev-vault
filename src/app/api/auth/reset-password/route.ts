import bcrypt from "bcryptjs";
import { z } from "zod";
import { body, handler, HttpError, ok } from "@/lib/api";
import { homeFor, nextStep, setSession } from "@/lib/auth";
import { User, type IUser } from "@/lib/models";
import { passwordSchema } from "@/lib/password";
import { clearResetState, readResetState } from "@/lib/reset";

const Schema = z.object({ password: passwordSchema });

/** Step 3: set the new password, then sign the user in. */
export const POST = handler(async (req) => {
  const st = await readResetState();
  if (!st?.verified) throw new HttpError(400, "Your reset session expired. Start again.", "reset_expired");
  const { password } = await body(req, Schema);
  const user = await User.findById(st.uid).lean<IUser>();
  if (!user) throw new HttpError(400, "Your reset session expired. Start again.", "reset_expired");
  if (await bcrypt.compare(password, user.passwordHash)) throw new HttpError(400, "Choose a password you haven't used for this account.", "same_password", "password");

  // The code proved they own the inbox, so the email counts as verified too.
  await User.updateOne({ _id: user._id }, { $set: { passwordHash: await bcrypt.hash(password, 12), emailVerified: true, resetOtp: null } });
  await clearResetState();

  // Signed in, but accounts with MFA still confirm a code next (nextStep sends them to /login/mfa).
  const session = { uid: String(user._id), mfaPassed: false };
  await setSession(session);
  const updated = { ...user, emailVerified: true };
  return ok({ ok: true, next: nextStep({ user: updated, session }) ?? homeFor(updated) });
});
