import * as React from "react";
import { Clock, DollarSign, Download, Eye, Layers, LogOut, MousePointer, UserPlus, Users } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { ChartCard } from "@/components/charts/chart-card";
import { ComparisonChart } from "@/components/charts/comparison-chart";
import { TrendChart } from "@/components/charts/trend-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import { Tabs } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useAnalytics, useWebAnalytics } from "@/hooks/use-data";
import { formatCompact, formatCurrency, formatNumber } from "@/lib/utils";
import { downloadCsv } from "@/lib/csv";
import { useT } from "@/i18n";
import { deltaDirection, formatDelta, formatPercent, monthLabel } from "@/components/dashboard";
import {
  CampaignsCard,
  ChannelRadarCard,
  CohortRetentionCard,
  CountriesCard,
  DemographicsCard,
  GoalsCard,
  HourlyTrafficCard,
  RealtimeCard,
  ReferrersCard,
  SatisfactionCard,
  SearchKeywordsCard,
  SessionDurationCard,
  TechnologyCard,
  TopPagesCard,
  TrafficOverviewCard,
  WebVitalsCard,
  formatDuration,
} from "@/components/analytics";

function AnalyticsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-9 w-64" />
      </div>
      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-36 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        <Skeleton className="h-96 rounded-xl xl:col-span-2" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const t = useT();
  const { data: analytics, isLoading } = useAnalytics();
  const { data: web, isLoading: webLoading } = useWebAnalytics();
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

  if (isLoading || webLoading || !analytics || !web) {
    return <AnalyticsSkeleton />;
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

  const { bounceRate, pagesPerSession, newVisitors, revenuePerVisitor } = web.extraKpis;
  const kpiDelta = (delta: number, favorable?: boolean) => ({
    value: formatDelta(delta),
    direction: deltaDirection(delta),
    favorable,
  });

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title={t("analytics.title")}
        description={t("analytics.description")}
        actions={
          <>
            <Tabs tabs={timeTabs} active={range} onChange={setRange} variant="pills" />
            <Button variant="outline" size="sm" onClick={exportCsv}>
              <Download className="size-4" />
              {t("common.actions.exportCsv")}
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatCard
          tone="primary"
          label={t("analytics.kpis.pageViews")}
          value={formatCompact(482_900)}
          icon={<Eye />}
          delta={kpiDelta(21.4)}
          caption={t("analytics.kpis.pageViewsCaption")}
          trend={[310, 332, 350, 341, 378, 402, 420, 455, 483]}
        />
        <StatCard
          tone="info"
          label={t("analytics.kpis.visitors")}
          value={formatCompact(128_400)}
          icon={<Users />}
          delta={kpiDelta(14.8)}
          caption={t("analytics.kpis.visitorsCaption")}
          trend={[92, 95, 101, 99, 108, 112, 118, 121, 128]}
        />
        <StatCard
          tone="success"
          label={t("analytics.kpis.conversion")}
          value={formatPercent(3.84, 2)}
          icon={<MousePointer />}
          delta={kpiDelta(0.6)}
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
        <StatCard
          tone="destructive"
          label={t("analytics.kpis.bounce")}
          value={formatPercent(bounceRate.value, 1)}
          icon={<LogOut />}
          delta={kpiDelta(bounceRate.delta, bounceRate.delta < 0)}
          caption={t("analytics.kpis.bounceCaption")}
          trend={bounceRate.trend}
        />
        <StatCard
          tone="violet"
          label={t("analytics.kpis.pagesPerSession")}
          value={formatNumber(pagesPerSession.value, { maximumFractionDigits: 2 })}
          icon={<Layers />}
          delta={kpiDelta(pagesPerSession.delta)}
          caption={t("analytics.kpis.pagesPerSessionCaption")}
          trend={pagesPerSession.trend}
        />
        <StatCard
          tone="info"
          label={t("analytics.kpis.newVisitors")}
          value={formatPercent(newVisitors.value, 1)}
          icon={<UserPlus />}
          delta={kpiDelta(newVisitors.delta)}
          caption={t("analytics.kpis.newVisitorsCaption")}
          trend={newVisitors.trend}
        />
        <StatCard
          tone="success"
          label={t("analytics.kpis.revenuePerVisitor")}
          value={formatCurrency(revenuePerVisitor.value, "USD", 2)}
          icon={<DollarSign />}
          delta={kpiDelta(revenuePerVisitor.delta)}
          caption={t("analytics.kpis.revenuePerVisitorCaption")}
          trend={revenuePerVisitor.trend}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <TrafficOverviewCard data={web.dailyTraffic} />
        </div>
        <RealtimeCard data={web.realtime} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        <ChartCard title={t("analytics.acquisition.title")} subtitle={t("analytics.acquisition.subtitle")}>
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
        <ChartCard title={t("analytics.growth.title")} subtitle={t("analytics.growth.subtitle")}>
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

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <HourlyTrafficCard data={web.hourlyTraffic} />
        </div>
        <SessionDurationCard data={web.sessionDuration} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
        <ChartCard title={t("analytics.channels.title")} subtitle={t("analytics.channels.subtitle")}>
          <div className="h-60 sm:h-72">
            <DonutChart
              data={trafficSources}
              centerLabel={t("analytics.channels.center")}
              centerValue={t("analytics.channels.centerValue")}
            />
          </div>
        </ChartCard>
        <ChartCard title={t("analytics.devices.title")} subtitle={t("analytics.devices.subtitle")}>
          <div className="h-60 sm:h-72">
            <DonutChart
              data={devices}
              centerLabel={t("analytics.devices.center")}
              centerValue={t("analytics.devices.centerValue")}
            />
          </div>
        </ChartCard>
        <div className="md:col-span-2 xl:col-span-1">
          <ChannelRadarCard data={web.channelRadar} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <TopPagesCard data={web.topPages} />
        </div>
        <ReferrersCard data={web.referrers} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
        <CountriesCard data={web.visitorsByCountry} />
        <TechnologyCard browsers={web.browsers} operatingSystems={web.operatingSystems} />
        <div className="md:col-span-2 xl:col-span-1">
          <DemographicsCard data={web.demographics} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <CohortRetentionCard data={web.cohorts} />
        </div>
        <GoalsCard data={web.goals} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <CampaignsCard data={web.campaigns} />
        </div>
        <SatisfactionCard data={web.satisfaction} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <SearchKeywordsCard data={web.keywords} />
        </div>
        <WebVitalsCard data={web.webVitals} />
      </div>
    </div>
  );
}
