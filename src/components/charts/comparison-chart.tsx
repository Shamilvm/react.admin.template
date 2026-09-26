import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { formatCompact } from "@/lib/utils";
import { chartAxis, chartGrid, barRadius, seriesColor } from "./chart-theme";
import { ChartTooltip } from "./chart-tooltip";

export interface ComparisonSeries {
  key: string;
  label: string;
  color?: string;
}

export interface ComparisonChartProps {
  data: Record<string, unknown>[];
  xKey: string;
  series: ComparisonSeries[];
  valueFormatter?: (v: number) => string;
  height?: number | string;
  stacked?: boolean;
}

function ComparisonChart({
  data,
  xKey,
  series,
  valueFormatter,
  height = "100%",
  stacked,
}: ComparisonChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }} barGap={3}>
        <CartesianGrid {...chartGrid} />
        <XAxis dataKey={xKey} {...chartAxis} />
        <YAxis {...chartAxis} width={48} tickFormatter={(v: number) => formatCompact(v)} />
        <Tooltip
          content={<ChartTooltip valueFormatter={valueFormatter} />}
          cursor={{ fill: "hsl(var(--muted))" }}
        />
        {series.map((s, i) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.label}
            fill={s.color ?? seriesColor(i)}
            radius={barRadius}
            stackId={stacked ? "stack" : undefined}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export { ComparisonChart };
