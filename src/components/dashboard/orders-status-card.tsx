import { PackageCheck } from "lucide-react";
import { DonutChart } from "@/components/charts/donut-chart";
import { useT, type TKey } from "@/i18n";
import { formatNumber } from "@/lib/utils";
import type { AnalyticsData } from "@/lib/mock/analytics";
import { formatPercent } from "./format";
import { WidgetCard } from "./widget-card";

export function OrdersStatusCard({ data }: { data: AnalyticsData["ordersByStatus"] }) {
  const t = useT();
  const total = data.reduce((s, d) => s + d.value, 0);
  const slices = data.map((d) => ({ label: t(`common.status.${d.status}` as TKey), value: d.value, color: d.color }));

  return (
    <WidgetCard
      icon={<PackageCheck />}
      title={t("dashboard.ordersStatus.title")}
      subtitle={t("dashboard.ordersStatus.subtitle")}
      className="h-full"
    >
      <div className="h-44">
        <DonutChart
          data={slices}
          centerValue={formatNumber(total)}
          centerLabel={t("dashboard.ordersStatus.total")}
          valueFormatter={formatNumber}
        />
      </div>
      <ul className="mt-4 space-y-2">
        {slices.map((s) => {
          const pct = (s.value / total) * 100;
          return (
            <li key={s.label} className="flex items-center gap-2.5 text-sm">
              <span className="size-2.5 shrink-0 rounded-sm" style={{ background: s.color }} />
              <span className="min-w-0 flex-1 truncate text-muted-foreground">{s.label}</span>
              <span className="numeric font-semibold">{formatNumber(s.value)}</span>
              <span className="numeric w-11 text-end text-xs text-muted-foreground">{formatPercent(pct)}</span>
            </li>
          );
        })}
      </ul>
    </WidgetCard>
  );
}
