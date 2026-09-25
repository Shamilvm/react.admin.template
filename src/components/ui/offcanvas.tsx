import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { t } from "@/i18n";
import { Button } from "./button";

export interface OffcanvasProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  side?: "right" | "left";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

function Offcanvas({
  open,
  onClose,
  title,
  description,
  side = "right",
  size = "md",
  children,
  footer,
  className,
}: OffcanvasProps) {
  React.useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const widths = { sm: "max-w-xs", md: "max-w-md", lg: "max-w-xl" };

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 transition-opacity",
        open ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={cn(
          "absolute inset-y-0 flex w-full flex-col border bg-card shadow-overlay transition-transform duration-300",
          widths[size],
          side === "right" ? "end-0" : "start-0",
          open
            ? "translate-x-0"
            : side === "right"
              ? "translate-x-full rtl:-translate-x-full"
              : "-translate-x-full rtl:translate-x-full",
          className,
        )}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between gap-4 border-b p-5">
          <div>
            {title && <h2 className="text-base font-semibold">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
          </div>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label={t("common.a11y.close")}>
            <X />
          </Button>
        </div>
        <div className="scrollbar-slim flex-1 overflow-y-auto p-5">{children}</div>
        {footer && <div className="border-t p-5">{footer}</div>}
      </div>
    </div>
  );
}

export { Offcanvas };
