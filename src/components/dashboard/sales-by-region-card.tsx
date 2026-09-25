import { MapPin } from "lucide-react";
import { useT } from "@/i18n";
import { cn, formatCurrency } from "@/lib/utils";
import type { AnalyticsData } from "@/lib/mock/analytics";
import { formatDelta } from "./format";
import { WidgetCard } from "./widget-card";

export function SalesByRegionCard({ data }: { data: AnalyticsData["salesByRegion"] }) {
  const t = useT();
  const max = Math.max(...data.map((d) => d.revenue));

  return (
    <WidgetCard
      icon={<MapPin />}
      title={t("dashboard.regions.title")}
      subtitle={t("dashboard.regions.subtitle")}
      className="h-full"
    >
      <ul className="space-y-4">
        {data.map((d) => (
          <li key={d.code}>
            <div className="flex items-center gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-lg leading-none" aria-hidden="true">
                {d.flag}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-medium">{t(`dashboard.regions.countries.${d.code}`)}</p>
                  <p className="numeric shrink-0 text-sm font-semibold">{formatCurrency(d.revenue)}</p>
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                  <span>{t("dashboard.regions.orders", { count: d.orders })}</span>
                  <span dir="ltr" className={cn("font-medium", d.delta >= 0 ? "text-success" : "text-destructive")}>
                    {formatDelta(d.delta)}
                  </span>
                </div>
              </div>
            </div>
            <div className="ms-11 mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary/60 to-primary rtl:bg-gradient-to-l"
                style={{ width: `${(d.revenue / max) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}
