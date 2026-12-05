"use client";

import { useEffect, useId, useRef } from "react";
import { Icon } from "./icons";
import { cn } from "@/lib/format";

export type ApiError = Error & { code?: string; status?: number; field?: string; fields?: Record<string, string> };

/** JSON fetch helper for the app's API. Throws an Error carrying `code` and `status`. */
export async function api<T = unknown>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { ...(init?.json !== undefined ? { "Content-Type": "application/json" } : {}), ...init?.headers },
    body: init?.json !== undefined ? JSON.stringify(init.json) : init?.body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`) as ApiError;
    err.code = data.code;
    err.status = res.status;
    err.field = data.field;
    err.fields = data.fields;
    throw err;
  }
  return data as T;
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  width = 520,
  icon,
  description,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  width?: number;
  /** Optional icon tile shown next to the title (e.g. confirmation dialogs). */
  icon?: React.ReactNode;
  /** Optional line under the title. */
  description?: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby={titleId}
      className="m-auto max-h-[90vh] w-[calc(100%-32px)] overflow-hidden rounded-[22px] border border-[#ecece8] bg-white p-0 text-ink shadow-[0_30px_80px_-20px_rgba(17,17,17,.45)] backdrop:bg-coal/45 backdrop:backdrop-blur-[3px] open:animate-[dv-pop_.2s_cubic-bezier(.2,.8,.2,1)] backdrop:animate-[dv-fade_.2s_ease-out]"
      style={{ maxWidth: width }}
    >
      {open && (
        <div className="flex max-h-[90vh] flex-col">
          <div className="flex items-start gap-3.5 px-6 pt-6 pb-1">
            {icon && <span className="flex h-11 w-11 flex-none items-center justify-center rounded-[14px] bg-lime text-coal">{icon}</span>}
            <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
              <h2 id={titleId} className="m-0 font-display text-[19px] leading-snug font-extrabold tracking-[-0.02em] text-coal">
                {title}
              </h2>
              {description && <p className="m-0 text-[13.5px] leading-relaxed text-muted">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mt-1 -mr-1.5 inline-flex h-8 w-8 flex-none items-center justify-center rounded-full text-[#8A8A86] transition hover:bg-paper hover:text-coal"
            >
              <Icon name="x" size={15} strokeWidth={2.4} />
            </button>
          </div>
          {children ? <div className="flex flex-col gap-4 overflow-y-auto px-6 pt-4 pb-6">{children}</div> : <div className="h-5" />}
          {footer && <div className="flex flex-wrap justify-end gap-2.5 border-t border-[#f0f0ec] bg-[#fafaf8] px-6 py-4">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

export function Drawer({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex animate-[dv-fade_.2s_ease-out] justify-end bg-coal/45 backdrop-blur-[3px]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="m-2 flex w-[460px] max-w-[calc(100%-16px)] animate-[dv-slide-in_.25s_cubic-bezier(.2,.8,.2,1)] flex-col overflow-hidden rounded-[22px] bg-white shadow-[0_30px_80px_-20px_rgba(17,17,17,.45)]"
      >
        <div className="flex items-center gap-2.5 px-6 pt-6 pb-4">
          <h2 className="m-0 flex-1 font-display text-[19px] font-extrabold tracking-[-0.02em] text-coal">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#8A8A86] transition hover:bg-paper hover:text-coal">
            <Icon name="x" size={15} strokeWidth={2.4} />
          </button>
        </div>
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 pb-6">{children}</div>
        {footer && <div className="flex justify-end gap-2.5 border-t border-[#f0f0ec] bg-[#fafaf8] px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function Field({ label, htmlFor, hint, children, className }: { label: string; htmlFor?: string; hint?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="label">
        {label}
      </label>
      {children}
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </div>
  );
}

export function ErrorNote({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <div role="alert" className="flex items-start gap-2 rounded-[9px] bg-danger-50 px-3 py-2.5 text-[13px] text-danger">
      <Icon name="alert" size={15} className="mt-px" />
      <span>{children}</span>
    </div>
  );
}

export function Spinner({ size = 14 }: { size?: number }) {
  return <span aria-hidden="true" className="inline-block animate-spin rounded-full border-2 border-current border-t-transparent" style={{ width: size, height: size }} />;
}

export function Dot({ color, size = 10, radius = 3 }: { color: string; size?: number; radius?: number }) {
  return <span aria-hidden="true" style={{ width: size, height: size, borderRadius: radius, background: color, flex: "none", display: "inline-block" }} />;
}

/** 6-box numeric code input (paste-aware). */
export function CodeInput({ value, onChange, autoFocus, label = "Digit", invalid, describedBy }: { value: string; onChange: (v: string) => void; autoFocus?: boolean; label?: string; invalid?: boolean; describedBy?: string }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? "");
  const set = (i: number, raw: string) => {
    const clean = raw.replace(/\D/g, "");
    if (clean.length > 1) {
      const next = (value.slice(0, i) + clean).slice(0, 6);
      onChange(next);
      refs.current[Math.min(next.length, 5)]?.focus();
      return;
    }
    const arr = digits.slice();
    arr[i] = clean;
    const next = arr.join("").slice(0, 6);
    onChange(next);
    if (clean && i < 5) refs.current[i + 1]?.focus();
  };
  return (
    <div className="flex items-center gap-2.5 max-[420px]:gap-1.5">
      {digits.map((d, i) => (
        <span key={i} className="contents">
          <input
            ref={(el) => {
              refs.current[i] = el;
            }}
            aria-label={`${label} ${i + 1}`}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            autoFocus={autoFocus && i === 0}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            value={d}
            onChange={(e) => set(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !d && i > 0) refs.current[i - 1]?.focus();
            }}
            onPaste={(e) => {
              e.preventDefault();
              set(i, e.clipboardData.getData("text"));
            }}
            onFocus={(e) => e.target.select()}
            className={cn(
              // Filled grey tiles; the focused tile turns white with a dark outline (caret visible).
              "h-14 w-14 min-w-0 rounded-[14px] border-2 text-center font-display text-[22px] font-semibold text-[#111] caret-[#111] transition outline-none focus-visible:outline-none max-[420px]:h-12 max-[420px]:w-11",
              invalid
                ? "border-danger-500/60 bg-danger-50 focus:border-danger-500 focus:bg-white"
                : "border-transparent bg-[#f1f2ee] hover:bg-[#e9eae5] focus:border-[#111] focus:bg-white"
            )}
          />
        </span>
      ))}
    </div>
  );
}
