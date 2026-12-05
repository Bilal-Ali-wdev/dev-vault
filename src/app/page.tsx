import Image from "next/image";
import Link from "next/link";
import { Boxes, Fingerprint, LockKeyhole, ShieldCheck, type LucideIcon } from "lucide-react";
import { BrandLogo, type BrandName } from "@/components/brand-logos";
import { Spark } from "@/components/charts";
import { FeatureArt, type FeatureArtName } from "@/components/feature-art";
import { Logo } from "@/components/logo";
import { SmoothScroll } from "@/components/smooth-scroll";
import { Icon, type IconName } from "@/components/icons";

/* ---------------------------------------------------------------- Content */

// Pricing shown on the landing page — change these to your real prices.
const PRICE_PRO = "$9";
const PRICE_BUSINESS = "$29";

const FEATURES: { title: string; body: string; art: FeatureArtName; tag: [string, string, string]; rows: [string, string][] }[] = [
  { title: "Resume My Work", art: "resume", body: "Open a project and see your last session, last finished task, blockers and the best next step.", tag: ["#D4F94C", "#111111", "RESUME"], rows: [["Last session", "2h 14m"], ["Last done", "SF-112"], ["Blocker", "refunds"]] },
  { title: "AI Project Assistant", art: "ai", body: "Ask about architecture, APIs or yesterday’s work. Answers cite your docs, sessions, tasks and commits.", tag: ["#EFE7FF", "#6B21D8", "AI · 3 SOURCES"], rows: [["Doc · Auth flow.md", "[1]"], ["Task · SF-104", "[2]"], ["Commit", "a3f9c1e"]] },
  { title: "Encrypted Env Vault", art: "vault", body: "Dev, staging and production variables with history, rotation reminders and audit logs.", tag: ["#111111", "#D4F94C", "PRODUCTION"], rows: [["DATABASE_URL", "••••••"], ["JWT_SECRET", "••••••"], ["STRIPE_SECRET_KEY", "••••••"]] },
  { title: "Tasks & Milestones", art: "tasks", body: "A developer-first board. Progress comes from finished tasks, never from commit counts.", tag: ["#D4F94C", "#111111", "V1.0 LAUNCH · 58%"], rows: [["Dedupe webhook refunds", "Urgent"], ["Rate-limit /auth/token", "Normal"], ["JWT refresh rotation", "Done"]] },
  { title: "GitHub, Read-Only", art: "github", body: "See commits next to your tasks. Public repos need nothing; private repos use a read-only token.", tag: ["#EFE7FF", "#6B21D8", "ACME/STOREFRONT-API"], rows: [["feat: idempotency", "a3f9c1e"], ["fix: null charge id", "7be20d4"], ["PR #58 merged", "c91f0aa"]] },
  { title: "Services & Accounts", art: "services", body: "Record which login owns every third-party service, so you never wonder which Gmail you used.", tag: ["#111111", "#D4F94C", "3 ACCOUNTS"], rows: [["Supabase", "ada.dev@…"], ["Stripe", "billing@…"], ["Google Cloud", "ops.acme@…"]] },
];

const STEPS = [
  ["Create your account", "Sign up and verify your email with a one-time 6-digit code."],
  ["Secure it with MFA", "Scan a QR code with any authenticator app and save your recovery codes."],
  ["Bring in your projects", "Add services, env variables, docs and tasks. Link GitHub if you like."],
  ["Ask where you left off", "Log sessions as you work. Resume My Work and the AI handle the remembering."],
];

const AI_POINTS = [
  "Answers cite the sessions, tasks, docs and commits they came from",
  "Facts from your records are labelled apart from AI suggestions",
  "Retrieval never crosses projects or workspaces",
  "Secrets and connection strings are never part of any prompt",
];

const AUDIT = [
  ["Revealed", "STRIPE_SECRET_KEY", "MFA · 8:02 PM", "#F6A23C"],
  ["Updated", "DATABASE_URL", "v4 → v5", "#D4F94C"],
  ["Copied", "REDIS_URL", "Chrome · Windows", "#7FA6F0"],
  ["Exported", "Development", "Confirmed", "#B48CFF"],
  ["Blocked", "AI context: secrets", "Always", "#F27C7C"],
];

const SECURITY: [LucideIcon, string, string][] = [
  [LockKeyhole, "Authenticated encryption", "AES-256-GCM for vault values, database URLs and MFA secrets."],
  [ShieldCheck, "MFA for everyone", "TOTP plus hashed, single-use recovery codes."],
  [Boxes, "Tenant isolation", "Every API, search and AI query is scoped to your account."],
  [Fingerprint, "Re-auth on reveal", "Every reveal, copy and export needs fresh MFA and is logged."],
];

const COMPARE = [
  ["Where you left off", "Scroll Slack, old commits and your browser history to piece it together.", "See the last session, last finished task, blockers and next step the moment you open the project.", "Resume My Work"],
  ["Environment secrets", "Hunt for the right .env in a notes app, a DM or an old laptop.", "Every environment in one encrypted, versioned vault — reveal with MFA.", "Environment Vault"],
  ["Architecture", "Rebuild the system in your head before you dare touch the code.", "Architecture records and docs are one search away, and the AI can explain them.", "Docs + AI Assistant"],
  ["Known blockers", "Forget last week’s bug and walk straight into it again.", "Issues are logged with each session and surfaced before you start.", "Work Sessions"],
  ["Repo activity", "Open GitHub in another tab and skim commits to guess what changed.", "Commits sit next to your tasks, synced read-only.", "GitHub Integration"],
];

