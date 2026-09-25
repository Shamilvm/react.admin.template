import * as React from "react";
import { Area, Bar, CartesianGrid, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Activity } from "lucide-react";
import { WidgetCard } from "@/components/dashboard/widget-card";
import { ChartTooltip } from "@/components/charts/chart-tooltip";
import { chartAxis, chartGrid } from "@/components/charts/chart-theme";
import { useT } from "@/i18n";
import { cn, formatCompact, formatNumber } from "@/lib/utils";
import type { WebAnalyticsData } from "@/lib/mock/web-analytics";
import { formatPercent } from "@/components/dashboard/format";
import { shortDate } from "./format";

type Metric = "visitors" | "sessions" | "pageViews" | "bounceRate";

const METRICS: { key: Metric; color: string }[] = [
  { key: "visitors", color: "hsl(var(--primary))" },
  { key: "sessions", color: "var(--chart-1)" },
  { key: "pageViews", color: "var(--chart-7)" },
  { key: "bounceRate", color: "var(--chart-2)" },
];

export function TrafficOverviewCard({ data }: { data: WebAnalyticsData["dailyTraffic"] }) {
  const t = useT();
  const [metric, setMetric] = React.useState<Metric>("visitors");
  const gradientId = React.useId().replace(/:/g, "");
  const active = METRICS.find((m) => m.key === metric)!;
  const isRate = metric === "bounceRate";

  const chartData = React.useMemo(() => data.map((d) => ({ ...d, label: shortDate(d.date) })), [data]);
  const summary = (key: Metric) => {
    const values = data.map((d) => d[key]);
    const sum = values.reduce((a, b) => a + b, 0);
    return key === "bounceRate" ? formatPercent(sum / values.length, 1) : formatCompact(sum);
  };
  const fmt = (v: number) => (isRate ? formatPercent(v, 1) : formatNumber(v));

  return (
    <WidgetCard
      icon={<Activity />}
      title={t("analytics.overview.title")}
      subtitle={t("analytics.overview.subtitle")}
      className="h-full"
      contentClassName="flex flex-col"
    >
      <div role="tablist" className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {METRICS.map((m) => (
          <button
            key={m.key}
            type="button"
            role="tab"
            aria-selected={metric === m.key}
            onClick={() => setMetric(m.key)}
            className={cn(
              "relative overflow-hidden rounded-lg border p-2.5 text-start transition-colors hover:bg-muted/60",
              metric === m.key && "border-primary/40 bg-primary/5",
            )}
          >
            <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
              <span className="size-2 rounded-full" style={{ background: m.color }} />
              {t(`analytics.overview.${m.key}`)}
            </span>
            <span className="numeric mt-1 block text-base font-bold">{summary(m.key)}</span>
            <span className="text-[10px] text-muted-foreground">
              {m.key === "bounceRate" ? t("analytics.overview.average") : t("analytics.overview.total")}
            </span>
            {metric === m.key && <span className="absolute inset-x-0 bottom-0 h-0.5" style={{ background: m.color }} />}
          </button>
        ))}
      </div>
      <div className="min-h-64 flex-1 sm:min-h-72">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={active.color} stopOpacity={0.28} />
                <stop offset="100%" stopColor={active.color} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid {...chartGrid} />
            <XAxis dataKey="label" {...chartAxis} interval="preserveStartEnd" minTickGap={24} />
            <YAxis
              {...chartAxis}
              width={44}
              tickFormatter={(v: number) => (isRate ? `${v}%` : formatCompact(v))}
              domain={isRate ? [0, "auto"] : undefined}
            />
            <Tooltip content={<ChartTooltip valueFormatter={fmt} />} cursor={{ fill: "hsl(var(--muted))", opacity: 0.5 }} />
            {!isRate && (
              <Bar dataKey={metric} name={t(`analytics.overview.${metric}`)} fill={active.color} fillOpacity={0.18} radius={[3, 3, 0, 0]} />
            )}
            <Area
              type="monotone"
              dataKey={metric}
              name={t(`analytics.overview.${metric}`)}
              stroke={active.color}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={{ r: 4, fill: active.color, stroke: "hsl(var(--background))", strokeWidth: 2 }}
              tooltipType={isRate ? undefined : "none"}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </WidgetCard>
  );
}
