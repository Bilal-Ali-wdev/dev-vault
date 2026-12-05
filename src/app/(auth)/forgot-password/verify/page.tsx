import type { Metadata } from "next";
import { OnboardingShell } from "@/components/onboarding-shell";
import { resetGuard } from "@/lib/guards";
import { mailConfigured } from "@/lib/mail";
import { User, type IUser } from "@/lib/models";
import { OTP_RESEND_MS } from "@/lib/otp";
import { ResetCodeForm } from "./reset-code-form";

export const metadata: Metadata = { title: "Enter reset code" };

export default async function ResetCodePage() {
  const st = await resetGuard("code");
  const user = await User.findById(st.uid).select("resetOtp").lean<Pick<IUser, "resetOtp">>();
  const sentAt = user?.resetOtp?.sentAt ? new Date(user.resetOtp.sentAt).getTime() : 0;
  return (
    <OnboardingShell current={-1}>
      <ResetCodeForm email={st.email} resendAt={sentAt + OTP_RESEND_MS} devMode={!mailConfigured()} />
    </OnboardingShell>
  );
}
