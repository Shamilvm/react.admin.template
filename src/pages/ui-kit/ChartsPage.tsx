import { DollarSign, Eye, UserPlus, Wallet } from "lucide-react";
import { TrendChart } from "@/components/charts/trend-chart";
import { ComparisonChart } from "@/components/charts/comparison-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import { BreakdownList } from "@/components/charts/breakdown-list";
import { Sparkline } from "@/components/charts/sparkline";
import { seriesColor } from "@/components/charts/chart-theme";
import { StatCard } from "@/components/ui/stat-card";
import { ProgressCircle } from "@/components/ui/progress";
import { formatDelta, monthLabel } from "@/components/dashboard";
import { useT, type TKey } from "@/i18n";
import { formatCompact, formatCurrency, formatNumber } from "@/lib/utils";
import { Showcase, ShowcasePage } from "./showcase";

const MONTHS = Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(2025, 9 + i, 1)).toISOString().slice(0, 10));
const REVENUE = [42, 45, 51, 48, 56, 61, 58, 66, 72, 69, 78, 84].map((v) => v * 1000);
const EXPENSES = [31, 33, 35, 34, 38, 40, 39, 43, 45, 44, 48, 50].map((v) => v * 1000);
const VISITORS = [12, 14, 13, 17, 19, 18, 22, 25, 24, 28, 31, 34].map((v) => v * 1000);
const SIGNUPS = [4, 5, 5, 6, 7, 7, 8, 9, 9, 11, 12, 13].map((v) => v * 100);

