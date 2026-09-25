import * as React from "react";
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { t as translate } from "@/i18n";

export type ToastTone = "default" | "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone?: ToastTone;
  duration?: number;
}

interface ToastContextValue {
  toast: (opts: Omit<ToastItem, "id">) => void;
  dismiss: (id: string) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

const toneConfig: Record<ToastTone, { icon: React.ReactNode; classes: string }> = {
  default: {
    icon: <Info className="size-4" />,
    classes: "border-border bg-card text-foreground",
  },
  success: {
    icon: <CheckCircle2 className="size-4 text-success" />,
    classes: "border-success/20 bg-success/10 text-success",
  },
  error: {
    icon: <AlertCircle className="size-4 text-destructive" />,
    classes: "border-destructive/20 bg-destructive/10 text-destructive",
  },
  warning: {
    icon: <AlertTriangle className="size-4 text-warning" />,
    classes: "border-warning/20 bg-warning/10 text-warning",
  },
  info: {
    icon: <Info className="size-4 text-info" />,
    classes: "border-info/20 bg-info/10 text-info",
  },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);

  const dismiss = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = React.useCallback((opts: Omit<ToastItem, "id">) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, ...opts }]);
    setTimeout(() => dismiss(id), opts.duration ?? 4000);
  }, [dismiss]);

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-3 top-3 z-[100] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:end-4 sm:top-4 sm:items-end"
        aria-live="polite"
      >
        {toasts.map((t) => {
          const cfg = toneConfig[t.tone ?? "default"];
          return (
            <div
              key={t.id}
              role="status"
              className={cn(
                "pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-lg border bg-card p-4 shadow-toast animate-toast-in sm:w-80",
                cfg.classes,
              )}
            >
              <span className="mt-0.5 shrink-0">{cfg.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold">{t.title}</p>
                {t.description && (
                  <p className="mt-0.5 text-xs opacity-80">{t.description}</p>
                )}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                className="shrink-0 opacity-60 hover:opacity-100 transition-opacity"
                aria-label={translate("common.toast.close")}
              >
                <X className="size-3.5" />
              </button>
              <div
                className="absolute bottom-0 start-0 h-0.5 origin-left bg rtl:origin-right-current opacity-30 animate-toast-countdown"
                style={{ animationDuration: `${t.duration ?? 4000}ms` }}
              />
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be inside <ToastProvider>");
  return ctx;
}
