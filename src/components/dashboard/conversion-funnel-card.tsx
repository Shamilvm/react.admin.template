import { Filter, TrendingDown } from "lucide-react";
import { useT } from "@/i18n";
import { formatCompact } from "@/lib/utils";
import type { AnalyticsData } from "@/lib/mock/analytics";
import { formatPercent } from "./format";
import { WidgetCard } from "./widget-card";

const SHADES = ["bg-primary", "bg-primary/85", "bg-primary/70", "bg-primary/55", "bg-primary/40"];

export function ConversionFunnelCard({ data }: { data: AnalyticsData["conversionFunnel"] }) {
  const t = useT();
  const first = data[0]?.value ?? 1;
  const last = data[data.length - 1]?.value ?? 0;

  return (
    <WidgetCard
      icon={<Filter />}
      title={t("dashboard.funnel.title")}
      subtitle={t("dashboard.funnel.subtitle")}
      className="h-full"
    >
      <div className="mb-4 rounded-lg bg-success/10 px-3 py-2 text-xs font-semibold text-success">
        {t("dashboard.funnel.conversion", { percent: formatPercent((last / first) * 100, 1) })}
      </div>
      <ol className="space-y-1">
        {data.map((step, i) => {
          const width = Math.max(8, (step.value / first) * 100);
          const prev = data[i - 1];
          const drop = prev ? ((prev.value - step.value) / prev.value) * 100 : 0;
          return (
            <li key={step.step}>
              {prev && (
                <p className="flex items-center gap-1 py-0.5 ps-1 text-[10px] text-muted-foreground">
                  <TrendingDown className="size-3 text-destructive" />
                  {t("dashboard.funnel.dropoff", { percent: formatPercent(drop) })}
                </p>
              )}
              <div className="flex items-center gap-3">
                <div className="flex h-8 flex-1 items-center gap-2">
                  <div
                    className={`flex h-full items-center rounded-md px-2.5 transition-[width] duration-500 ${SHADES[i % SHADES.length]}`}
                    style={{ width: `${width}%` }}
                  >
                    {width >= 25 && (
                      <span className="truncate text-[11px] font-semibold text-primary-foreground">
                        {formatPercent((step.value / first) * 100, 1)}
                      </span>
                    )}
                  </div>
                  {width < 25 && (
                    <span className="shrink-0 text-[11px] font-semibold text-primary">
                      {formatPercent((step.value / first) * 100, 1)}
                    </span>
                  )}
                </div>
                <div className="w-28 shrink-0 text-end">
                  <p className="numeric text-sm font-semibold">{formatCompact(step.value)}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{t(`dashboard.funnel.steps.${step.step}`)}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </WidgetCard>
  );
}
