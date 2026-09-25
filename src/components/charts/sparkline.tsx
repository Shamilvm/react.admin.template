import * as React from "react";
import { ResponsiveContainer, LineChart, Line, AreaChart, Area } from "recharts";
import { brandSeriesColor } from "./chart-theme";

export interface SparklineProps {
  data: number[];
  color?: string;
  height?: number | string;
  /** `area` adds a soft gradient fill under the line. */
  variant?: "line" | "area";
}

function Sparkline({ data, color, height = "100%", variant = "line" }: SparklineProps) {
  const gradientId = `spark-${React.useId().replace(/:/g, "")}`;
  const chartData = data.map((value, i) => ({ i, value }));
  const lineColor = color ?? brandSeriesColor;
  const margin = { top: 2, right: 2, bottom: 2, left: 2 };

  return (
    <ResponsiveContainer width="100%" height={height}>
      {variant === "area" ? (
        <AreaChart data={chartData} margin={margin}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity={0.3} />
              <stop offset="100%" stopColor={lineColor} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="value"
            stroke={lineColor}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      ) : (
        <LineChart data={chartData} margin={margin}>
          <Line
            type="monotone"
            dataKey="value"
            stroke={lineColor}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      )}
    </ResponsiveContainer>
  );
}

export { Sparkline };
