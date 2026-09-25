/**
 * Chart theming utilities — mirrors react-theme-main's chart-theme.ts.
 * Uses CSS variables defined in globals.css so charts automatically
 * recolour when the user switches palette or dark mode.
 */

/** Returns the CSS variable value for chart slot N (1-indexed). */
export function seriesColor(index: number): string {
  const slot = (index % 8) + 1;
  return `var(--chart-${slot})`;
}

/** Soft version — same hue, 40% opacity, for stacked/area fills. */
export function seriesColorSoft(index: number): string {
  return `color-mix(in srgb, ${seriesColor(index)} 40%, transparent)`;
}

/** The brand colour for charts that represent a single brand metric. */
export const brandSeriesColor = "hsl(var(--brand-primary))";
export const brandSeriesColorSoft = "hsl(var(--brand-primary) / 0.2)";

/** The muted colour for a secondary/negative series. */
export const mutedSeriesColor = "hsl(var(--muted-foreground))";

/** Standard recharts axis props. */
export const chartAxis = {
  tick: { fill: "hsl(var(--muted-foreground))", fontSize: 11 },
  axisLine: { stroke: "hsl(var(--border))" },
  tickLine: false as const,
};

/** Standard recharts grid props. */
export const chartGrid = {
  strokeDasharray: "3 3",
  stroke: "hsl(var(--border))",
  vertical: false,
};

/** Standard bar radius. */
export const barRadius: [number, number, number, number] = [4, 4, 0, 0];
