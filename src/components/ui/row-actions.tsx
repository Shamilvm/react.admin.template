import * as React from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal, Trash2, Pencil, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { t } from "@/i18n";

export interface RowActionItem {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  tone?: "default" | "destructive";
  disabled?: boolean;
}

export interface RowActionsProps {
  actions: RowActionItem[];
  className?: string;
}

const MENU_WIDTH = 176;
const MENU_GAP = 4;

/**
 * The menu is portalled to <body> with fixed positioning so it isn't
 * clipped by scrollable table wrappers.
 */
function RowActions({ actions, className }: RowActionsProps) {
  const [open, setOpen] = React.useState(false);
  const [pos, setPos] = React.useState<{ top: number; left: number } | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const menuRef = React.useRef<HTMLDivElement>(null);

  const place = React.useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const menuHeight = menuRef.current?.offsetHeight ?? actions.length * 34 + 8;
    const fitsBelow = rect.bottom + MENU_GAP + menuHeight <= window.innerHeight - 8;
    const top = fitsBelow ? rect.bottom + MENU_GAP : Math.max(8, rect.top - MENU_GAP - menuHeight);
    const rtl = getComputedStyle(trigger).direction === "rtl";
    const left = Math.min(
      Math.max(8, rtl ? rect.left : rect.right - MENU_WIDTH),
      window.innerWidth - MENU_WIDTH - 8,
    );
    setPos({ top, left });
  }, [actions.length]);

  React.useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  React.useEffect(() => {
    if (!open) return;
    function handlePointer(e: MouseEvent | TouchEvent) {
      const target = e.target as Node;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    const close = () => setOpen(false);
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("touchstart", handlePointer);
    document.addEventListener("keydown", handleKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("touchstart", handlePointer);
      document.removeEventListener("keydown", handleKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open]);

  return (
    <div className={cn("flex justify-end", className)}>
      <Button
        ref={triggerRef}
        variant="ghost"
        size="icon"
        className="size-8"
        onClick={() => setOpen((o) => !o)}
        aria-label={t("common.a11y.rowActions")}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <MoreHorizontal />
      </Button>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999, width: MENU_WIDTH }}
            className="fixed z-[70] rounded-md border bg-popover p-1 shadow-overlay animate-fade-in"
          >
            {actions.map((action, i) => (
              <button
                key={i}
                type="button"
                role="menuitem"
                disabled={action.disabled}
                onClick={() => {
                  action.onClick();
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-2 rounded-sm px-3 py-2 text-start text-sm transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-50 sm:py-1.5 sm:text-xs",
                  action.tone === "destructive"
                    ? "text-destructive hover:bg-destructive/10"
                    : "text-foreground",
                )}
              >
                {action.icon && <span className="[&_svg]:size-3.5">{action.icon}</span>}
                {action.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}

export { RowActions };
export { Eye, Pencil, Trash2 };
