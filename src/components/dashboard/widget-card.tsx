import * as React from "react";
import { cn } from "@/lib/utils";

export interface WidgetCardProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  contentClassName?: string;
}

/** Consistent shell for dashboard widgets: header with optional icon + action, flexible body. */
export function WidgetCard({
  title,
  subtitle,
  icon,
  action,
  className,
  contentClassName,
  children,
  ...props
}: WidgetCardProps) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col rounded-xl border bg-card text-card-foreground shadow-card",
        className,
      )}
      {...props}
    >
      <header className="flex items-start justify-between gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
        <div className="flex min-w-0 items-start gap-2.5">
          {icon && (
            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary [&_svg]:size-4">
              {icon}
            </span>
          )}
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold">{title}</h3>
            {subtitle && <p className="mt-0.5 truncate text-xs text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        {action && <div className="flex shrink-0 items-center gap-1.5">{action}</div>}
      </header>
      <div className={cn("flex-1 p-4 sm:p-5", contentClassName)}>{children}</div>
    </section>
  );
}
