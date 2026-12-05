"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./icons";
import { useAnchoredPopover } from "./popover";
import { cn } from "@/lib/format";

/* Custom dropdown that replaces the native <select>.
 *
 * Accessibility follows the WAI-ARIA "select-only combobox" pattern: focus stays on the trigger
 * (role="combobox"), the highlighted option is announced through aria-activedescendant.
 * Keyboard: ↑/↓ open and move, Home/End, Enter/Space pick, Esc closes, Tab picks-and-leaves,
 * and typing jumps to the first option starting with those letters.
 *
 * Positioning and the portal host come from useAnchoredPopover (see popover.ts).
 */

export type SelectOption<T extends string = string> = {
  value: T;
  label: React.ReactNode;
  /** Plain-text label for type-ahead when `label` is not a string. */
  text?: string;
  icon?: React.ReactNode;
  hint?: React.ReactNode;
  disabled?: boolean;
};

type Size = "md" | "compact" | "sm" | "xs" | "filter";

const TRIGGER: Record<Size, string> = {
  md: "h-[42px] rounded-[9px] border-field px-3 text-sm",
  compact: "h-10 rounded-lg border-field px-3 text-sm",
  sm: "h-[38px] rounded-lg border-field px-2.5 text-[13px]",
  xs: "h-7 rounded-md border-line px-2 text-xs",
  filter: "h-8 rounded-lg border-line px-2.5 text-[13px] text-ink-2",
};

const MENU_MAX = 280;

