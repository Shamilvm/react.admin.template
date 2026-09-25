import * as React from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export interface ChartCardProps {
  title: string;
  description?: string;
  subtitle?: string;
  height?: number | string;
  legend?: React.ReactNode;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

function ChartCard({
  title,
  description,
  subtitle,
  height,
  legend,
  badge,
  actions,
  action,
  children,
  className,
}: ChartCardProps) {
  const desc = description ?? subtitle;
  const act = actions ?? action;

  return (
    <div className={cn("rounded-xl border bg-card shadow-card", className)}>
      <div className="flex flex-wrap items-start justify-between gap-2 px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold">{title}</h3>
          {desc && <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>}
        </div>
        {(badge || legend || act) && (
          <div className="flex flex-wrap items-center gap-2">
            {badge}
            {legend}
            {act}
          </div>
        )}
      </div>
      <div className="px-2 pb-4 sm:px-5 sm:pb-5" style={{ height: height ?? "auto" }}>
        {children}
      </div>
    </div>
  );
}

function ChartSkeleton({ height = 220, className }: { height?: number; className?: string }) {
  return (
    <div className={cn("rounded-lg border bg-card shadow-card p-5", className)}>
      <Skeleton className="h-4 w-1/3 mb-1" />
      <Skeleton className="h-3 w-1/2 mb-4" />
      <Skeleton className={cn("w-full rounded-md")} style={{ height }} />
    </div>
  );
}

export { ChartCard, ChartSkeleton };
