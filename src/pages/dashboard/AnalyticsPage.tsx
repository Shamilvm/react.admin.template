import * as React from "react";
import {
  Download,
  Users,
  Eye,
  MousePointer,
  Clock,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { ChartCard } from "@/components/charts/chart-card";
import { ComparisonChart } from "@/components/charts/comparison-chart";
import { TrendChart } from "@/components/charts/trend-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import { Tabs } from "@/components/ui/tabs";
import { useAnalytics } from "@/hooks/use-data";
import { formatCompact, formatNumber } from "@/lib/utils";
import { PageSpinner } from "@/components/ui/spinner";
import { downloadCsv } from "@/lib/csv";
import { useT } from "@/i18n";
import { formatDelta, monthLabel } from "@/components/dashboard";

function formatDuration(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  const unit = (value: number, u: "minute" | "second") =>
    formatNumber(value, { style: "unit", unit: u, unitDisplay: "narrow" });
  return m ? `${unit(m, "minute")} ${unit(s, "second")}` : unit(s, "second");
}

export default function AnalyticsPage() {
  const t = useT();
  const { data: analytics, isLoading } = useAnalytics();
  const [range, setRange] = React.useState("6");

  const timeTabs = [
    { id: "3", label: t("analytics.range.three") },
    { id: "6", label: t("analytics.range.six") },
    { id: "all", label: t("analytics.range.all") },
  ];
  const trafficSources = [
    { label: t("analytics.channels.direct"), value: 44, color: "var(--chart-1)" },
    { label: t("analytics.channels.organic"), value: 31, color: "var(--chart-2)" },
    { label: t("analytics.channels.social"), value: 16, color: "var(--chart-3)" },
    { label: t("analytics.channels.email"), value: 9, color: "var(--chart-4)" },
  ];
  const devices = [
    { label: t("analytics.devices.desktop"), value: 58, color: "var(--chart-1)" },
    { label: t("analytics.devices.mobile"), value: 36, color: "var(--chart-2)" },
    { label: t("analytics.devices.tablet"), value: 6, color: "var(--chart-3)" },
  ];

  if (isLoading || !analytics) {
    return <PageSpinner />;
  }

  const userGrowth = (range === "all" ? analytics.userGrowth : analytics.userGrowth.slice(-Number(range))).map((r) => ({
    ...r,
    label: monthLabel(r.month),
  }));

  const exportCsv = () =>
    downloadCsv(`user-growth-${range === "all" ? "all" : `${range}m`}`, userGrowth, [
      { header: t("analytics.csv.month"), value: (r) => r.label },
      { header: t("analytics.csv.newUsers"), value: (r) => r.new },
      { header: t("analytics.csv.returning"), value: (r) => r.returning },
      { header: t("analytics.csv.churned"), value: (r) => r.churned },
    ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("analytics.title")}
        description={t("analytics.description")}
        actions={
          <>
            <Tabs
              tabs={timeTabs}
              active={range}
              onChange={setRange}
              variant="pills"
            />
            <Button variant="outline" size="sm" onClick={exportCsv}>
              <Download className="size-4" />
              {t("common.actions.exportCsv")}
            </Button>
          </>
        }
      />

      {/* Metric Cards */}
      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatCard
          tone="primary"
          label={t("analytics.kpis.pageViews")}
          value={formatCompact(482_900)}
          icon={<Eye />}
          delta={{ value: formatDelta(21.4), direction: "up" }}
          caption={t("analytics.kpis.pageViewsCaption")}
          trend={[310, 332, 350, 341, 378, 402, 420, 455, 483]}
        />
        <StatCard
          tone="info"
          label={t("analytics.kpis.visitors")}
          value={formatCompact(128_400)}
          icon={<Users />}
          delta={{ value: formatDelta(14.8), direction: "up" }}
          caption={t("analytics.kpis.visitorsCaption")}
          trend={[92, 95, 101, 99, 108, 112, 118, 121, 128]}
        />
        <StatCard
          tone="success"
          label={t("analytics.kpis.conversion")}
          value={formatNumber(0.0384, { style: "percent", maximumFractionDigits: 2 })}
          icon={<MousePointer />}
          delta={{ value: formatDelta(0.6), direction: "up" }}
          caption={t("analytics.kpis.conversionCaption")}
          trend={[3.1, 3.2, 3.3, 3.25, 3.4, 3.5, 3.6, 3.7, 3.84]}
        />
        <StatCard
          tone="warning"
          label={t("analytics.kpis.session")}
          value={formatDuration(252)}
          icon={<Clock />}
          delta={{ value: `-${formatDuration(8)}`, direction: "down" }}
          caption={t("analytics.kpis.sessionCaption")}
          trend={[270, 266, 262, 265, 258, 256, 255, 260, 252]}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        <ChartCard
          title={t("analytics.acquisition.title")}
          subtitle={t("analytics.acquisition.subtitle")}
        >
          <div className="h-60 sm:h-72">
            <ComparisonChart
              data={userGrowth}
              xKey="label"
              series={[
                { key: "new", label: t("analytics.acquisition.newUsers"), color: "var(--chart-1)" },
                { key: "returning", label: t("analytics.acquisition.returning"), color: "var(--chart-2)" },
              ]}
              valueFormatter={formatNumber}
            />
          </div>
        </ChartCard>

        <ChartCard
          title={t("analytics.growth.title")}
          subtitle={t("analytics.growth.subtitle")}
        >
          <div className="h-60 sm:h-72">
            <TrendChart
              data={userGrowth}
              xKey="label"
              series={[
                { key: "new", label: t("analytics.growth.signups"), color: "hsl(var(--primary))" },
                { key: "churned", label: t("analytics.growth.churned"), color: "var(--chart-5)" },
              ]}
              valueFormatter={formatNumber}
            />
          </div>
        </ChartCard>
      </div>

      {/* Traffic Sources & Device Distribution */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        <ChartCard
          title={t("analytics.channels.title")}
          subtitle={t("analytics.channels.subtitle")}
        >
          <div className="h-60 sm:h-72">
            <DonutChart
              data={trafficSources}
              centerLabel={t("analytics.channels.center")}
              centerValue={t("analytics.channels.centerValue")}
            />
          </div>
        </ChartCard>

        <ChartCard
          title={t("analytics.devices.title")}
          subtitle={t("analytics.devices.subtitle")}
        >
          <div className="h-60 sm:h-72">
            <DonutChart
              data={devices}
              centerLabel={t("analytics.devices.center")}
              centerValue={t("analytics.devices.centerValue")}
            />
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
