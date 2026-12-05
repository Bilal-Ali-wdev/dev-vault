"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./icons";
import { useAnchoredPopover } from "./popover";
import { cn } from "@/lib/format";

/* Custom date picker that replaces <input type="date">.
 *
 * Value in and out is a "YYYY-MM-DD" string ("" = no date), the same as the native input,
 * so it drops into existing state unchanged. Dates are handled as local calendar days, never
 * converted through UTC, so a picked day can't shift by one in another time zone.
 *
 * Keyboard (in the calendar): ←/→ day, ↑/↓ week, Home/End start/end of week,
 * PageUp/PageDown month (with Shift: year), Enter/Space pick, Esc close.
 * Clicking the month title switches to a month grid for jumping far ahead.
 */

type Size = "md" | "compact" | "sm";

const TRIGGER: Record<Size, string> = {
  md: "h-[42px] rounded-[9px] px-3 text-sm",
  compact: "h-10 rounded-lg px-3 text-sm",
  sm: "h-[38px] rounded-lg px-2.5 text-[13px]",
};

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* ----------------------------------------------------------- date helpers */

function parse(v: string | null | undefined): Date | null {
  const m = v?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return Number.isNaN(d.getTime()) ? null : d;
}

function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function addDays(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/** Same day-of-month n months later, clamped to the month's last day (Jan 31 + 1 → Feb 28). */
function addMonths(d: Date, n: number) {
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last));
}

function sameDay(a: Date | null, b: Date | null) {
  return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function today() {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}

const longFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const fullFmt = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
const monthFmt = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });

/* -------------------------------------------------------------- component */