// Photos: Unsplash (free licence), stored in /public/personas.
const PERSONAS = [
  {
    title: "Solo developers",
    body: "Juggle side projects without losing the thread. Pick any one back up after weeks away.",
    img: "/personas/solo.jpg",
    alt: "Developer working alone at a desk with code on two monitors",
    pos: "70% 35%",
    plan: "Free plan",
    planStyle: "bg-lime text-coal",
    tags: ["Side projects", "Resume My Work"],
  },
  {
    title: "Freelancers & agencies",
    body: "Keep every client’s repos, credentials and decisions separated and audit-ready.",
    img: "/personas/freelance.jpg",
    alt: "Freelancer and client high-fiving across a desk after shipping a project",
    pos: "50% 30%",
    plan: "Pro",
    planStyle: "bg-grape text-white",
    tags: ["Client vaults", "Audit log"],
  },
  {
    title: "Small teams",
    body: "Share project context and environments with role-based access as your team grows.",
    img: "/personas/team.jpg",
    alt: "Small team working together on laptops around a wooden table",
    pos: "50% 40%",
    plan: "Business",
    planStyle: "bg-coal text-white",
    tags: ["Shared workspace", "Roles"],
  },
];

const PLANS = [
  { name: "Free", price: "$0", per: "forever", blurb: "For side projects and trying DevVault.", hi: false, cta: "Start free", items: ["Up to 5 projects", "50 AI questions a month", "1 GitHub repo per project", "25 vault secrets", "30 days of session history"] },
  { name: "Pro", price: PRICE_PRO, per: "/ month", blurb: "For developers juggling several active projects.", hi: true, cta: "Start Pro trial", items: ["Unlimited projects", "Higher AI usage limits", "Unlimited GitHub repositories", "Unlimited secrets with history", "Full session history"] },
  { name: "Business", price: PRICE_BUSINESS, per: "/ month", blurb: "For teams that need shared workspaces and controls.", hi: false, cta: "Contact sales", items: ["Everything in Pro", "Team members and roles", "Workspace audit exports", "Custom rotation policies", "Priority support"] },
];

const FAQ = [
  ["Can DevVault staff see my secrets?", "Secret values are encrypted with AES-256-GCM before they're stored, using a key kept outside the database. They're only decrypted for you, after a fresh MFA check."],
  ["Does the AI read my environment variables?", "Never. Secret values and database connection strings are excluded from every AI prompt — the assistant only sees sessions, tasks, docs, service names and commits."],
  ["Do I need a Google account for MFA?", "No. Any TOTP authenticator works, including Google Authenticator, Microsoft Authenticator, 1Password and Authy."],
  ["Can I change plans later?", "Yes. Upgrade or downgrade at any time; limits adjust at the start of the next cycle."],
  ["Which databases can I connect?", "Supabase, MongoDB (including Atlas) and any reachable PostgreSQL server. Connections are tested server-side and stored encrypted."],
];

const INTEGRATIONS: [BrandName, string][] = [
  ["github", "GitHub"],
  ["supabase", "Supabase"],
  ["postgresql", "PostgreSQL"],
  ["mongodb", "MongoDB"],
  ["gemini", "Gemini"],
  ["openai", "OpenAI"],
  ["claude", "Claude"],
];

const NAV = [
  ["Features", "#features"],
  ["Security", "#security"],
  ["How It Works", "#how"],
  ["Pricing", "#pricing"],
  ["FAQs", "#faq"],
];

const jak = "font-display";
const card = "rounded-[28px] bg-white shadow-[0_1px_2px_rgba(0,0,0,.04),0_18px_40px_rgba(0,0,0,.05)]";
const float = "rounded-[22px] bg-white shadow-[0_24px_50px_rgba(0,0,0,.12)] ring-1 ring-black/5";

/* ------------------------------------------------------------- Pieces */

