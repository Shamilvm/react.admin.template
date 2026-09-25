import { Smile, Star } from "lucide-react";
import { WidgetCard } from "@/components/dashboard/widget-card";
import { formatPercent } from "@/components/dashboard/format";
import { Sparkline } from "@/components/charts/sparkline";
import { useT } from "@/i18n";
import { formatNumber } from "@/lib/utils";
import type { WebAnalyticsData } from "@/lib/mock/web-analytics";

const SEGMENTS = [
  { key: "promoters", className: "bg-success" },
  { key: "passives", className: "bg-warning" },
  { key: "detractors", className: "bg-destructive" },
] as const;

export function SatisfactionCard({ data }: { data: WebAnalyticsData["satisfaction"] }) {
  const t = useT();

  return (
    <WidgetCard
      icon={<Smile />}
      title={t("analytics.satisfaction.title")}
      subtitle={t("analytics.satisfaction.subtitle")}
      className="h-full"
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-muted-foreground">{t("analytics.satisfaction.nps")}</p>
          <p className="numeric text-4xl font-bold tracking-tight">{formatNumber(data.nps, { signDisplay: "exceptZero" })}</p>
          <p className="mt-0.5 text-xs font-medium text-success">
            {t("analytics.satisfaction.npsChange", {
              value: formatNumber(data.npsDelta, { signDisplay: "exceptZero" }),
            })}
          </p>
        </div>
        <div className="h-14 w-28">
          <Sparkline data={data.trend} variant="area" color="hsl(var(--success))" />
        </div>
      </div>

      <div className="mt-5 flex h-3 w-full gap-0.5 overflow-hidden rounded-full">
        {SEGMENTS.map((s) => (
          <div
            key={s.key}
            className={`${s.className} h-full first:rounded-s-full last:rounded-e-full`}
            style={{ width: `${data[s.key]}%` }}
          />
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {SEGMENTS.map((s) => (
          <div key={s.key}>
            <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className={`size-2 rounded-full ${s.className}`} />
              <span className="truncate">{t(`analytics.satisfaction.${s.key}`)}</span>
            </span>
            <p className="numeric text-sm font-bold">{formatPercent(data[s.key])}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 rounded-lg border p-3">
        <div>
          <p className="text-xs text-muted-foreground">{t("analytics.satisfaction.csat")}</p>
          <p className="numeric text-lg font-bold">
            {formatNumber(data.csat, { minimumFractionDigits: 1 })}
            <span className="text-xs font-medium text-muted-foreground"> / {formatNumber(5)}</span>
          </p>
        </div>
        <div className="text-end">
          <div className="flex justify-end gap-0.5" dir="ltr">
            {Array.from({ length: 5 }, (_, i) => (
              <Star
                key={i}
                className="size-4"
                fill={i < Math.round(data.csat) ? "hsl(var(--warning))" : "transparent"}
                stroke="hsl(var(--warning))"
              />
            ))}
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {t("analytics.satisfaction.responses", { count: data.responses })}
          </p>
        </div>
      </div>
    </WidgetCard>
  );
}