export function DatePicker({
  value,
  onChange,
  id,
  size = "md",
  placeholder = "Pick a date",
  min,
  max,
  clearable = true,
  className,
  disabled,
  "aria-label": ariaLabel,
}: {
  /** "YYYY-MM-DD", or "" / null for no date. */
  value: string | null | undefined;
  /** Receives "YYYY-MM-DD", or "" when cleared. */
  onChange: (value: string) => void;
  id?: string;
  size?: Size;
  placeholder?: string;
  /** Earliest pickable day, "YYYY-MM-DD". */
  min?: string;
  /** Latest pickable day, "YYYY-MM-DD". */
  max?: string;
  clearable?: boolean;
  className?: string;
  disabled?: boolean;
  "aria-label"?: string;
}) {
  const selected = parse(value);
  const minD = parse(min);
  const maxD = parse(max);
  const outOfRange = (d: Date) => (minD && d < minD) || (maxD && d > maxD);

  const autoId = useId();
  const triggerId = id ?? `date-${autoId}`;
  const titleId = `${triggerId}-title`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"days" | "months">("days");
  const [cursor, setCursor] = useState<Date>(() => selected ?? today());
  const { host, pos } = useAnchoredPopover({ open, triggerRef, panelRef, onDismiss: () => setOpen(false), width: 296, maxHeight: 420, needBelow: 360 });

  const openPanel = () => {
    if (disabled) return;
    setCursor(selected ?? today());
    setView("days");
    setOpen(true);
  };

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  const pick = (d: Date) => {
    if (outOfRange(d)) return;
    onChange(iso(d));
    close();
  };

  // Move keyboard focus to the cursor day (or month) whenever it changes while open.
  useEffect(() => {
    if (!open || !pos) return;
    const key = view === "days" ? iso(cursor) : `m-${cursor.getMonth()}`;
    panelRef.current?.querySelector<HTMLElement>(`[data-key="${key}"]`)?.focus();
  }, [open, pos, cursor, view]);

  const onGridKey = (e: React.KeyboardEvent) => {
    const moves: Record<string, () => Date> =
      view === "days"
        ? {
            ArrowLeft: () => addDays(cursor, -1),
            ArrowRight: () => addDays(cursor, 1),
            ArrowUp: () => addDays(cursor, -7),
            ArrowDown: () => addDays(cursor, 7),
            Home: () => addDays(cursor, -cursor.getDay()),
            End: () => addDays(cursor, 6 - cursor.getDay()),
            PageUp: () => addMonths(cursor, e.shiftKey ? -12 : -1),
            PageDown: () => addMonths(cursor, e.shiftKey ? 12 : 1),
          }
        : {
            ArrowLeft: () => addMonths(cursor, -1),
            ArrowRight: () => addMonths(cursor, 1),
            ArrowUp: () => addMonths(cursor, -3),
            ArrowDown: () => addMonths(cursor, 3),
            PageUp: () => addMonths(cursor, -12),
            PageDown: () => addMonths(cursor, 12),
          };
    if (moves[e.key]) {
      e.preventDefault();
      setCursor(moves[e.key]());
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (view === "days") pick(cursor);
      else setView("days");
    }
  };

  const onPanelKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      // Stop the surrounding <dialog> / drawer from closing too.
      e.preventDefault();
      e.stopPropagation();
      if (view === "months") setView("days");
      else close();
    }
  };

  // Close when focus leaves both the trigger and the panel (e.g. Tab out).
  const onPanelBlur = (e: React.FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (next && !panelRef.current?.contains(next) && !triggerRef.current?.contains(next)) setOpen(false);
  };

  /* --- day grid: 6 weeks starting on the Sunday on/before the 1st */
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const gridStart = addDays(first, -first.getDay());
  const days = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const now = today();

  const navBtn = "inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-2 transition hover:bg-canvas disabled:opacity-40";

  const showClear = clearable && !!selected && !disabled;

  return (
    <div className="relative w-full">
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => (open ? close() : openPanel())}
        onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            openPanel();
          }
        }}
        className={cn(
          "inline-flex w-full items-center gap-2 border border-field bg-white text-left text-ink outline-none transition",
          "hover:border-[#C3CAD3] focus-visible:border-brand-500 focus-visible:shadow-[0_0_0_3px_var(--color-brand-50)]",
          "disabled:cursor-not-allowed disabled:opacity-60",
          open && "border-brand-500 shadow-[0_0_0_3px_var(--color-brand-50)]",
          TRIGGER[size],
          showClear && "pr-9",
          className
        )}
      >
        <Icon name="calendar" size={15} className="flex-none text-muted" />
        <span className={cn("min-w-0 flex-1 truncate", !selected && "text-faint")}>
          {selected ? longFmt.format(selected) : placeholder}
          {selected && <span className="sr-only-x">, {fullFmt.format(selected)}</span>}
        </span>
        {!showClear && <Icon name="chevronDown" size={14} className={cn("flex-none text-muted transition-transform duration-200", open && "rotate-180")} />}
      </button>
      {/* Sibling, not nested: a button inside a button is invalid HTML. */}
      {showClear && (
        <button
          type="button"
          aria-label="Clear date"
          onClick={() => {
            onChange("");
            triggerRef.current?.focus();
          }}
          className="absolute top-1/2 right-2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-muted transition hover:bg-chip hover:text-ink"
        >
          <Icon name="x" size={12} strokeWidth={2.4} />
        </button>
      )}

      {host &&
        pos &&
        createPortal(
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="false"
            aria-labelledby={titleId}
            onKeyDown={onPanelKey}
            onBlur={onPanelBlur}
            className="fixed z-[70] flex flex-col gap-2 overflow-y-auto rounded-2xl border border-line bg-white p-3 text-ink shadow-[0_16px_40px_rgba(15,23,42,.14),0_2px_6px_rgba(15,23,42,.06)] animate-select-in motion-reduce:animate-none"
            style={{ left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom, maxHeight: pos.maxHeight }}
          >
            {/* Header: month title (toggles month grid) + prev/next */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                id={titleId}
                onClick={() => setView(view === "days" ? "months" : "days")}
                aria-label={view === "days" ? `${monthFmt.format(cursor)}, choose month` : `${cursor.getFullYear()}, back to days`}
                className="inline-flex h-8 flex-1 items-center gap-1 rounded-lg px-2 text-left text-sm font-semibold transition hover:bg-canvas"
              >
                {view === "days" ? monthFmt.format(cursor) : cursor.getFullYear()}
                <Icon name="chevronDown" size={13} className={cn("text-muted transition-transform", view === "months" && "rotate-180")} />
              </button>
              <button type="button" aria-label={view === "days" ? "Previous month" : "Previous year"} onClick={() => setCursor(addMonths(cursor, view === "days" ? -1 : -12))} className={navBtn}>
                <Icon name="chevronLeft" size={15} />
              </button>
              <button type="button" aria-label={view === "days" ? "Next month" : "Next year"} onClick={() => setCursor(addMonths(cursor, view === "days" ? 1 : 12))} className={navBtn}>
                <Icon name="chevronRight" size={15} />
              </button>
            </div>

            {view === "days" ? (
              <div role="grid" aria-labelledby={titleId} onKeyDown={onGridKey} className="flex flex-col gap-0.5">
                <div role="row" className="grid grid-cols-7">
                  {WEEKDAYS.map((w) => (
                    <span key={w} role="columnheader" className="flex h-7 items-center justify-center text-[11px] font-semibold text-muted">
                      {w}
                    </span>
                  ))}
                </div>
                {Array.from({ length: 6 }, (_, r) => (
                  <div key={r} role="row" className="grid grid-cols-7 gap-0.5">
                    {days.slice(r * 7, r * 7 + 7).map((d) => {
                      const inMonth = d.getMonth() === cursor.getMonth();
                      const isSel = sameDay(d, selected);
                      const isToday = sameDay(d, now);
                      const isCursor = sameDay(d, cursor);
                      const off = outOfRange(d);
                      return (
                        <span key={iso(d)} role="gridcell" aria-selected={isSel}>
                          <button
                            type="button"
                            data-key={iso(d)}
                            tabIndex={isCursor ? 0 : -1}
                            disabled={!!off}
                            aria-label={fullFmt.format(d)}
                            aria-current={isToday ? "date" : undefined}
                            onClick={() => pick(d)}
                            className={cn(
                              "relative flex h-9 w-full items-center justify-center rounded-lg text-[13px] tabular-nums outline-none transition",
                              "focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1",
                              isSel ? "bg-brand font-semibold text-white hover:bg-brand-700" : "hover:bg-canvas",
                              !isSel && !inMonth && "text-faint",
                              !isSel && isToday && "font-semibold text-brand",
                              off && "cursor-not-allowed line-through opacity-40 hover:bg-transparent"
                            )}
                          >
                            {d.getDate()}
                            {isToday && !isSel && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-brand" />}
                          </button>
                        </span>
                      );
                    })}
                  </div>
                ))}
              </div>
            ) : (
              <div role="grid" aria-labelledby={titleId} onKeyDown={onGridKey} className="grid grid-cols-3 gap-1.5 py-1">
                {MONTHS_SHORT.map((m, i) => {
                  const isCur = i === cursor.getMonth();
                  const isSel = !!selected && selected.getFullYear() === cursor.getFullYear() && selected.getMonth() === i;
                  return (
                    <button
                      key={m}
                      type="button"
                      role="gridcell"
                      data-key={`m-${i}`}
                      tabIndex={isCur ? 0 : -1}
                      aria-selected={isSel}
                      onClick={() => {
                        setCursor(addMonths(cursor, i - cursor.getMonth()));
                        setView("days");
                      }}
                      className={cn(
                        "flex h-12 items-center justify-center rounded-xl text-[13px] font-medium outline-none transition",
                        "focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1",
                        isSel ? "bg-brand text-white hover:bg-brand-700" : "bg-canvas/60 hover:bg-canvas"
                      )}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-line-soft pt-2">
              <button
                type="button"
                disabled={!!outOfRange(now)}
                onClick={() => pick(now)}
                className="inline-flex h-8 items-center rounded-lg px-2.5 text-[13px] font-semibold text-brand transition hover:bg-brand-50 disabled:opacity-40"
              >
                Today
              </button>
              {clearable && (
                <button
                  type="button"
                  disabled={!selected}
                  onClick={() => {
                    onChange("");
                    close();
                  }}
                  className="inline-flex h-8 items-center rounded-lg px-2.5 text-[13px] font-medium text-ink-3 transition hover:bg-canvas disabled:opacity-40"
                >
                  Clear
                </button>
              )}
            </div>
          </div>,
          host
        )}
    </div>
  );
}
