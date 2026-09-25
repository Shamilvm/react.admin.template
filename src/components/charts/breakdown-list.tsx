import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { seriesColor } from "./chart-theme";
import { formatRelativeTime } from "@/lib/utils";

export interface BreakdownItem {
  label: string;
  value: number | string;
  percent: number;
  color?: string;
}

export interface BreakdownListProps {
  items?: BreakdownItem[];
  rows?: BreakdownItem[];
  valueFormatter?: (v: number | string) => string;
  className?: string;
}

function BreakdownList({ items, rows, valueFormatter, className }: BreakdownListProps) {
  const data = items ?? rows ?? [];
  const fmt = valueFormatter ?? ((v) => String(v));

  return (
    <ul className={cn("space-y-3", className)}>
      {data.map((row, i) => (
        <li key={i} className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span
                className="size-2 rounded-full"
                style={{ background: row.color ?? seriesColor(i) }}
              />
              <span className="font-medium">{row.label}</span>
            </div>
            <span className="text-muted-foreground">{fmt(row.value)}</span>
          </div>
          <Progress
            value={row.percent}
            size="sm"
            indicatorClassName="opacity-90"
          />
        </li>
      ))}
    </ul>
  );
}

export interface ActivityItem {
  id: string;
  title: string;
  description?: string;
  timestamp: string;
  actor?: { name: string; avatarUrl?: string };
}

export interface ActivityFeedProps {
  items: ActivityItem[];
  compact?: boolean;
  className?: string;
}

function ActivityFeed({ items, compact, className }: ActivityFeedProps) {
  return (
    <ul className={cn("space-y-3", className)}>
      {items.map((item) => (
        <li key={item.id} className={cn("flex items-start gap-3", compact && "text-xs")}>
          <div className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
            {item.actor ? item.actor.name.charAt(0).toUpperCase() : "·"}
          </div>
          <div className="min-w-0 flex-1">
            <p className={cn("font-medium leading-snug", compact ? "text-xs" : "text-sm")}>{item.title}</p>
            {item.description && !compact && (
              <p className="text-xs text-muted-foreground">{item.description}</p>
            )}
          </div>
          <time className="shrink-0 text-[10px] text-muted-foreground">
            {formatRelativeTime(item.timestamp)}
          </time>
        </li>
      ))}
    </ul>
  );
}

export { BreakdownList, ActivityFeed };
