import { DollarSign, ShoppingCart, Users, Wallet } from "lucide-react";
import { StatCard } from "@/components/ui/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ActivityTimelineCard,
  ConversionFunnelCard,
  GoalCard,
  OrderHeatmapCard,
  OrdersStatusCard,
  RecentOrdersCard,
  RevenueOverview,
  SalesByRegionCard,
  TopPerformersCard,
  TopProductsCard,
  TrafficSourcesCard,
  UpcomingEventsCard,
  WelcomeBanner,
  deltaDirection,
  formatDelta,
  monthLabel,
} from "@/components/dashboard";
import { useAnalytics } from "@/hooks/use-data";
import { useT } from "@/i18n";
import { downloadCsv } from "@/lib/csv";
import { formatCurrency, formatNumber } from "@/lib/utils";

function DashboardSkeleton() {
  return (
    <div className="space-y-4 sm:space-y-6" aria-busy="true">
      <Skeleton className="h-44 w-full rounded-2xl" />
      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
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

export default function DashboardPage() {
  const t = useT();
  const { data, isLoading } = useAnalytics();

  if (isLoading || !data) return <DashboardSkeleton />;

  const { kpis } = data;
  const caption = t("common.time.vsLastMonth");

  const exportReport = () =>
    downloadCsv(`revenue-${new Date().getFullYear()}`, data.revenueByMonth, [
      { header: t("dashboard.revenue.month"), value: (r) => monthLabel(r.month) },
      { header: t("dashboard.revenue.revenue"), value: (r) => r.revenue },
      { header: t("dashboard.revenue.expenses"), value: (r) => r.expenses },
      { header: t("dashboard.revenue.profit"), value: (r) => r.profit },
    ]);

  return (
    <div className="space-y-4 sm:space-y-6">
      <WelcomeBanner today={data.today} onExport={exportReport} />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatCard
          tone="primary"
          label={t("dashboard.kpis.revenue")}
          value={formatCurrency(kpis.revenue.value)}
          icon={<DollarSign />}
          delta={{ value: formatDelta(kpis.revenue.delta), direction: deltaDirection(kpis.revenue.delta) }}
          caption={caption}
          trend={kpis.revenue.trend}
        />
        <StatCard
          tone="info"
          label={t("dashboard.kpis.orders")}
          value={formatNumber(kpis.orders.value)}
          icon={<ShoppingCart />}
          delta={{ value: formatDelta(kpis.orders.delta), direction: deltaDirection(kpis.orders.delta) }}
          caption={caption}
          trend={kpis.orders.trend}
        />
        <StatCard
          tone="violet"
          label={t("dashboard.kpis.customers")}
          value={formatNumber(kpis.customers.value)}
          icon={<Users />}
          delta={{ value: formatDelta(kpis.customers.delta), direction: deltaDirection(kpis.customers.delta) }}
          caption={caption}
          trend={kpis.customers.trend}
        />
        <StatCard
          tone="warning"
          label={t("dashboard.kpis.aov")}
          value={formatCurrency(kpis.avgOrderValue.value)}
          icon={<Wallet />}
          delta={{ value: formatDelta(kpis.avgOrderValue.delta), direction: deltaDirection(kpis.avgOrderValue.delta) }}
          caption={caption}
          trend={kpis.avgOrderValue.trend}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <RevenueOverview data={data.revenueByMonth} />
        </div>
        <GoalCard goal={data.monthlyGoal} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
        <OrdersStatusCard data={data.ordersByStatus} />
        <TrafficSourcesCard data={data.trafficSources} />
        <div className="md:col-span-2 xl:col-span-1">
          <SalesByRegionCard data={data.salesByRegion} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <RecentOrdersCard data={data.recentOrders} />
        </div>
        <TopProductsCard data={data.topProducts} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <OrderHeatmapCard data={data.orderHeatmap} />
        </div>
        <ConversionFunnelCard data={data.conversionFunnel} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
        <TopPerformersCard data={data.topPerformers} />
        <ActivityTimelineCard data={data.activityFeed} />
        <div className="md:col-span-2 xl:col-span-1">
          <UpcomingEventsCard data={data.upcomingEvents} />
        </div>
      </div>
    </div>
  );
}
