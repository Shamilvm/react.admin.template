import { Globe2 } from "lucide-react";
import { useT } from "@/i18n";
import { cn, formatCompact } from "@/lib/utils";
import type { AnalyticsData } from "@/lib/mock/analytics";
import { formatDelta, formatPercent } from "./format";
import { WidgetCard } from "./widget-card";

export function TrafficSourcesCard({ data }: { data: AnalyticsData["trafficSources"] }) {
  const t = useT();
  const total = data.reduce((s, d) => s + d.visits, 0);

  return (
    <WidgetCard
      icon={<Globe2 />}
      title={t("dashboard.traffic.title")}
      subtitle={t("dashboard.traffic.subtitle")}
      className="h-full"
    >
      <p className="text-xs text-muted-foreground">{t("dashboard.traffic.totalVisits")}</p>
      <p className="numeric text-2xl font-bold tracking-tight">{formatCompact(total)}</p>

      <div className="mt-3 flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full">
        {data.map((d) => (
          <div
            key={d.source}
            className="h-full first:rounded-s-full last:rounded-e-full"
            style={{ width: `${(d.visits / total) * 100}%`, background: d.color }}
            title={t(`dashboard.traffic.sources.${d.source}`)}
          />
        ))}
      </div>

      <ul className="mt-5 space-y-3">
        {data.map((d) => (
          <li key={d.source} className="flex items-center gap-3 text-sm">
            <span className="size-2.5 shrink-0 rounded-full" style={{ background: d.color }} />
            <span className="min-w-0 flex-1 truncate">{t(`dashboard.traffic.sources.${d.source}`)}</span>
            <span className="numeric text-xs text-muted-foreground">{formatPercent((d.visits / total) * 100)}</span>
            <span className="numeric w-12 text-end font-semibold">{formatCompact(d.visits)}</span>
            <span
              dir="ltr"
              className={cn(
                "numeric w-14 text-end text-xs font-medium",
                d.delta >= 0 ? "text-success" : "text-destructive",
              )}
            >
              {formatDelta(d.delta)}
            </span>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}
