import { Medal } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useT } from "@/i18n";
import { cn, formatCompact } from "@/lib/utils";
import type { AnalyticsData } from "@/lib/mock/analytics";
import { formatPercent } from "./format";
import { WidgetCard } from "./widget-card";

const MEDALS = ["bg-amber-400 text-amber-950", "bg-slate-300 text-slate-800", "bg-orange-400 text-orange-950"];

export function TopPerformersCard({ data }: { data: AnalyticsData["topPerformers"] }) {
  const t = useT();

  return (
    <WidgetCard
      icon={<Medal />}
      title={t("dashboard.performers.title")}
      subtitle={t("dashboard.performers.subtitle")}
      className="h-full"
    >
      <ul className="space-y-4">
        {data.map((p, i) => (
          <li key={p.id} className="flex items-center gap-3">
            <div className="relative">
              <Avatar name={p.name} size="md" />
              {i < 3 && (
                <span
                  className={cn(
                    "absolute -bottom-1 -end-1 flex size-4 items-center justify-center rounded-full text-[9px] font-bold ring-2 ring-card",
                    MEDALS[i],
                  )}
                >
                  {i + 1}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="truncate text-sm font-medium">{p.name}</p>
                <p className="numeric shrink-0 text-sm font-semibold">{formatCompact(p.revenue)}</p>
              </div>
              <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                <span className="truncate">
                  {t(`common.roles.${p.role}`)} · {t("dashboard.performers.deals", { count: p.deals })}
                </span>
                <span className={cn("font-medium", p.target >= 100 ? "text-success" : "text-muted-foreground")}>
                  {t("dashboard.performers.ofTarget", { percent: formatPercent(p.target) })}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
                <div
                  className={cn("h-full rounded-full", p.target >= 100 ? "bg-success" : "bg-primary")}
                  style={{ width: `${Math.min(100, p.target)}%` }}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}
