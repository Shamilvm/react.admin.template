import * as React from "react";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from "recharts";
import { Radar as RadarIcon } from "lucide-react";
import { WidgetCard } from "@/components/dashboard/widget-card";
import { ChartLegend, ChartTooltip } from "@/components/charts/chart-tooltip";
import { useT } from "@/i18n";
import type { WebAnalyticsData } from "@/lib/mock/web-analytics";

const CURRENT = "hsl(var(--primary))";
const PREVIOUS = "var(--chart-1)";

export function ChannelRadarCard({ data }: { data: WebAnalyticsData["channelRadar"] }) {
  const t = useT();
  const chartData = React.useMemo(
    () => data.map((d) => ({ ...d, label: t(`analytics.radar.metrics.${d.metric}`) })),
    [data, t],
  );

  return (
    <WidgetCard
      icon={<RadarIcon />}
      title={t("analytics.radar.title")}
      subtitle={t("analytics.radar.subtitle")}
      className="h-full"
    >
      <div className="h-64 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={chartData} outerRadius="78%">
            <PolarGrid stroke="hsl(var(--border))" />
            <PolarAngleAxis dataKey="label" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
            <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
            <Tooltip content={<ChartTooltip />} />
            <Radar
              dataKey="previous"
              name={t("analytics.radar.previous")}
              stroke={PREVIOUS}
              fill={PREVIOUS}
              fillOpacity={0.12}
              strokeDasharray="4 3"
            />
            <Radar dataKey="current" name={t("analytics.radar.current")} stroke={CURRENT} fill={CURRENT} fillOpacity={0.3} strokeWidth={2} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      <ChartLegend
        className="mt-2 justify-center"
        items={[
          { label: t("analytics.radar.current"), color: CURRENT },
          { label: t("analytics.radar.previous"), color: PREVIOUS },
        ]}
      />
    </WidgetCard>
  );
}
