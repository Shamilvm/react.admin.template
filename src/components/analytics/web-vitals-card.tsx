import { Gauge } from "lucide-react";
import { WidgetCard } from "@/components/dashboard/widget-card";
import { formatPercent } from "@/components/dashboard/format";
import { useT } from "@/i18n";
import { cn, formatNumber } from "@/lib/utils";
import type { WebAnalyticsData } from "@/lib/mock/web-analytics";

type Status = "good" | "needsImprovement" | "poor";

const STATUS_STYLES: Record<Status, string> = {
  good: "bg-success/10 text-success",
  needsImprovement: "bg-warning/10 text-warning",
  poor: "bg-destructive/10 text-destructive",
};

function formatVital(value: number, unit: "s" | "ms" | "") {
  if (unit === "s") return formatNumber(value, { style: "unit", unit: "second", unitDisplay: "narrow", maximumFractionDigits: 2 });
  if (unit === "ms") return formatNumber(value, { style: "unit", unit: "millisecond", unitDisplay: "narrow" });
  return formatNumber(value, { maximumFractionDigits: 2 });
}

export function WebVitalsCard({ data }: { data: WebAnalyticsData["webVitals"] }) {
  const t = useT();
  const status = (v: WebAnalyticsData["webVitals"][number]): Status =>
    v.value <= v.good ? "good" : v.value <= v.poor ? "needsImprovement" : "poor";
  const passed = data.filter((v) => status(v) === "good").length;

  return (
    <WidgetCard
      icon={<Gauge />}
      title={t("analytics.vitals.title")}
      subtitle={t("analytics.vitals.subtitle")}
      className="h-full"
    >
      <p className="mb-4 text-xs font-medium text-muted-foreground">
        {t("analytics.vitals.passing", { passed: formatNumber(passed), total: formatNumber(data.length) })}
      </p>
      <ul className="space-y-4">
        {data.map((v) => {
          const s = status(v);
          return (
            <li key={v.key}>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wide">{v.key}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{t(`analytics.vitals.metrics.${v.key}`)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="numeric text-sm font-bold">{formatVital(v.value, v.unit)}</span>
                  <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", STATUS_STYLES[s])}>
                    {t(`analytics.vitals.${s}`)}
                  </span>
                </div>
              </div>
              <div className="mt-1.5 flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full">
                {(["good", "needsImprovement", "poor"] as const).map((k, i) => (
                  <div
                    key={k}
                    className={cn(
                      "h-full first:rounded-s-full last:rounded-e-full",
                      k === "good" ? "bg-success" : k === "poor" ? "bg-destructive" : "bg-warning",
                    )}
                    style={{ width: `${v.distribution[i]}%` }}
                    title={`${t(`analytics.vitals.${k}`)}: ${formatPercent(v.distribution[i])}`}
                  />
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </WidgetCard>
  );
}