function SectionHeading({ eyebrow, title, accent, sub, dark }: { eyebrow?: string; title: string; accent: string; sub?: string; dark?: boolean }) {
  return (
    <div className="mx-auto flex max-w-[820px] flex-col items-center gap-4 text-center">
      {eyebrow && (
        <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-medium ${dark ? "bg-white/8 text-white/80 ring-1 ring-white/10" : "bg-white text-coal ring-1 ring-black/6"}`}>
          <span className="h-2 w-2 rounded-full bg-lime ring-2 ring-lime/30" />
          {eyebrow}
        </span>
      )}
      <h2 className={`${jak} m-0 text-[clamp(32px,4.4vw,52px)] leading-[1.06] font-semibold tracking-[-0.045em] text-balance ${dark ? "text-white" : "text-coal"}`}>
        {title} {dark ? <span className="text-lime">{accent}</span> : <span className="bg-[linear-gradient(transparent_62%,var(--color-lime)_62%,var(--color-lime)_92%,transparent_92%)] px-1">{accent}</span>}
      </h2>
      {sub && <p className={`m-0 max-w-[560px] text-[17px] leading-relaxed text-pretty ${dark ? "text-white/60" : "text-smoke"}`}>{sub}</p>}
    </div>
  );
}

function HomeLogo({ variant, height = 34 }: { variant: "dark" | "light"; height?: number }) {
  return (
    <Link href="/" aria-label="DevVault home" className="inline-flex">
      <Logo variant={variant} height={height} />
    </Link>
  );
}

function SiteHeader() {
  return (
    <header className="sticky top-4 z-50 px-4 max-sm:top-3 max-sm:px-3">
      <div className="mx-auto flex h-[62px] max-w-[1200px] items-center gap-6 rounded-full bg-coal pr-2 pl-6 shadow-[0_14px_40px_rgba(0,0,0,.18)] max-sm:h-14 max-sm:pl-4">
        <div className="flex-1">
          <Link href="/" aria-label="DevVault home" className="inline-flex">
            <Image src="/logos/devvault-logo-light.svg" alt="DevVault" width={227} height={52} priority unoptimized className="h-[52px] w-auto max-sm:h-11" />
          </Link>
        </div>
        <nav aria-label="Site" className="flex gap-8 text-[14px] font-medium max-lg:hidden">
          {NAV.map(([t, href]) => (
            <a key={t} href={href} className="text-white/75 transition-colors hover:text-white">
              {t}
            </a>
          ))}
        </nav>
        <div className="flex flex-1 items-center justify-end gap-2">
          <Link href="/login" className="inline-flex h-[46px] items-center rounded-full border border-lime/70 px-6 text-[14px] font-medium text-white transition hover:bg-white/5 hover:text-white max-sm:hidden">
            Sign In
          </Link>
          <Link href="/signup" className="inline-flex h-[46px] items-center rounded-full bg-lime px-6 text-[14px] font-semibold whitespace-nowrap text-coal transition hover:bg-white hover:text-coal max-sm:h-10 max-sm:px-4 max-sm:text-[13px]">
            Create Account
          </Link>
          <details className="group relative lg:hidden">
            <summary aria-label="Menu" className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-white/20 text-white [&::-webkit-details-marker]:hidden">
              <Icon name="menu" className="group-open:hidden" />
              <Icon name="x" className="hidden group-open:block" />
            </summary>
            <nav aria-label="Site" className="absolute top-13 right-0 flex w-56 flex-col rounded-2xl bg-white p-2 shadow-[0_18px_40px_rgba(0,0,0,.15)] ring-1 ring-black/5">
              {NAV.map(([t, href]) => (
                <a key={t} href={href} className="rounded-xl px-3 py-2.5 font-medium text-coal hover:bg-paper hover:text-coal">
                  {t}
                </a>
              ))}
              <Link href="/login" className="rounded-xl px-3 py-2.5 font-medium text-coal hover:bg-paper hover:text-coal">
                Sign In
              </Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

function Avatar({ initials, bg, size = 34 }: { initials: string; bg: string; size?: number }) {
  return (
    <span className="flex flex-none items-center justify-center rounded-full text-[11px] font-bold text-coal ring-2 ring-white" style={{ width: size, height: size, background: bg }}>
      {initials}
    </span>
  );
}

function DashboardPreview() {
  return (
    <div className="rounded-[30px] bg-coal p-2.5 shadow-[0_40px_90px_rgba(0,0,0,.22)]">
      <div className="flex h-[520px] gap-2.5 overflow-hidden rounded-[22px] bg-[#F6F6F3] p-2.5 text-xs text-coal">
        <div className="flex w-[168px] flex-none flex-col gap-1 rounded-[16px] bg-white px-3 py-4 max-sm:hidden">
          <div className="px-1.5 pb-4">
            <Logo height={20} />
          </div>
          {(
            [
              ["home", "Dashboard"],
              ["folder", "Projects"],
              ["checkbox", "Tasks"],
              ["clock", "Sessions"],
              ["sparkles", "AI Assistant"],
              ["padlock", "Vault"],
              ["commit", "GitHub"],
            ] as [IconName, string][]
          ).map(([ic, t], i) => (
            <div key={t} className={`flex h-[32px] items-center gap-[9px] rounded-full px-3 ${i === 0 ? "bg-lime font-semibold" : "text-[#8A8A86]"}`}>
              <Icon name={ic} size={13} />
              {t}
            </div>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3.5 p-3">
          <div className="flex items-center justify-between gap-3">
            <div className={`${jak} text-[22px] font-semibold tracking-[-0.03em]`}>Welcome back, Ada 👋</div>
            <span className="flex items-center gap-2 rounded-full bg-white py-1 pr-3 pl-1 shadow-sm max-sm:hidden">
              <Avatar initials="AL" bg="#D4F94C" size={26} />
              <span className="flex flex-col leading-tight">
                <span className="text-[11px] font-semibold">Ada Lovelace</span>
                <span className="text-[9px] tracking-wide text-[#8A8A86]">OWNER</span>
              </span>
              <Icon name="chevronDown" size={12} className="text-[#8A8A86]" />
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 max-sm:grid-cols-1">
            {[
              ["Active projects", "12", "+2", "#22C55E", "#E3F8EA", "#15803D", [6, 9, 8, 13, 11, 16, 15, 20, 18, 24]],
              ["Hours this month", "31h 20m", "+12%", "#EC4899", "#FDE7F3", "#BE185D", [22, 18, 20, 14, 17, 12, 15, 10, 13, 8]],
              ["Secrets encrypted", "38 / 38", "100%", "#F59E0B", "#FEF3DC", "#B45309", [8, 12, 10, 14, 13, 17, 15, 19, 18, 22]],
            ].map(([l, v, delta, c, dbg, dfg, pts]) => (
              <div key={l as string} className="flex flex-col gap-1.5 rounded-[14px] bg-white p-3.5">
                <div className="flex items-center justify-between text-[11px] text-[#6B6B68]">
                  <span>{l as string}</span>
                  <Icon name="external" size={11} />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className={`${jak} text-[24px] font-semibold tracking-[-0.03em]`}>{v as string}</span>
                  <span className="rounded-full px-1.5 py-px text-[10px] font-semibold" style={{ background: dbg as string, color: dfg as string }}>
                    {delta as string}
                  </span>
                </div>
                <Spark points={pts as number[]} color={c as string} />
              </div>
            ))}
          </div>
          <div className="flex flex-1 flex-col gap-3 rounded-[14px] bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold">Work sessions over time</span>
              <span className="flex gap-1 text-[10px] text-[#8A8A86]">
                {["7D", "30D", "12W"].map((t, i) => (
                  <span key={t} className={`rounded-full px-2 py-0.5 ${i === 2 ? "bg-coal text-white" : "bg-paper"}`}>
                    {t}
                  </span>
                ))}
              </span>
            </div>
            <div className="flex flex-1 items-end justify-between gap-3 px-2">
              {[42, 58, 70, 52, 86, 64, 48, 74, 92, 60, 68, 80].map((h, i) => (
                <div key={i} className="relative flex h-full flex-1 flex-col items-center justify-end">
                  {(i === 4 || i === 8) && <span className="absolute -top-1 rounded-md bg-coal px-1.5 py-0.5 text-[9px] whitespace-nowrap text-white">{i === 4 ? "6h 10m" : "7h 42m"}</span>}
                  <span className="relative w-full max-w-[22px] rounded-full bg-grape-50" style={{ height: "78%" }}>
                    <span className="absolute inset-x-0 bottom-0 rounded-full" style={{ height: `${h}%`, background: i === 4 || i === 8 ? "#8B3DFF" : "#C9AEFF" }} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A floating card in the hero: the outer div tilts it, the inner one bobs. */
function Floating({ className, rotate, delay = "0s", children }: { className: string; rotate: number; delay?: string; children: React.ReactNode }) {
  return (
    <div aria-hidden="true" className={`absolute z-20 max-xl:hidden [@media(max-height:700px)]:hidden ${className}`} style={{ transform: `rotate(${rotate}deg)` }}>
      <div className="animate-float motion-reduce:animate-none" style={{ animationDelay: delay }}>
        {children}
      </div>
    </div>
  );
}

function BrandBadge({ name }: { name: BrandName }) {
  return (
    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-[0_10px_24px_rgba(0,0,0,.14)] ring-1 ring-black/5">
      <BrandLogo name={name} size={22} decorative />
    </span>
  );
}

/* ----------------------------------------------------------------- Page */

export default function Landing() {
  return (
    <div className="overflow-x-clip bg-paper pt-4 text-base text-coal max-sm:pt-3">
      <SmoothScroll />
      <SiteHeader />

      {/* HERO */}
      <section className="grid-bg relative [--grid-line:rgb(0_0_0/0.045)]">
        <div className="relative z-10 flex flex-col items-center gap-6 px-6 pt-[clamp(24px,4vh,44px)] text-center">
          <h1 className={`${jak} m-0 max-w-[900px] animate-rise text-[clamp(40px,6.2vw,76px)] leading-[1.02] font-semibold tracking-[-0.05em] text-balance motion-reduce:animate-none`} style={{ animationDelay: "60ms" }}>
            Every project you build, remembered and secured.
          </h1>
        </div>

        {/* Framed dashboard with floating, tilted cards around it */}
        <div className="relative z-10 mx-auto mt-[clamp(48px,8vh,80px)] w-full max-w-[1000px] px-6 max-sm:px-3">
          <div className="relative animate-rise motion-reduce:animate-none" style={{ animationDelay: "260ms" }}>
            <div className="h-[clamp(340px,56vh,480px)] overflow-hidden [mask-image:linear-gradient(to_bottom,#000_72%,transparent)]">
              <DashboardPreview />
            </div>

            <Floating className="-top-6 -left-14" rotate={-4}>
              <div className={`${float} flex items-center gap-2.5 rounded-full py-2 pr-4 pl-2`}>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-lime">
                  <Icon name="lock" size={13} strokeWidth={2.4} />
                </span>
                <span className={`${jak} text-[15px] font-semibold`}>+3 secrets encrypted</span>
              </div>
            </Floating>

            <Floating className="top-[104px] -left-24" rotate={-3} delay="-2s">
              <div className={`${float} flex items-center gap-3 rounded-2xl px-4 py-3`}>
                <BrandLogo name="github" size={28} decorative />
                <span className="flex flex-col text-left">
                  <span className="text-[14px] font-semibold">GitHub</span>
                  <span className="text-[12px] text-smoke">4 commits synced</span>
                </span>
              </div>
            </Floating>

            <Floating className="top-[210px] -left-28" rotate={-7} delay="-4s">
              <div className={`${float} flex w-[250px] flex-col gap-4 p-5 text-left`}>
                <div className="flex items-center gap-3">
                  <span className={`${jak} flex h-11 w-11 items-center justify-center rounded-full bg-lime text-[14px] font-bold`}>SF</span>
                  <span className="flex flex-col">
                    <span className={`${jak} text-[18px] font-semibold tracking-[-0.02em]`}>Storefront API</span>
                    <span className="text-[12px] text-smoke">Last session · 2h 14m</span>
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-black/6 pt-3">
                  <span className="flex items-center gap-2 text-[14px] font-medium">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-lime">
                      <Icon name="arrowRight" size={12} strokeWidth={2.6} />
                    </span>
                    Resume
                  </span>
                  <span className="font-mono text-[11px] text-smoke">SF-112</span>
                </div>
              </div>
            </Floating>

            <Floating className="-top-10 -right-20" rotate={6} delay="-3s">
              <div className="relative">
                <span className="absolute -top-4 -left-4 z-10">
                  <BrandBadge name="supabase" />
                </span>
                <div className={`${float} flex w-[200px] flex-col gap-3 p-4 text-left`}>
                  <span className="text-[13px] font-medium text-coal/80">Hours logged, last 6 months</span>
                  <div className="flex h-[108px] items-end justify-between gap-2">
                    {[
                      ["Jul", 62],
                      ["Aug", 88],
                      ["Sep", 40],
                      ["Oct", 72],
                      ["Nov", 64],
                      ["Dec", 34],
                    ].map(([m, h]) => (
                      <span key={m} className="flex flex-1 flex-col items-center gap-1.5">
                        <span className="relative h-[88px] w-full rounded-full bg-grape-50">
                          <span className="absolute inset-x-0 bottom-0 rounded-full bg-grape" style={{ height: `${h}%` }} />
                        </span>
                        <span className="text-[10px] text-smoke">{m}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Floating>

            <Floating className="top-[230px] -right-16" rotate={-2} delay="-1s">
              <div className="relative">
                <span className="absolute -right-4 -bottom-4 z-10">
                  <BrandBadge name="claude" />
                </span>
                <div className={`${float} flex w-[230px] flex-col gap-3 p-4 text-left`}>
                  <div className="flex">
                    <Avatar initials="AL" bg="#D4F94C" />
                    <span className="-ml-2.5">
                      <Avatar initials="JK" bg="#C9AEFF" />
                    </span>
                    <span className="-ml-2.5">
                      <Avatar initials="MR" bg="#FFD6A8" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-black/6 pt-3">
                    <span className="text-[15px] text-coal/80">Share with your team</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-lime">
                      <Icon name="send" size={12} strokeWidth={2.4} />
                    </span>
                  </div>
                </div>
              </div>
            </Floating>
          </div>
        </div>

        {/* Integrations — an endless left→right marquee */}
        <div className="relative z-20 px-6 pb-6 max-sm:px-3">
          <div className="group mx-auto flex max-w-[1200px] items-center gap-6 overflow-hidden rounded-full bg-white px-8 py-5 shadow-[0_12px_30px_rgba(0,0,0,.05)] ring-1 ring-black/5 max-md:rounded-3xl max-md:px-4">
            <span className="flex-none text-[13px] font-medium text-smoke max-md:hidden">Works with</span>
            <div className="min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
              <ul aria-label="Integrations" className="sr-only">
                {INTEGRATIONS.map(([key, name]) => (
                  <li key={key}>{name}</li>
                ))}
              </ul>
              {/* Two identical halves; shifting by -50% → 0 loops seamlessly */}
              <div aria-hidden className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
                {[0, 1].map((half) => (
                  <div key={half} className="flex shrink-0 items-center gap-12 pr-12 max-sm:gap-9 max-sm:pr-9">
                    {[...INTEGRATIONS, ...INTEGRATIONS].map(([key, name], i) => (
                      <span key={`${key}-${i}`} className={`${jak} inline-flex items-center gap-2.5 text-[16px] font-semibold whitespace-nowrap text-coal/80`}>
                        <BrandLogo name={key} size={24} decorative />
                        {name}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="mx-auto flex max-w-[1240px] flex-col gap-14 px-6 py-24 max-sm:px-3 max-sm:py-16">
        <SectionHeading eyebrow="Features" title="Everything you need to" accent="ship again" sub="One workspace for the context that usually lives in ten different tabs." />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-5">
          {FEATURES.map((f) => (
            <article key={f.title} className={`${card} group flex flex-col overflow-hidden p-2 transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_60px_rgba(0,0,0,.09)]`}>
              <div aria-hidden="true" className="flex h-[200px] items-center justify-center rounded-[22px] bg-paper p-6">
                <div className="flex w-full max-w-[290px] flex-col gap-2 rounded-2xl bg-white p-3.5 text-xs shadow-[0_14px_30px_rgba(0,0,0,.08)] transition duration-300 group-hover:scale-[1.03] group-hover:-rotate-1">
                  <span className="self-start rounded-full px-2.5 py-[3px] text-[10px] font-bold tracking-[.06em]" style={{ background: f.tag[0], color: f.tag[1] }}>
                    {f.tag[2]}
                  </span>
                  {f.rows.map(([a, b]) => (
                    <div key={a} className="flex justify-between gap-2.5 border-t border-black/5 pt-2">
                      <span className="truncate font-medium text-coal">{a}</span>
                      <span className="font-mono text-[11px] whitespace-nowrap text-smoke">{b}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2 px-5 pt-5 pb-5">
                <h3 className={`${jak} m-0 flex items-center gap-3 text-xl font-semibold tracking-[-0.03em]`}>
                  <span className="flex h-[48px] w-[48px] flex-none items-center justify-center rounded-full bg-paper transition duration-300 group-hover:-rotate-6 group-hover:bg-lime">
                    <FeatureArt name={f.art} size={34} />
                  </span>
                  {f.title}
                </h3>
                <p className="m-0 text-[15px] leading-relaxed text-smoke">{f.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* AI SPOTLIGHT */}
      <section className="px-6 max-sm:px-3">
        <div className={`${card} mx-auto flex max-w-[1240px] flex-wrap items-center gap-16 px-14 py-16 max-lg:gap-12 max-lg:px-8 max-sm:px-5 max-sm:py-10`}>
          <div className="flex flex-[1_1_420px] flex-col gap-5">
            <span className="inline-flex items-center gap-2 self-start rounded-full bg-grape-50 px-3.5 py-1.5 text-[13px] font-medium text-[#6B21D8]">
              <Icon name="sparkles" size={14} />
              AI project assistant
            </span>
            <h2 className={`${jak} m-0 text-[clamp(32px,4vw,48px)] leading-[1.06] font-semibold tracking-[-0.045em] text-balance`}>
              Ask “where did I stop?” <span className="text-smoke">and get a real answer.</span>
            </h2>
            <p className="m-0 text-[17px] leading-[1.65] text-smoke">DevVault retrieves only what&apos;s relevant from one project — sessions, tasks, docs and commits — and shows you exactly where each fact came from.</p>
            <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
              {AI_POINTS.map((p) => (
                <li key={p} className="flex items-start gap-3 text-coal">
                  <span className="mt-px flex h-6 w-6 flex-none items-center justify-center rounded-full bg-lime">
                    <Icon name="check" size={13} strokeWidth={3} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div aria-hidden="true" className="relative flex flex-[1_1_480px] flex-col gap-4 rounded-[24px] bg-paper p-6 text-sm max-sm:p-4">
            <div className="flex items-center gap-2.5 border-b border-black/6 pb-3.5">
              <span className={`${jak} flex h-8 w-8 items-center justify-center rounded-full bg-lime text-[11px] font-bold`}>SF</span>
              <span className="font-semibold">Storefront API</span>
              <span className="ml-auto rounded-full bg-white px-2.5 py-1 text-xs font-medium text-coal/70">Scoped to this project</span>
            </div>
            <div className="max-w-[80%] self-end rounded-[18px_18px_4px_18px] bg-coal px-4 py-3 text-white">Which APIs are done, and what&apos;s next?</div>
            <div className="flex flex-col gap-2.5 rounded-[18px] bg-white p-4">
              <span className="self-start rounded-full bg-paper px-2.5 py-[3px] text-[10px] font-bold tracking-[.06em] text-coal/70">FROM YOUR RECORDS</span>
              <span className="leading-relaxed">
                Completed: <strong>/auth</strong>, <strong>/products</strong>, <strong>/orders</strong> (idempotency in review). <span className="text-xs font-bold text-grape">[1] [2]</span>
              </span>
            </div>
            <div className="flex flex-col gap-2.5 rounded-[18px] bg-lime-50 p-4 ring-1 ring-lime">
              <span className="self-start rounded-full bg-lime px-2.5 py-[3px] text-[10px] font-bold tracking-[.06em]">SUGGESTION · NOT YET VERIFIED</span>
              <span className="leading-relaxed">
                Finish <strong>/refunds</strong> next — it&apos;s blocking QA for the v1.0 milestone.
              </span>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-white px-3 py-1">
                <b className="text-grape">1</b> Doc · API.md
              </span>
              <span className="rounded-full bg-white px-3 py-1">
                <b className="text-grape">2</b> Task · SF-112
              </span>
            </div>
            <div className="flex items-center gap-2.5 rounded-full bg-white py-1.5 pr-1.5 pl-4 text-smoke">
              <span className="flex-1">Ask about this project…</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime text-coal">
                <Icon name="send" size={14} />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECURITY */}
      <section id="security" className="px-6 py-24 max-sm:px-3 max-sm:py-16">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-stretch gap-14 rounded-[36px] bg-coal px-14 py-16 text-white max-lg:gap-10 max-lg:px-8 max-sm:px-5 max-sm:py-10">
          <div aria-hidden="true" className="flex flex-[1_1_420px] flex-col gap-2.5 rounded-[24px] bg-coal-2 p-6 text-[13px] ring-1 ring-coal-line max-sm:p-4">
            <div className="flex items-center justify-between pb-2">
              <span className={`${jak} text-base font-semibold`}>Vault audit log</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/10 px-2.5 py-1 text-xs text-lime">
                <span className="h-[7px] w-[7px] animate-pulse rounded-full bg-lime" />
                Live
              </span>
            </div>
            {AUDIT.map(([a, k, w, c]) => (
              <div key={k} className="flex flex-1 items-center gap-3 rounded-2xl bg-white/[.04] px-4 py-3 ring-1 ring-white/6">
                <span className="h-[9px] w-[9px] flex-none rounded-full" style={{ background: c }} />
                <span className="min-w-0 flex-1 truncate">
                  <strong className="font-semibold">{a}</strong> <span className="font-mono text-xs text-white/60">{k}</span>
                </span>
                <span className="text-xs whitespace-nowrap text-white/50">{w}</span>
              </div>
            ))}
          </div>
          <div className="@container flex flex-[1.2_1_480px] flex-col justify-center gap-6">
            <span className="inline-flex items-center gap-2 self-start rounded-full bg-white/8 px-3.5 py-1.5 text-[13px] font-medium text-white/80 ring-1 ring-white/10">
              <span className="h-2 w-2 rounded-full bg-lime" />
              Security by default
            </span>
            {/* Font scales with the column width (cqi) so the first line always fits on one line. */}
            <h2 className={`${jak} m-0 text-[clamp(28px,7cqi,48px)] leading-[1.06] font-semibold tracking-[-0.045em]`}>
              Built like a password manager,
              <br />
              <span className="text-lime">not a to-do app.</span>
            </h2>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-3">
              {SECURITY.map(([Ic, t, d]) => (
                <div key={t} className="flex flex-col gap-2 rounded-[20px] bg-white/[.04] p-4 ring-1 ring-white/8">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lime text-coal">
                    <Ic size={18} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <span className={`${jak} text-base font-semibold`}>{t}</span>
                  <span className="text-sm leading-normal text-white/60">{d}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HOW */}
      <section id="how" className="mx-auto flex max-w-[1240px] flex-col gap-14 px-6 pb-24 max-sm:px-3 max-sm:pb-16">
        <SectionHeading eyebrow="How it works" title="Up and running in" accent="four steps" sub="From sign-up to your first “where did I stop?” in a few minutes." />
        <div className="flex flex-wrap items-center gap-12">
          <div aria-hidden="true" className="relative flex flex-[1_1_460px] justify-center overflow-hidden rounded-[32px] bg-lime p-12 max-sm:p-5">
            <div className="flex w-full max-w-[400px] -rotate-2 flex-col gap-3.5 rounded-[24px] bg-white p-6 text-[13px] shadow-[0_24px_50px_rgba(0,0,0,.12)]">
              <div className="flex items-center gap-3">
                <span className={`${jak} flex h-[44px] w-[44px] items-center justify-center rounded-full bg-coal font-bold text-lime`}>SF</span>
                <div>
                  <div className="text-[15px] font-semibold">Storefront API</div>
                  <div className="text-smoke">Next.js · Mongoose · MongoDB</div>
                </div>
                <span className="ml-auto rounded-full bg-lime px-2.5 py-1 text-[11px] font-bold">Active</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[["Progress", "68%"], ["Open tasks", "7"], ["Secrets", "6"]].map(([l, v]) => (
                  <div key={l} className="rounded-2xl bg-paper p-3">
                    <div className="text-[11px] text-smoke">{l}</div>
                    <div className={`${jak} text-[18px] font-semibold`}>{v}</div>
                  </div>
                ))}
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-grape-50">
                <div className="h-2 w-[68%] rounded-full bg-grape" />
              </div>
              <div className="rounded-2xl bg-paper p-3 leading-normal">
                <strong>Next step:</strong> store processed webhook IDs before issuing refunds.
              </div>
            </div>
          </div>
          <ol className="m-0 flex flex-[1_1_420px] list-none flex-col gap-3 p-0">
            {STEPS.map(([t, d], i) => (
              <li key={t} className={`${card} flex items-start gap-[18px] rounded-[24px] p-5`}>
                <span className={`${jak} flex h-[46px] w-[46px] flex-none items-center justify-center rounded-full text-lg font-semibold ${i === 0 ? "bg-lime text-coal" : "bg-coal text-lime"}`}>{i + 1}</span>
                <div className="flex flex-col gap-1 pt-0.5">
                  <h3 className={`${jak} m-0 text-[19px] font-semibold tracking-[-0.02em]`}>{t}</h3>
                  <p className="m-0 text-[15px] leading-relaxed text-smoke">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* BEFORE / AFTER */}
      <section className="mx-auto flex max-w-[1240px] flex-col gap-12 px-6 pb-24 max-sm:px-3 max-sm:pb-16">
        <SectionHeading eyebrow="The project switch" title="Your day," accent="before and after" sub="Same project, same developer. Very different first hour." />
        <div className={`${card} overflow-x-auto p-2`}>
          <div className="grid min-w-[860px] grid-cols-[200px_minmax(0,1fr)_minmax(0,1fr)] overflow-hidden rounded-[22px]">
            <div className="flex items-center border-b border-black/6 px-6 py-4">
              <span className="text-xs font-semibold tracking-[.08em] text-smoke uppercase">When you switch back</span>
            </div>
            <div className="flex items-center gap-3 border-b border-l border-black/6 px-6 py-4">
              <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-paper text-smoke">
                <Icon name="board" size={16} />
              </span>
              <div className="flex flex-col">
                <span className={`${jak} text-[17px] font-semibold text-coal/70`}>Without DevVault</span>
                <span className="text-[13px] text-smoke">Ten tabs and a fuzzy memory</span>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-t-[18px] bg-coal px-6 py-4 text-white">
              <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-lime text-coal">
                <Icon name="lock" size={16} strokeWidth={2.2} />
              </span>
              <div className="flex flex-col">
                <span className={`${jak} text-[17px] font-semibold`}>With DevVault</span>
                <span className="text-[13px] text-white/60">One workspace that remembers</span>
              </div>
            </div>
            {COMPARE.map(([topic, before, after, feature], i) => (
              <div key={topic} className="contents">
                <div className="flex items-center gap-2.5 border-b border-black/6 px-6 py-4">
                  <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-paper font-mono text-[11px] font-semibold">0{i + 1}</span>
                  <span className={`${jak} text-[15px] font-semibold`}>{topic}</span>
                </div>
                <div className="flex items-start gap-2.5 border-b border-l border-black/6 px-6 py-4">
                  <span className="mt-0.5 flex h-4.5 w-4.5 flex-none items-center justify-center rounded-full bg-danger-50 text-danger">
                    <Icon name="x" size={9} strokeWidth={3.2} />
                  </span>
                  <span className="text-sm leading-normal text-smoke">{before}</span>
                </div>
                <div className="flex items-start gap-2.5 border-b border-black/6 bg-lime-50 px-6 py-4">
                  <span className="mt-0.5 flex h-4.5 w-4.5 flex-none items-center justify-center rounded-full bg-coal text-lime">
                    <Icon name="check" size={10} strokeWidth={3.2} />
                  </span>
                  <span className="text-sm leading-normal font-medium">
                    {after}{" "}
                    <span className="ml-0.5 inline-block rounded-full bg-lime px-2 align-[1px] text-[11px] leading-5 font-semibold whitespace-nowrap">{feature}</span>
                  </span>
                </div>
              </div>
            ))}
            <div className="flex items-center px-6 py-5">
              <span className={`${jak} text-base font-semibold`}>The result</span>
            </div>
            <div className="flex flex-col gap-2 border-l border-black/6 px-6 py-5">
              <span className={`${jak} text-lg font-semibold tracking-[-0.02em] text-danger`}>The first hour, gone</span>
              <div className="flex flex-wrap gap-1.5">
                {["slack", "notes.txt", ".env.local", "git log", "your memory"].map((t) => (
                  <span key={t} className="rounded-full border border-dashed border-black/20 px-2.5 py-0.5 font-mono text-[11px] text-smoke">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-b-[18px] bg-coal px-6 py-5 text-white">
              <span className={`${jak} text-lg font-semibold tracking-[-0.02em] text-lime`}>Back to coding in minutes</span>
              <Link href="/signup" className="inline-flex h-10 items-center gap-2 rounded-full bg-lime px-4 text-[13px] font-semibold text-coal transition hover:bg-white hover:text-coal">
                Try it on your next switch
                <Icon name="arrowRight" size={14} strokeWidth={2.4} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* PERSONAS */}
      <section className="mx-auto flex max-w-[1240px] flex-col gap-14 px-6 pb-24 max-sm:px-3 max-sm:pb-16">
        <SectionHeading eyebrow="Who it's for" title="Made for" accent="how you build" sub="Whether it's one side project or a dozen client repos." />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-5">
          {PERSONAS.map((p) => (
            <article key={p.title} className={`${card} group flex flex-col overflow-hidden p-2 transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_60px_rgba(0,0,0,.09)]`}>
              <div className="relative h-[220px] overflow-hidden rounded-[22px] bg-paper">
                <Image
                  src={p.img}
                  alt={p.alt}
                  fill
                  sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 400px"
                  className="object-cover transition duration-700 group-hover:scale-105"
                  style={{ objectPosition: p.pos }}
                />
                <span className={`absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${p.planStyle}`}>{p.plan}</span>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5">
                <h3 className={`${jak} m-0 text-[22px] font-semibold tracking-[-0.03em]`}>{p.title}</h3>
                <p className="m-0 text-[15px] leading-relaxed text-smoke">{p.body}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  {p.tags.map((g) => (
                    <span key={g} className="rounded-full bg-paper px-3 py-[5px] text-[13px] font-medium">
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="mx-auto flex max-w-[1240px] flex-col items-center gap-14 px-6 pb-24 max-sm:px-3 max-sm:pb-16">
        <SectionHeading eyebrow="Pricing" title="Simple, flat" accent="monthly pricing" sub="Start free. Upgrade when your projects do." />
        <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] items-stretch gap-5">
          {PLANS.map((p) => (
            <article key={p.name} className={`relative flex flex-col gap-5 rounded-[28px] p-8 max-sm:p-6 ${p.hi ? "bg-coal text-white shadow-[0_30px_70px_rgba(0,0,0,.25)] lg:-my-3 lg:py-11" : card}`}>
              <div className="flex items-center justify-between">
                <h3 className={`${jak} m-0 text-xl font-semibold`}>{p.name}</h3>
                {p.hi && <span className="rounded-full bg-lime px-3 py-1 text-xs font-semibold text-coal">Most popular</span>}
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className={`${jak} text-[56px] leading-none font-semibold tracking-[-0.05em]`}>{p.price}</span>
                <span className={`text-sm ${p.hi ? "text-white/55" : "text-smoke"}`}>{p.per}</span>
              </div>
              <p className={`m-0 text-[15px] leading-normal ${p.hi ? "text-white/65" : "text-smoke"}`}>{p.blurb}</p>
              <div className={`h-px ${p.hi ? "bg-white/10" : "bg-black/6"}`} />
              <ul className="m-0 flex flex-1 list-none flex-col gap-3 p-0 text-sm">
                {p.items.map((i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className={`mt-px flex h-5 w-5 flex-none items-center justify-center rounded-full ${p.hi ? "bg-lime text-coal" : "bg-paper text-coal"}`}>
                      <Icon name="check" size={12} strokeWidth={3} />
                    </span>
                    {i}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className={`flex h-12 items-center justify-center rounded-full text-[15px] font-semibold transition ${p.hi ? "bg-lime text-coal hover:bg-white hover:text-coal" : "border border-coal text-coal hover:bg-coal hover:text-white"}`}
              >
                {p.cta}
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto flex max-w-[860px] flex-col gap-12 px-6 pb-24 max-sm:px-3 max-sm:pb-16">
        <SectionHeading eyebrow="FAQ" title="Frequently asked" accent="questions" sub="Everything you want to know before trusting us with your projects." />
        <div className="flex flex-col gap-3">
          {FAQ.map(([q, a], i) => (
            <details key={q} open={i === 0} className="group rounded-[22px] bg-white ring-1 ring-black/5 transition open:shadow-[0_14px_34px_rgba(0,0,0,.06)]">
              <summary className={`${jak} flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-[17px] font-semibold tracking-[-0.01em] [&::-webkit-details-marker]:hidden`}>
                {q}
                <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-paper transition duration-300 group-open:rotate-45 group-open:bg-lime">
                  <Icon name="plus" size={16} strokeWidth={2.4} />
                </span>
              </summary>
              <p className="m-0 px-6 pb-6 text-[15px] leading-[1.65] text-smoke">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-6 max-sm:px-3">
        <div className="relative mx-auto flex max-w-[1240px] flex-col items-center gap-5 overflow-hidden rounded-[36px] bg-lime px-10 py-20 text-center max-sm:px-5 max-sm:py-14">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(0,0,0,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,.06)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,#000_10%,transparent_75%)]" />
          <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-coal text-lime shadow-[0_12px_30px_rgba(0,0,0,.18)]">
            <Icon name="lock" size={24} strokeWidth={2.2} />
          </span>
          <h2 className={`${jak} relative m-0 max-w-[760px] text-[clamp(32px,4.8vw,58px)] leading-[1.04] font-semibold tracking-[-0.05em] text-balance`}>Ready to stop losing context?</h2>
          <p className="relative m-0 text-lg text-coal/70">Free plan forever. No credit card required.</p>
          <div className="relative flex flex-wrap justify-center gap-3">
            <Link href="/signup" className="inline-flex h-[52px] items-center gap-2.5 rounded-full bg-coal px-8 text-[15px] font-medium text-white transition hover:-translate-y-px hover:bg-black hover:text-white">
              Get Started
              <Icon name="arrowRight" size={16} strokeWidth={2.2} />
            </Link>
            <Link href="/login" className="inline-flex h-[52px] items-center rounded-full border border-coal px-8 text-[15px] font-medium text-coal transition hover:bg-coal hover:text-white">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="px-6 pb-6 max-sm:px-3">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-12 overflow-hidden rounded-[36px] bg-coal px-12 pt-14 text-white/60 max-sm:px-6">
          <div className="flex flex-wrap gap-12">
            <div className="flex flex-[2_1_300px] flex-col gap-3.5">
              <HomeLogo variant="light" />
              <p className="m-0 max-w-[320px] text-[15px] leading-relaxed">AI-powered developer workspace and project memory.</p>
            </div>
            {[
              ["Product", [["Features", "#features"], ["How It Works", "#how"], ["Pricing", "#pricing"]]],
              ["Resources", [["FAQ", "#faq"], ["Security", "#security"]]],
              ["Account", [["Create account", "/signup"], ["Sign in", "/login"]]],
            ].map(([h, links]) => (
              <div key={h as string} className="flex flex-[1_1_150px] flex-col gap-3 text-[15px]">
                <span className="font-semibold text-white">{h as string}</span>
                {(links as string[][]).map(([t, href]) => (
                  <a key={t} href={href} className="text-white/60 hover:text-lime">
                    {t}
                  </a>
                ))}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-between gap-3 border-t border-white/10 pt-6 text-sm">
            <span>© {new Date().getFullYear()} DevVault. All rights reserved.</span>
            <span>Built for developers who switch projects often.</span>
          </div>
          <div aria-hidden="true" className={`${jak} -mb-[0.2em] text-center text-[clamp(96px,18vw,250px)] leading-[0.8] font-semibold tracking-[-0.07em] text-[#1E1E1E] select-none`}>
            devvault
          </div>
        </div>
      </footer>
    </div>
  );
}
