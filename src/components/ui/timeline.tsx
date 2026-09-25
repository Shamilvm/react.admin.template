import * as React from "react";
import { cn } from "@/lib/utils";

export interface TimelineEntry {
  id: string;
  title: string;
  description?: string;
  timestamp: string;
  icon?: React.ReactNode;
  tone?: "default" | "success" | "warning" | "destructive" | "info";
}

export interface TimelineProps {
  entries: TimelineEntry[];
  className?: string;
}

const toneDots: Record<NonNullable<TimelineEntry["tone"]>, string> = {
  default: "bg-muted-foreground",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  info: "bg-info",
};

function Timeline({ entries, className }: TimelineProps) {
  return (
    <ol className={cn("space-y-4", className)}>
      {entries.map((entry, i) => (
        <li key={entry.id} className="relative flex gap-3">
          {i < entries.length - 1 && (
            <div className="absolute start-3 top-6 bottom-0 w-px -translate-x-1/2 bg-border" />
          )}
          <div
            className={cn(
              "relative z-10 mt-1 flex size-6 shrink-0 items-center justify-center rounded-full",
              entry.icon ? "bg-accent text-accent-foreground [&_svg]:size-3" : (toneDots[entry.tone ?? "default"] + " ring-2 ring-background"),
            )}
          >
            {entry.icon ?? null}
          </div>
          <div className="min-w-0 flex-1 pb-4">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-sm font-medium">{entry.title}</p>
              <time className="shrink-0 text-[11px] text-muted-foreground">{entry.timestamp}</time>
            </div>
            {entry.description && (
              <p className="mt-0.5 text-xs text-muted-foreground">{entry.description}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

export { Timeline };
