import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { seriesColor } from "./chart-theme";
import { ChartTooltip } from "./chart-tooltip";

export interface DonutSlice {
  label: string;
  value: number;
  color?: string;
}

export interface DonutChartProps {
  data: DonutSlice[];
  centerValue?: string;
  centerLabel?: string;
  valueFormatter?: (v: number) => string;
  height?: number | string;
}

function DonutChart({
  data,
  centerValue,
  centerLabel,
  valueFormatter,
  height = "100%",
}: DonutChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="label"
          cx="50%"
          cy="50%"
          innerRadius="55%"
          outerRadius="80%"
          paddingAngle={2}
          startAngle={90}
          endAngle={-270}
        >
          {data.map((slice, i) => (
            <Cell
              key={`cell-${i}`}
              fill={slice.color ?? seriesColor(i)}
              stroke="hsl(var(--background))"
              strokeWidth={2}
            />
          ))}
        </Pie>
        <Tooltip content={<ChartTooltip valueFormatter={valueFormatter} />} />
        {(centerValue || centerLabel) && (
          <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central">
            {centerValue && (
              <tspan
                x="50%"
                dy={centerLabel ? "-0.4em" : "0"}
                fontSize={20}
                fontWeight={700}
                fill="hsl(var(--foreground))"
              >
                {centerValue}
              </tspan>
            )}
            {centerLabel && (
              <tspan
                x="50%"
                dy={centerValue ? "1.4em" : "0"}
                fontSize={11}
                fill="hsl(var(--muted-foreground))"
              >
                {centerLabel}
              </tspan>
            )}
          </text>
        )}
      </PieChart>
    </ResponsiveContainer>
  );
}

export { DonutChart };