export function Select<T extends string>({
  value,
  onChange,
  options,
  id,
  size = "md",
  placeholder = "Select…",
  prefix,
  icon,
  className,
  menuClassName,
  fullWidth = size === "md" || size === "compact" || size === "sm",
  disabled,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: {
  value: T | null | undefined;
  onChange: (value: T) => void;
  /** Plain strings are used as both value and label. */
  options: readonly (T | SelectOption<T>)[];
  id?: string;
  size?: Size;
  placeholder?: string;
  /** Text before the selected label, e.g. "Status:". */
  prefix?: React.ReactNode;
  /** Leading icon inside the trigger. */
  icon?: React.ReactNode;
  className?: string;
  menuClassName?: string;
  fullWidth?: boolean;
  disabled?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}) {
  const opts: SelectOption<T>[] = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const selectedIndex = opts.findIndex((o) => o.value === value);
  const selected = selectedIndex >= 0 ? opts[selectedIndex] : null;

  const autoId = useId();
  const triggerId = id ?? `sel-${autoId}`;
  const listId = `${triggerId}-list`;
  const optId = (i: number) => `${triggerId}-opt-${i}`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const typed = useRef({ text: "", at: 0 });
  const { host, pos } = useAnchoredPopover({ open, triggerRef, panelRef: listRef, onDismiss: () => setOpen(false), maxHeight: MENU_MAX, needBelow: 160 });

  const enabledFrom = useCallback(
    (start: number, step: 1 | -1) => {
      for (let i = start; i >= 0 && i < opts.length; i += step) if (!opts[i].disabled) return i;
      return -1;
    },
    [opts]
  );

  const openMenu = (highlight?: number) => {
    if (disabled) return;
    setActive(highlight ?? (selectedIndex >= 0 ? selectedIndex : enabledFrom(0, 1)));
    setOpen(true);
  };

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  const pick = (i: number) => {
    const o = opts[i];
    if (!o || o.disabled) return;
    if (o.value !== value) onChange(o.value);
    close();
  };

  // Keep the highlighted option in view.
  useEffect(() => {
    if (open && active >= 0) document.getElementById(optId(active))?.scrollIntoView({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, active]);

  const typeAhead = (ch: string) => {
    const now = Date.now();
    typed.current = { text: (now - typed.current.at > 600 ? "" : typed.current.text) + ch.toLowerCase(), at: now };
    const q = typed.current.text;
    const labelOf = (o: SelectOption<T>) => (o.text ?? (typeof o.label === "string" ? o.label : o.value)).toLowerCase();
    const from = open ? active : selectedIndex;
    const order = [...opts.keys()].map((k) => (k + Math.max(from, 0) + (q.length === 1 ? 1 : 0)) % opts.length);
    const hit = order.find((i) => !opts[i].disabled && labelOf(opts[i]).startsWith(q));
    if (hit === undefined) return;
    if (open) setActive(hit);
    else if (opts[hit].value !== value) onChange(opts[hit].value);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const k = e.key;
    if (!open) {
      if (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === " ") {
        e.preventDefault();
        openMenu();
      } else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) typeAhead(k);
      return;
    }
    const step = (dir: 1 | -1) => {
      const next = enabledFrom(active + dir, dir);
      if (next >= 0) setActive(next);
    };
    switch (k) {
      case "ArrowDown":
        e.preventDefault();
        step(1);
        break;
      case "ArrowUp":
        e.preventDefault();
        if (e.altKey) pick(active);
        else step(-1);
        break;
      case "Home":
        e.preventDefault();
        setActive(enabledFrom(0, 1));
        break;
      case "End":
        e.preventDefault();
        setActive(enabledFrom(opts.length - 1, -1));
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        pick(active);
        break;
      case "Escape":
        // Stop the surrounding <dialog> / drawer from closing too.
        e.preventDefault();
        e.stopPropagation();
        close();
        break;
      case "Tab":
        if (active >= 0 && opts[active].value !== value && !opts[active].disabled) onChange(opts[active].value);
        close(false);
        break;
      default:
        if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) typeAhead(k);
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && active >= 0 ? optId(active) : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        disabled={disabled}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onKeyDown}
        className={cn(
          "inline-flex items-center gap-2 border bg-white text-left text-ink outline-none transition",
          "hover:border-[#C3CAD3] focus-visible:border-brand-500 focus-visible:shadow-[0_0_0_3px_var(--color-brand-50)]",
          "disabled:cursor-not-allowed disabled:opacity-60",
          open && "border-brand-500 shadow-[0_0_0_3px_var(--color-brand-50)]",
          TRIGGER[size],
          fullWidth && "w-full",
          className
        )}
      >
        {icon && <span className="flex flex-none text-muted">{icon}</span>}
        {selected?.icon && !icon && <span className="flex flex-none">{selected.icon}</span>}
        <span className={cn("min-w-0 flex-1 truncate", !selected && "text-faint")}>
          {prefix && <span className="text-muted">{prefix} </span>}
          {selected ? selected.label : placeholder}
        </span>
        <Icon name="chevronDown" size={size === "xs" ? 12 : 14} className={cn("flex-none text-muted transition-transform duration-200", open && "rotate-180")} />
      </button>

      {open &&
        host &&
        pos &&
        createPortal(
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-labelledby={ariaLabelledby}
            aria-label={ariaLabelledby ? undefined : ariaLabel}
            tabIndex={-1}
            onMouseDown={(e) => e.preventDefault() /* keep focus on the trigger */}
            className={cn(
              "fixed z-[70] m-0 flex list-none flex-col gap-0.5 overflow-y-auto rounded-xl border border-line bg-white p-1 text-ink",
              "shadow-[0_16px_40px_rgba(15,23,42,.14),0_2px_6px_rgba(15,23,42,.06)]",
              "animate-select-in motion-reduce:animate-none",
              size === "xs" || size === "sm" || size === "filter" ? "text-[13px]" : "text-sm",
              menuClassName
            )}
            style={{ left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom, maxHeight: pos.maxHeight }}
          >
            {opts.map((o, i) => {
              const isSel = i === selectedIndex;
              return (
                <li
                  key={o.value}
                  id={optId(i)}
                  role="option"
                  aria-selected={isSel}
                  aria-disabled={o.disabled || undefined}
                  onMouseMove={() => !o.disabled && active !== i && setActive(i)}
                  onClick={() => pick(i)}
                  className={cn(
                    "flex min-h-8 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5",
                    i === active && !o.disabled && "bg-canvas",
                    isSel && "font-semibold",
                    o.disabled && "cursor-not-allowed opacity-50"
                  )}
                >
                  {o.icon && <span className="flex flex-none">{o.icon}</span>}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{o.label}</span>
                    {o.hint && <span className="truncate text-xs font-normal text-muted">{o.hint}</span>}
                  </span>
                  <Icon name="check" size={14} strokeWidth={2.6} className={cn("flex-none text-brand", !isSel && "invisible")} />
                </li>
              );
            })}
          </ul>,
          host
        )}
    </>
  );
}
