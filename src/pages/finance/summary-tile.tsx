import type * as React from "react";
import { cn } from "@/lib/utils";

/** Compact KPI tile used above finance tables. */
export function SummaryTile({
  label,
  value,
  caption,
  icon,
  className,
}: {
  label: string;
  value: string;
  caption: string;
  icon: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border bg-card p-4 shadow-card">
      <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg [&_svg]:size-5", className)}>
        {icon}
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs text-muted-foreground">{label}</p>
        <p className="numeric truncate text-lg font-bold">{value}</p>
        <p className="truncate text-xs text-muted-foreground">{caption}</p>
      </div>
    </div>
  );
}
