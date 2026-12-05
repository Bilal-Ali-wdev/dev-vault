import type { Metadata } from "next";
import { OnboardingShell } from "@/components/onboarding-shell";
import { resetGuard } from "@/lib/guards";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function ResetPasswordPage() {
  const st = await resetGuard("password");
  return (
    <OnboardingShell current={-1}>
      <ResetPasswordForm email={st.email} />
    </OnboardingShell>
  );
}
