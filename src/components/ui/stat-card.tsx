import * as React from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sparkline } from "@/components/charts/sparkline";

export type StatTone = "primary" | "success" | "info" | "warning" | "destructive" | "violet";

const TONES: Record<StatTone, { icon: string; color: string; glow: string }> = {
  primary: { icon: "bg-primary/10 text-primary", color: "hsl(var(--primary))", glow: "bg-primary/10" },
  success: { icon: "bg-success/10 text-success", color: "hsl(var(--success))", glow: "bg-success/10" },
  info: { icon: "bg-info/10 text-info", color: "hsl(var(--info))", glow: "bg-info/10" },
  warning: { icon: "bg-warning/10 text-warning", color: "hsl(var(--warning))", glow: "bg-warning/10" },
  destructive: { icon: "bg-destructive/10 text-destructive", color: "hsl(var(--destructive))", glow: "bg-destructive/10" },
  violet: { icon: "bg-violet-500/10 text-violet-600 dark:text-violet-400", color: "#7c3aed", glow: "bg-violet-500/10" },
};

export interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  /** `favorable` overrides the colour for metrics where lower is better (e.g. bounce rate). */
  delta?: { value: string; direction: "up" | "down" | "neutral"; favorable?: boolean };
  caption?: string;
  trend?: number[];
  tone?: StatTone;
  className?: string;
}

function StatCard({ label, value, icon, delta, caption, trend, tone = "primary", className }: StatCardProps) {
  const palette = TONES[tone];
  const DeltaIcon = delta?.direction === "up" ? ArrowUpRight : delta?.direction === "down" ? ArrowDownRight : Minus;
  const hasTrend = !!trend && trend.length > 1;
  const favorable = delta?.favorable ?? delta?.direction === "up";

  return (
    <div
      className={cn(
        "group relative min-w-0 overflow-hidden rounded-xl border bg-card shadow-card transition-shadow hover:shadow-overlay",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className={cn("pointer-events-none absolute -end-10 -top-10 size-32 rounded-full blur-2xl transition-opacity", palette.glow)}
      />
      <div className="relative p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="min-w-0 truncate text-xs font-medium text-muted-foreground">{label}</p>
          {icon && (
            <div
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4",
                palette.icon,
              )}
            >
              {icon}
            </div>
          )}
        </div>
        <p className="numeric -mt-1 truncate text-2xl font-bold tracking-tight">{value}</p>
        {(delta || caption) && (
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            {delta && (
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold tabular-nums",
                  delta.direction !== "neutral" && favorable && "bg-success/10 text-success",
                  delta.direction !== "neutral" && !favorable && "bg-destructive/10 text-destructive",
                  delta.direction === "neutral" && "bg-muted text-muted-foreground",
                )}
              >
                <DeltaIcon className="size-3" data-no-flip="" />
                <span dir="ltr">{delta.value}</span>
              </span>
            )}
            {caption && <span className="truncate text-muted-foreground">{caption}</span>}
          </div>
        )}
      </div>
      {hasTrend && (
        <div className="relative -mt-1 h-12 w-full">
          <Sparkline data={trend} color={palette.color} variant="area" />
        </div>
      )}
    </div>
  );
}

export { StatCard };
