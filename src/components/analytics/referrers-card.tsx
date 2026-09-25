import { Link2 } from "lucide-react";
import { WidgetCard } from "@/components/dashboard/widget-card";
import { formatDelta } from "@/components/dashboard/format";
import { seriesColor } from "@/components/charts/chart-theme";
import { useT } from "@/i18n";
import { cn, formatCompact } from "@/lib/utils";
import type { WebAnalyticsData } from "@/lib/mock/web-analytics";

export function ReferrersCard({ data }: { data: WebAnalyticsData["referrers"] }) {
  const t = useT();
  const max = Math.max(...data.map((d) => d.visits));

  return (
    <WidgetCard
      icon={<Link2 />}
      title={t("analytics.referrers.title")}
      subtitle={t("analytics.referrers.subtitle")}
      className="h-full"
    >
      <ul className="space-y-3.5">
        {data.map((r, i) => (
          <li key={r.domain} className="flex items-center gap-3">
            <span
              className="grid size-8 shrink-0 place-items-center rounded-lg text-xs font-bold uppercase text-white"
              style={{ background: seriesColor(i) }}
              aria-hidden
            >
              {r.domain[0]}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span dir="ltr" className="truncate text-sm font-medium">
                  {r.domain}
                </span>
                <span className="numeric text-sm font-semibold">{formatCompact(r.visits)}</span>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(r.visits / max) * 100}%`, background: seriesColor(i) }}
                  />
                </div>
                <span
                  dir="ltr"
                  className={cn(
                    "numeric w-12 text-end text-[11px] font-medium",
                    r.delta >= 0 ? "text-success" : "text-destructive",
                  )}
                >
                  {formatDelta(r.delta)}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}
