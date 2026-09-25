import * as React from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Clock3 } from "lucide-react";
import { WidgetCard } from "@/components/dashboard/widget-card";
import { hourLabel } from "@/components/dashboard/format";
import { ChartLegend, ChartTooltip } from "@/components/charts/chart-tooltip";
import { chartAxis, chartGrid } from "@/components/charts/chart-theme";
import { useT } from "@/i18n";
import { formatCompact, formatNumber } from "@/lib/utils";
import type { WebAnalyticsData } from "@/lib/mock/web-analytics";

const TODAY = "hsl(var(--primary))";
const YESTERDAY = "hsl(var(--muted-foreground) / 0.35)";

export function HourlyTrafficCard({ data }: { data: WebAnalyticsData["hourlyTraffic"] }) {
  const t = useT();
  const chartData = React.useMemo(() => data.map((d) => ({ ...d, label: hourLabel(d.hour) })), [data]);
  const peak = data.reduce((a, b) => (b.today > a.today ? b : a));

  return (
    <WidgetCard
      icon={<Clock3 />}
      title={t("analytics.hourly.title")}
      subtitle={t("analytics.hourly.subtitle")}
      className="h-full"
      action={
        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
          {t("analytics.hourly.peak", { hour: hourLabel(peak.hour) })}
        </span>
      }
    >
      <ChartLegend
        className="mb-3"
        items={[
          { label: t("analytics.hourly.today"), color: TODAY },
          { label: t("analytics.hourly.yesterday"), color: YESTERDAY },
        ]}
      />
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barGap={1} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid {...chartGrid} />
            <XAxis dataKey="label" {...chartAxis} interval="preserveStartEnd" minTickGap={16} />
            <YAxis {...chartAxis} width={36} tickFormatter={(v: number) => formatCompact(v)} />
            <Tooltip content={<ChartTooltip valueFormatter={(v) => formatNumber(v)} />} cursor={{ fill: "hsl(var(--muted))", opacity: 0.5 }} />
            <Bar dataKey="yesterday" name={t("analytics.hourly.yesterday")} fill={YESTERDAY} radius={[2, 2, 0, 0]} />
            <Bar dataKey="today" name={t("analytics.hourly.today")} fill={TODAY} radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </WidgetCard>
  );
}
