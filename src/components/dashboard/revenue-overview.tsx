import * as React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, LineChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TrendChart } from "@/components/charts/trend-chart";
import { useT } from "@/i18n";
import { cn, formatCompact, formatCurrency } from "@/lib/utils";
import type { AnalyticsData } from "@/lib/mock/analytics";
import { formatPercent, monthLabel } from "./format";
import { WidgetCard } from "./widget-card";

const SERIES = [
  { key: "revenue", color: "hsl(var(--primary))" },
  { key: "expenses", color: "var(--chart-2)" },
  { key: "profit", color: "var(--chart-7)" },
] as const;

type SeriesKey = (typeof SERIES)[number]["key"];

export function RevenueOverview({ data }: { data: AnalyticsData["revenueByMonth"] }) {
  const t = useT();
  const [hidden, setHidden] = React.useState<SeriesKey[]>([]);

  const chartData = React.useMemo(() => data.map((r) => ({ ...r, label: monthLabel(r.month) })), [data]);
  const totals = React.useMemo(
    () => ({
      revenue: data.reduce((s, r) => s + r.revenue, 0),
      expenses: data.reduce((s, r) => s + r.expenses, 0),
      profit: data.reduce((s, r) => s + r.profit, 0),
    }),
    [data],
  );
  const margin = (totals.profit / totals.revenue) * 100;

  const toggle = (key: SeriesKey) =>
    setHidden((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : prev.length < SERIES.length - 1 ? [...prev, key] : prev,
    );

  return (
    <WidgetCard
      icon={<LineChart />}
      title={t("dashboard.revenue.title")}
      subtitle={t("dashboard.revenue.subtitle")}
      action={
        <Link to="/dashboard/analytics">
          <Button variant="ghost" size="sm" className="h-8">
            {t("dashboard.revenue.details")}
            <ArrowUpRight className="size-3.5" />
          </Button>
        </Link>
      }
      className="h-full"
    >
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {SERIES.map((s) => {
          const off = hidden.includes(s.key);
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => toggle(s.key)}
              aria-pressed={!off}
              className={cn(
                "rounded-lg border p-2.5 text-start transition-colors hover:bg-muted/60",
                off && "opacity-50",
              )}
            >
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <span className="size-2 rounded-full" style={{ background: s.color }} />
                {t(`dashboard.revenue.${s.key}`)}
              </span>
              <span className="numeric mt-1 block text-base font-bold">{formatCompact(totals[s.key])}</span>
            </button>
          );
        })}
        <div className="rounded-lg border border-dashed p-2.5">
          <span className="text-[11px] font-medium text-muted-foreground">{t("dashboard.revenue.margin")}</span>
          <span className="numeric mt-1 block text-base font-bold text-success">{formatPercent(margin, 1)}</span>
        </div>
      </div>
      <div className="h-60 sm:h-72">
        <TrendChart
          data={chartData}
          xKey="label"
          series={SERIES.filter((s) => !hidden.includes(s.key)).map((s) => ({
            key: s.key,
            label: t(`dashboard.revenue.${s.key}`),
            color: s.color,
          }))}
          valueFormatter={formatCurrency}
        />
      </div>
    </WidgetCard>
  );
}