export default function ChartsPage() {
  const t = useT();
  const s = (k: string) => t(`uiKit.charts.series.${k}` as TKey);
  const monthly = MONTHS.map((m, i) => ({
    label: monthLabel(m),
    revenue: REVENUE[i],
    expenses: EXPENSES[i],
    profit: REVENUE[i] - EXPENSES[i],
    visitors: VISITORS[i],
    signups: SIGNUPS[i],
  }));
  const devices = monthly.slice(-6).map((m, i) => ({
    label: m.label,
    desktop: 5200 + i * 420,
    mobile: 6100 + i * 610,
    tablet: 900 + i * 60,
  }));
  const channels = [
    { label: s("direct"), value: 38_400 },
    { label: s("search"), value: 29_100 },
    { label: s("social"), value: 17_800 },
    { label: s("email"), value: 9_600 },
    { label: s("referral"), value: 6_200 },
  ];
  const channelTotal = channels.reduce((a, c) => a + c.value, 0);

  const sections = [
    { id: "trend", title: t("uiKit.charts.trend.title") },
    { id: "comparison", title: t("uiKit.charts.comparison.title") },
    { id: "stacked", title: t("uiKit.charts.stacked.title") },
    { id: "donut", title: t("uiKit.charts.donut.title") },
    { id: "sparklines", title: t("uiKit.charts.sparklines.title") },
    { id: "breakdown", title: t("uiKit.charts.breakdown.title") },
    { id: "rings", title: t("uiKit.charts.rings.title") },
  ];

  return (
    <ShowcasePage title={t("uiKit.charts.title")} description={t("uiKit.charts.description")} sections={sections}>
      <Showcase
        id="trend"
        title={t("uiKit.charts.trend.title")}
        description={t("uiKit.charts.trend.description")}
        code={`
import { TrendChart } from "@/components/charts/trend-chart";

<div className="h-72">
  <TrendChart data={rows} xKey="label" series={[{ key: "revenue", label: "Revenue" }, { key: "profit", label: "Profit" }]} />
</div>`}
      >
        <div className="h-72">
          <TrendChart
            data={monthly}
            xKey="label"
            series={[
              { key: "revenue", label: s("revenue") },
              { key: "profit", label: s("profit") },
            ]}
            valueFormatter={(v) => formatCurrency(v)}
          />
        </div>
      </Showcase>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Showcase
          id="comparison"
          title={t("uiKit.charts.comparison.title")}
          description={t("uiKit.charts.comparison.description")}
          code={`
<ComparisonChart data={rows} xKey="label" series={[{ key: "revenue", label: "Revenue" }, { key: "expenses", label: "Expenses" }]} />`}
        >
          <div className="h-64">
            <ComparisonChart
              data={monthly.slice(-6)}
              xKey="label"
              series={[
                { key: "revenue", label: s("revenue") },
                { key: "expenses", label: s("expenses") },
              ]}
              valueFormatter={(v) => formatCurrency(v)}
            />
          </div>
        </Showcase>
        <Showcase
          id="stacked"
          title={t("uiKit.charts.stacked.title")}
          description={t("uiKit.charts.stacked.description")}
          code={`
<ComparisonChart stacked data={rows} xKey="label" series={[{ key: "desktop", … }, { key: "mobile", … }, { key: "tablet", … }]} />`}
        >
          <div className="h-64">
            <ComparisonChart
              stacked
              data={devices}
              xKey="label"
              series={[
                { key: "desktop", label: s("desktop") },
                { key: "mobile", label: s("mobile") },
                { key: "tablet", label: s("tablet") },
              ]}
              valueFormatter={(v) => formatNumber(v)}
            />
          </div>
        </Showcase>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Showcase
          id="donut"
          title={t("uiKit.charts.donut.title")}
          description={t("uiKit.charts.donut.description")}
          code={`
<DonutChart data={[{ label: "Direct", value: 38400 }, …]} centerValue="101K" centerLabel="Total" />`}
        >
          <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-2">
            <div className="h-56">
              <DonutChart
                data={channels}
                centerValue={formatCompact(channelTotal)}
                centerLabel={s("total")}
                valueFormatter={(v) => formatNumber(v)}
              />
            </div>
            <ul className="space-y-2">
              {channels.map((c, i) => (
                <li key={c.label} className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full" style={{ background: seriesColor(i) }} />
                    {c.label}
                  </span>
                  <span className="numeric text-muted-foreground">{formatNumber(c.value / channelTotal, { style: "percent" })}</span>
                </li>
              ))}
            </ul>
          </div>
        </Showcase>
        <Showcase
          id="breakdown"
          title={t("uiKit.charts.breakdown.title")}
          description={t("uiKit.charts.breakdown.description")}
          code={`
<BreakdownList items={[{ label: "Direct", value: 38400, percent: 38 }, …]} valueFormatter={formatNumber} />`}
        >
          <BreakdownList
            items={channels.map((c) => ({ label: c.label, value: c.value, percent: (c.value / channelTotal) * 100 }))}
            valueFormatter={(v) => formatNumber(Number(v))}
          />
        </Showcase>
      </div>

      <Showcase
        id="sparklines"
        title={t("uiKit.charts.sparklines.title")}
        description={t("uiKit.charts.sparklines.description")}
        className="space-y-6"
        code={`
import { StatCard } from "@/components/ui/stat-card";
import { Sparkline } from "@/components/charts/sparkline";

<StatCard label="Revenue" value="$84,000" icon={<DollarSign />} delta={{ value: "+8.2%", direction: "up" }} trend={series} />
<Sparkline data={series} variant="area" color="hsl(var(--success))" />`}
      >
        <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
          <StatCard tone="primary" label={s("revenue")} value={formatCurrency(REVENUE[11])} icon={<DollarSign />} delta={{ value: formatDelta(8.7), direction: "up" }} trend={REVENUE} />
          <StatCard tone="warning" label={s("expenses")} value={formatCurrency(EXPENSES[11])} icon={<Wallet />} delta={{ value: formatDelta(4.2), direction: "up", favorable: false }} trend={EXPENSES} />
          <StatCard tone="info" label={s("visitors")} value={formatCompact(VISITORS[11])} icon={<Eye />} delta={{ value: formatDelta(9.7), direction: "up" }} trend={VISITORS} />
          <StatCard tone="violet" label={s("signups")} value={formatNumber(SIGNUPS[11])} icon={<UserPlus />} delta={{ value: formatDelta(0), direction: "neutral" }} trend={SIGNUPS} />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { data: REVENUE, color: "hsl(var(--success))", variant: "line" as const },
            { data: EXPENSES, color: "hsl(var(--destructive))", variant: "line" as const },
            { data: VISITORS, color: "hsl(var(--info))", variant: "area" as const },
            { data: SIGNUPS, color: "hsl(var(--primary))", variant: "area" as const },
          ].map((sp, i) => (
            <div key={i} className="h-12 rounded-lg border p-1">
              <Sparkline data={sp.data} color={sp.color} variant={sp.variant} />
            </div>
          ))}
        </div>
      </Showcase>

      <Showcase
        id="rings"
        title={t("uiKit.charts.rings.title")}
        description={t("uiKit.charts.rings.description")}
        className="flex flex-wrap items-center justify-around gap-6"
        code={`
<ProgressCircle value={72} size={96} strokeWidth={8}>
  <span className="text-lg font-bold">72%</span>
</ProgressCircle>`}
      >
        {[
          { label: s("goal"), value: 72 },
          { label: s("quota"), value: 45 },
          { label: s("storage"), value: 91 },
        ].map((r) => (
          <div key={r.label} className="flex flex-col items-center gap-2">
            <ProgressCircle value={r.value} size={104} strokeWidth={9}>
              <span className="numeric text-xl font-bold">{formatNumber(r.value / 100, { style: "percent" })}</span>
            </ProgressCircle>
            <span className="text-sm font-medium">{r.label}</span>
          </div>
        ))}
      </Showcase>
    </ShowcasePage>
  );
}
