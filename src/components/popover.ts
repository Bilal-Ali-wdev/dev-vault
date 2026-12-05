"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

/* Shared positioning for floating panels anchored to a trigger (Select menu, DatePicker calendar).
 *
 * - The panel is rendered with position: fixed into `host`, so scrolling parents never clip it.
 * - `host` is the nearest open native <dialog> (our Modal) or <body>. A modal <dialog> sits in the
 *   browser's top layer, so anything portalled into <body> would end up behind it.
 * - Opens below the trigger, or above it when there is more room there.
 * - Calls `onDismiss` on a pointer-down outside both the trigger and the panel.
 */

export type PopoverPos = { left: number; width: number; top?: number; bottom?: number; maxHeight: number };

const GAP = 6;
const EDGE = 8;

export function useAnchoredPopover({
  open,
  triggerRef,
  panelRef,
  onDismiss,
  minWidth = 160,
  maxHeight = 280,
  /** Room needed below before it prefers opening above. Defaults to maxHeight. */
  needBelow,
  /** Fixed panel width; by default the panel matches the trigger (at least minWidth). */
  width,
}: {
  open: boolean;
  triggerRef: React.RefObject<HTMLElement | null>;
  panelRef: React.RefObject<HTMLElement | null>;
  onDismiss: () => void;
  minWidth?: number;
  maxHeight?: number;
  needBelow?: number;
  width?: number;
}) {
  const [pos, setPos] = useState<PopoverPos | null>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const dismiss = useRef(onDismiss);
  useEffect(() => {
    dismiss.current = onDismiss;
  });

  useLayoutEffect(() => {
    if (!open) return;
    const t = triggerRef.current;
    setHost((t?.closest("dialog[open]") as HTMLElement | null) ?? document.body);
    const place = () => {
      const el = triggerRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const below = window.innerHeight - r.bottom - GAP - EDGE;
      const above = r.top - GAP - EDGE;
      const w = width ?? Math.max(r.width, minWidth);
      const left = Math.max(EDGE, Math.min(r.left, window.innerWidth - w - EDGE));
      if (below >= (needBelow ?? maxHeight) || below >= above) setPos({ left, width: w, top: r.bottom + GAP, maxHeight: Math.min(maxHeight, below) });
      else setPos({ left, width: w, bottom: window.innerHeight - r.top + GAP, maxHeight: Math.min(maxHeight, above) });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, triggerRef, minWidth, maxHeight, needBelow, width]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const n = e.target as Node;
      if (!triggerRef.current?.contains(n) && !panelRef.current?.contains(n)) dismiss.current();
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [open, triggerRef, panelRef]);

  return { host: open ? host : null, pos: open ? pos : null };
}
