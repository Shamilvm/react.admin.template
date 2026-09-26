import * as React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { formatCompact } from "@/lib/utils";
import { chartAxis, chartGrid, seriesColor } from "./chart-theme";
import { ChartTooltip } from "./chart-tooltip";

export interface TrendSeries {
  key: string;
  label: string;
  color?: string;
}

export interface TrendChartProps {
  data: Record<string, unknown>[];
  xKey: string;
  series: TrendSeries[];
  valueFormatter?: (v: number) => string;
  height?: number | string;
}

function TrendChart({ data, xKey, series, valueFormatter, height = "100%" }: TrendChartProps) {
  const gradientPrefix = React.useId().replace(/:/g, "");
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
        <defs>
          {series.map((s, i) => {
            const color = s.color ?? seriesColor(i);
            return (
              <linearGradient key={s.key} id={`${gradientPrefix}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.25} />
                <stop offset="100%" stopColor={color} stopOpacity={0.02} />
              </linearGradient>
            );
          })}
        </defs>
        <CartesianGrid {...chartGrid} />
        <XAxis dataKey={xKey} {...chartAxis} />
        <YAxis {...chartAxis} width={48} tickFormatter={(v: number) => formatCompact(v)} />
        <Tooltip
          content={<ChartTooltip valueFormatter={valueFormatter} />}
          cursor={{ stroke: "hsl(var(--border))", strokeWidth: 1 }}
        />
        {series.map((s, i) => {
          const color = s.color ?? seriesColor(i);
          return (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={color}
              strokeWidth={2}
              fill={`url(#${gradientPrefix}-${s.key})`}
              dot={false}
              activeDot={{ r: 4, fill: color, stroke: "hsl(var(--background))", strokeWidth: 2 }}
            />
          );
        })}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export { TrendChart };
