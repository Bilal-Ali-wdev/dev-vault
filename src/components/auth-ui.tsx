import { CircleAlert, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/format";

/** Title block shared by the auth and onboarding screens. */
export function AuthHeading({ icon: I, title, children }: { icon?: LucideIcon; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      {I && (
        <span className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-lime text-coal shadow-[0_8px_20px_-10px_rgba(120,160,0,.7)]">
          <I size={22} strokeWidth={2} />
        </span>
      )}
      <div className="flex flex-col gap-2">
        <h1 className="m-0 font-display text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-coal">{title}</h1>
        {children && <div className="m-0 text-[14.5px] leading-relaxed text-muted">{children}</div>}
      </div>
    </div>
  );
}

/** Text input with a leading icon and an optional trailing control (e.g. show/hide). */
export function IconInput({
  icon: I,
  trailing,
  invalid,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { icon: LucideIcon; trailing?: React.ReactNode; invalid?: boolean }) {
  const errorId = invalid && props.id ? `${props.id}-error` : undefined;
  return (
    <div
      className={cn(
        "group flex h-11 items-center gap-2.5 rounded-[10px] border bg-white pr-1 pl-3.5 transition",
        invalid
          ? "border-danger-500 focus-within:shadow-[0_0_0_4px_var(--color-danger-50)]"
          : "border-field hover:border-[#bcc4ce] focus-within:border-brand-500 focus-within:shadow-[0_0_0_4px_var(--color-brand-50)]",
        className,
      )}
    >
      <I size={16} className={cn("flex-none transition", invalid ? "text-danger-500" : "text-faint group-focus-within:text-brand")} aria-hidden="true" />
      <input aria-invalid={invalid || undefined} aria-describedby={errorId} {...props} className="h-full min-w-0 flex-1 border-0 bg-transparent text-sm text-ink outline-none placeholder:text-faint" />
      {trailing}
    </div>
  );
}

const STRENGTH_BAR = ["bg-line", "bg-danger-500", "bg-orange", "bg-brand-500", "bg-success-500"];
const STRENGTH_LABEL = ["", "Weak", "Fair", "Good", "Strong"];

/** 4-segment strength bar; `score` is 0–4 (see passwordScore). */
export function PasswordStrength({ password, score }: { password: string; score: number }) {
  return (
    <div className="mt-1.5 flex items-center gap-3" aria-hidden="true">
      <div className="grid flex-1 grid-cols-4 gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={cn("h-1 rounded-full transition-colors", i < score ? STRENGTH_BAR[score] : "bg-line")} />
        ))}
      </div>
      <span className="w-12 text-right text-xs font-semibold text-ink-3">{password ? STRENGTH_LABEL[score] || "Weak" : ""}</span>
    </div>
  );
}

export function RevealButton({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? "Hide password" : "Show password"}
      className="inline-flex h-9 flex-none items-center justify-center rounded-[7px] px-2.5 text-xs font-semibold text-muted transition hover:bg-chip hover:text-ink"
    >
      {shown ? "Hide" : "Show"}
    </button>
  );
}

/** Inline message shown directly under the input it belongs to. Give it the id `${inputId}-error`. */
export function FieldError({ id, children }: { id?: string; children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="m-0 mt-0.5 flex animate-rise items-start gap-1.5 text-[12.5px] leading-snug font-medium text-danger [animation-duration:.25s]">
      <CircleAlert size={14} className="mt-px flex-none" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/** Errors that belong to no single field (rate limits, network, server). Shown next to the submit button. */
export function FormError({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <div role="alert" className="flex animate-rise items-start gap-2.5 rounded-[10px] border border-danger-500/25 bg-danger-50 px-3.5 py-3 text-[13px] leading-snug text-danger [animation-duration:.25s]">
      <CircleAlert size={16} className="mt-px flex-none" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function emailError(v: string) {
  const s = v.trim();
  if (!s) return "Enter your email address.";
  if (!EMAIL_RE.test(s)) return "Enter a valid email address, like name@company.com.";
}

/** "Network error" etc. read better than the raw fetch message. */
export function friendlyMessage(e: unknown) {
  const err = e as { message?: string; status?: number };
  if (err instanceof TypeError || !err.status) return "We couldn't reach the server. Check your connection and try again.";
  if (err.status >= 500) return "Something went wrong on our side. Please try again in a moment.";
  return err.message || "Something went wrong. Please try again.";
}
