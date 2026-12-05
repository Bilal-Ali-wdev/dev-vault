import Link from "next/link";
import { Check, Fingerprint, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/format";

const STEPS = [
  ["Create account", "Name, email and a strong password"],
  ["Verify email", "6-digit code sent to your inbox"],
  ["Connect a database", "Optional — Supabase, MongoDB or Postgres"],
  ["Set up authenticator", "TOTP app plus recovery codes"],
];

const TRUST = [
  [LockKeyhole, "AES-256-GCM"],
  [Fingerprint, "TOTP MFA"],
  [Sparkles, "Secrets never sent to AI"],
] as const;

const PREVIEW_SECRETS = ["DATABASE_URL", "JWT_SECRET", "STRIPE_SECRET_KEY"];

/** Decorative product preview shown on the login side panel. */
function VaultPreview() {
  return (
    <div aria-hidden="true" className="relative w-full max-w-[400px]">
      <div className="absolute -inset-6 rounded-[32px] bg-mint/10 blur-2xl" />
      <div className="relative overflow-hidden rounded-[18px] border border-white/10 bg-white/[0.06] shadow-[0_30px_80px_rgba(0,0,0,.35)] backdrop-blur-md">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="ml-2 font-mono text-[11px] text-white/60">storefront-api · production</span>
        </div>
        <div className="flex flex-col gap-2 p-4">
          {PREVIEW_SECRETS.map((k) => (
            <div key={k} className="flex items-center justify-between rounded-lg bg-black/20 px-3 py-2.5">
              <span className="font-mono text-[12px] text-[#eef3dd]">{k}</span>
              <span className="font-mono text-[12px] tracking-[0.2em] text-white/40">••••••••</span>
            </div>
          ))}
          <div className="mt-1 flex items-center gap-2 rounded-lg border border-mint/25 bg-mint/10 px-3 py-2.5 text-[12px] text-mint">
            <ShieldCheck size={14} />
            Reveal requires a fresh MFA check
          </div>
        </div>
      </div>
    </div>
  );
}

function Stepper({ current }: { current: number }) {
  return (
    <ol className="relative m-0 flex list-none flex-col gap-1 p-0">
      {STEPS.map(([t, d], i) => {
        const done = i < current;
        const cur = i === current;
        return (
          <li key={t} aria-current={cur ? "step" : undefined} className="relative flex items-start gap-4 py-2.5">
            {i < STEPS.length - 1 && (
              <span aria-hidden="true" className={cn("absolute top-[42px] bottom-[-6px] left-[15px] w-px", done ? "bg-mint/60" : "bg-white/12")} />
            )}
            <span
              className={cn(
                "relative z-10 flex h-8 w-8 flex-none items-center justify-center rounded-full text-[13px] font-bold transition",
                done && "bg-mint text-deep",
                cur && "bg-white text-deep ring-4 ring-mint/25",
                !done && !cur && "border border-white/20 bg-deep text-white/50",
              )}
            >
              {done ? <Check size={15} strokeWidth={3} /> : i + 1}
            </span>
            <span className="flex flex-col gap-0.5 pt-1">
              <span className={cn("text-[14px] font-semibold", cur ? "text-white" : done ? "text-white/80" : "text-white/55")}>{t}</span>
              <span className={cn("text-[13px]", cur ? "text-[#c9cfbd]" : "text-white/40")}>{d}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Split layout used by sign-up, login and onboarding steps. `current` = -1 (login) hides the steps. */
export function OnboardingShell({ current, children, maxWidth = 620 }: { current: number; children: React.ReactNode; maxWidth?: number }) {
  const onboarding = current >= 0;
  const step = Math.min(current, STEPS.length - 1);
  const progress = onboarding ? Math.min(100, ((current + 1) / STEPS.length) * 100) : 0;

  return (
    <div className="auth-theme grid min-h-svh grid-cols-1 bg-white text-sm text-ink lg:grid-cols-[minmax(420px,44%)_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden p-3 lg:block">
        <div className="grid-bg sticky top-3 flex h-[calc(100svh-24px)] min-h-[620px] flex-col overflow-hidden rounded-[24px] bg-deep px-12 py-10 text-white xl:px-14">
          <div aria-hidden="true" className="pointer-events-none absolute -top-40 -right-32 h-[420px] w-[420px] rounded-full bg-lime/20 blur-[120px]" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-24 h-[380px] w-[380px] rounded-full bg-lime/10 blur-[120px]" />

          <Link href="/" className="relative self-start" aria-label="DevVault home">
            <Image src="/logos/devvault-logo-light.svg" alt="DevVault" width={192} height={44} priority unoptimized className="h-11 w-auto" />
          </Link>

          <div className={cn("relative flex flex-1 flex-col justify-center gap-10 py-10", !onboarding && "items-start")}>
            <div className="flex flex-col gap-4">
              <span className="self-start rounded-full bg-white/10 px-3 py-[5px] text-[11px] font-bold tracking-[.12em] text-mint uppercase">
                {onboarding ? `Step ${step + 1} of ${STEPS.length}` : "Welcome back"}
              </span>
              <h2 className="m-0 font-display text-[clamp(30px,3vw,40px)] leading-[1.08] font-extrabold tracking-[-0.035em] text-balance">
                Your projects, <span className="text-mint">remembered.</span>
              </h2>
              <p className="m-0 max-w-[400px] text-[15px] leading-relaxed text-[#c9cfbd]">
                {onboarding
                  ? "A few quick steps and your workspace is ready. Every account is protected with authenticator-based MFA."
                  : "Pick up exactly where you left off — sessions, tasks, docs and secrets, all in one encrypted workspace."}
              </p>
            </div>
            {onboarding ? <Stepper current={current} /> : <VaultPreview />}
          </div>

          <ul className="relative m-0 flex list-none flex-wrap gap-2 p-0">
            {TRUST.map(([I, t]) => (
              <li key={t} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[12px] text-[#c9cfbd]">
                <I size={13} className="text-mint" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Form column */}
      <div className="flex min-w-0 flex-col">
        {/* Mobile only: the brand panel (with the logo) is hidden below lg. */}
        <header className="px-6 pt-6 sm:px-10 lg:hidden">
          <Link href="/" className="inline-block" aria-label="DevVault home">
            <Image src="/logos/devvault-logo.svg" alt="DevVault" width={157} height={36} priority unoptimized className="h-9 w-auto" />
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
          <div className="flex w-full animate-rise flex-col" style={{ maxWidth }}>
            {onboarding && (
              <div className="mb-8 flex flex-col gap-2 lg:hidden">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-brand">
                    Step {step + 1} of {STEPS.length}
                  </span>
                  <span className="text-muted">{STEPS[step][0]}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-chip">
                  <div className="h-full rounded-full bg-lime shadow-[inset_0_0_0_1px_rgba(0,0,0,.08)] transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}
            {children}
          </div>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft px-6 py-5 text-xs text-muted sm:px-10">
          <span>© {new Date().getFullYear()} DevVault. All rights reserved.</span>
          <nav className="flex gap-5">
            <Link href="/#faq" className="text-muted hover:text-ink">
              Privacy
            </Link>
            <Link href="/#faq" className="text-muted hover:text-ink">
              Terms
            </Link>
            <Link href="/#security" className="text-muted hover:text-ink">
              Security
            </Link>
          </nav>
        </footer>
      </div>
    </div>
  );
}
