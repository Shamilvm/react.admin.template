import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DropdownMenuItemDef {
  label?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  separator?: boolean;
  tone?: "default" | "destructive";
}

export interface DropdownMenuProps {
  trigger?: React.ReactNode;
  items: DropdownMenuItemDef[];
  align?: "left" | "right";
  header?: React.ReactNode;
  /** Renders the trigger without the default bordered button chrome and chevron. */
  bare?: boolean;
  ariaLabel?: string;
  className?: string;
}

function DropdownMenu({
  trigger,
  items,
  align = "left",
  header,
  bare,
  ariaLabel,
  className,
}: DropdownMenuProps) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent | TouchEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={cn("relative inline-flex", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={cn(
          "inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          bare
            ? "rounded-full"
            : "gap-1.5 rounded-md border border-input bg-transparent px-3 py-1.5 text-sm transition-colors hover:bg-accent",
        )}
      >
        {trigger}
        {!bare && (
          <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} />
        )}
      </button>
      {open && (
        <div
          role="menu"
          className={cn(
            "absolute top-full z-50 mt-1 min-w-[12rem] max-w-[calc(100vw-1.5rem)] rounded-md border bg-popover p-1 shadow-overlay animate-fade-in",
            align === "right" ? "end-0" : "start-0",
          )}
        >
          {header && (
            <>
              {header}
              <div className="my-1 h-px bg-border" />
            </>
          )}
          {items.map((item, i) =>
            item.separator ? (
              <div key={i} className="my-1 h-px bg-border" />
            ) : (
              <button
                key={i}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  item.onClick?.();
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-2 rounded-sm px-3 py-2 text-start text-sm transition-colors sm:py-1.5",
                  "hover:bg-accent disabled:pointer-events-none disabled:opacity-50",
                  item.selected && "font-semibold text-primary",
                  item.tone === "destructive" && "text-destructive hover:bg-destructive/10",
                )}
              >
                {item.icon && <span className="[&_svg]:size-4">{item.icon}</span>}
                {item.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}

export { DropdownMenu };
