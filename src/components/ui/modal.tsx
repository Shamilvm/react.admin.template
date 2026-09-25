import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { t } from "@/i18n";
import { Button } from "./button";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  size?: "sm" | "md" | "lg" | "xl" | "full";
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

function Modal({ open, onClose, title, description, size = "md", children, footer, className }: ModalProps) {
  const titleId = React.useId();

  React.useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const maxW = {
    sm: "sm:max-w-sm",
    md: "sm:max-w-lg",
    lg: "sm:max-w-2xl",
    xl: "sm:max-w-4xl",
    full: "sm:max-w-[calc(100vw-2rem)]",
  }[size];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={cn(
          "relative z-10 flex max-h-[92dvh] w-full flex-col rounded-t-2xl border bg-card shadow-overlay animate-fade-in sm:max-h-[90vh] sm:rounded-xl",
          maxW,
          className,
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
      >
        {(title || description) && (
          <div className="flex shrink-0 items-start justify-between gap-4 border-b p-4 sm:p-5">
            <div className="min-w-0">
              {title && <h2 id={titleId} className="text-base font-semibold">{title}</h2>}
              {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
            </div>
            <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label={t("common.a11y.close")}>
              <X />
            </Button>
          </div>
        )}
        <div className="scrollbar-slim flex-1 overflow-y-auto p-4 sm:p-5">{children}</div>
        {footer && (
          <div className="shrink-0 border-t p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export { Modal };
