import type { Metadata } from "next";
import { OnboardingShell } from "@/components/onboarding-shell";
import { guestOnly } from "@/lib/guards";
import { ForgotForm } from "./forgot-form";

export const metadata: Metadata = { title: "Forgot password" };

export default async function ForgotPasswordPage() {
  await guestOnly();
  return (
    <OnboardingShell current={-1}>
      <ForgotForm />
    </OnboardingShell>
  );
}
