import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export interface PopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  anchorRef: React.RefObject<HTMLElement>;
  align?: "start" | "end";
  /** Size the panel to the anchor's width (for select-like triggers). */
  matchAnchorWidth?: boolean;
  className?: string;
  children: React.ReactNode;
  "aria-label"?: string;
}

const GAP = 6;
const MARGIN = 8;

/**
 * Portalled, fixed-position floating panel anchored to an element. Flips above
 * the anchor when there's no room below and stays inside the viewport.
 */
function Popover({
  open,
  onOpenChange,
  anchorRef,
  align = "start",
  matchAnchorWidth,
  className,
  children,
  ...rest
}: PopoverProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [pos, setPos] = React.useState<{ top: number; left: number } | null>(null);
  const posRef = React.useRef(pos);

  const place = React.useCallback(() => {
    const anchor = anchorRef.current;
    const el = ref.current;
    if (!anchor || !el) return;
    const a = anchor.getBoundingClientRect();
    if (matchAnchorWidth) el.style.width = `${a.width}px`;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const rtl = getComputedStyle(anchor).direction === "rtl";
    const alignRight = (align === "end") !== rtl;
    const left = Math.min(
      Math.max(MARGIN, alignRight ? a.right - w : a.left),
      Math.max(MARGIN, vw - w - MARGIN),
    );
    const fitsBelow = a.bottom + GAP + h <= vh - MARGIN;
    const fitsAbove = a.top - GAP - h >= MARGIN;
    const top = fitsBelow || !fitsAbove ? Math.min(a.bottom + GAP, Math.max(MARGIN, vh - h - MARGIN)) : a.top - GAP - h;

    // Compare against a ref: a functional updater rebased across lanes returns a fresh object each render and loops.
    if (posRef.current && posRef.current.top === top && posRef.current.left === left) return;
    posRef.current = { top, left };
    setPos(posRef.current);
  }, [anchorRef, align, matchAnchorWidth]);

  // The anchor can move between renders (e.g. a reordered column), so re-measure every render.
  React.useLayoutEffect(() => {
    if (open) place();
  });

  React.useLayoutEffect(() => {
    if (!open) {
      posRef.current = null;
      setPos(null);
      return;
    }
    const el = ref.current;
    const ro = new ResizeObserver(place);
    if (el) ro.observe(el);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, place]);

  React.useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (ref.current?.contains(target) || anchorRef.current?.contains(target)) return;
      onOpenChange(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      onOpenChange(false);
      anchorRef.current?.focus();
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("touchstart", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("touchstart", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onOpenChange, anchorRef]);

  if (!open) return null;

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      {...rest}
      style={{ top: pos?.top ?? 0, left: pos?.left ?? 0, visibility: pos ? "visible" : "hidden" }}
      className={cn(
        "scrollbar-slim fixed z-[70] max-h-[calc(100dvh-1rem)] max-w-[calc(100vw-1rem)] overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-overlay animate-fade-in",
        className,
      )}
    >
      {children}
    </div>,
    document.body,
  );
}

function PopoverItem({
  icon,
  active,
  trailing,
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: React.ReactNode;
  active?: boolean;
  trailing?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      className={cn(
        "flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-start text-sm transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40 sm:py-1.5",
        active && "font-medium text-primary",
        className,
      )}
      {...props}
    >
      {icon && <span className="text-muted-foreground [&_svg]:size-3.5">{icon}</span>}
      <span className="flex-1 truncate">{children}</span>
      {trailing && <span className="text-muted-foreground [&_svg]:size-3.5">{trailing}</span>}
    </button>
  );
}

function PopoverSeparator() {
  return <div className="-mx-1 my-1 h-px bg-border" />;
}

function PopoverLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-2.5 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
      {children}
    </p>
  );
}

export { Popover, PopoverItem, PopoverSeparator, PopoverLabel };
