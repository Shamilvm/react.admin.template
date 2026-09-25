import { Link } from "react-router-dom";
import { Receipt } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { StatusBadge, type StatusBadgeProps } from "@/components/ui/status-badge";
import { useT, type TKey } from "@/i18n";
import { formatCurrency, formatRelativeTime } from "@/lib/utils";
import type { AnalyticsData } from "@/lib/mock/analytics";
import { WidgetCard } from "./widget-card";

type OrderStatus = AnalyticsData["recentOrders"][number]["status"];

const STATUS_TONE: Record<OrderStatus, StatusBadgeProps["tone"]> = {
  pending: "warning",
  processing: "info",
  shipped: "default",
  delivered: "success",
  cancelled: "destructive",
};

export function RecentOrdersCard({ data }: { data: AnalyticsData["recentOrders"] }) {
  const t = useT();

  return (
    <WidgetCard
      icon={<Receipt />}
      title={t("dashboard.recentOrders.title")}
      subtitle={t("dashboard.recentOrders.subtitle")}
      action={
        <Link to="/orders">
          <Button variant="ghost" size="sm" className="h-8">
            {t("common.actions.viewAll")}
          </Button>
        </Link>
      }
      className="h-full"
      contentClassName="px-0 pb-2 sm:px-0 sm:pb-2"
    >
      <div className="scrollbar-slim overflow-x-auto">
        <table className="w-full min-w-[34rem] text-sm">
          <thead>
            <tr className="border-y bg-muted/40 text-xs text-muted-foreground">
              <th className="px-4 py-2 text-start font-medium sm:px-5">{t("dashboard.recentOrders.order")}</th>
              <th className="px-3 py-2 text-start font-medium">{t("dashboard.recentOrders.customer")}</th>
              <th className="px-3 py-2 text-start font-medium">{t("dashboard.recentOrders.date")}</th>
              <th className="px-3 py-2 text-end font-medium">{t("dashboard.recentOrders.amount")}</th>
              <th className="px-4 py-2 text-end font-medium sm:px-5">{t("dashboard.recentOrders.status")}</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {data.map((o) => (
              <tr key={o.id} className="transition-colors hover:bg-muted/40">
                <td className="px-4 py-2.5 sm:px-5">
                  <Link to={`/orders/${o.id}`} className="font-mono text-xs font-semibold text-primary hover:underline">
                    {o.number}
                  </Link>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar name={o.customer.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{o.customer.name}</p>
                      <p className="truncate text-[11px] text-muted-foreground">{o.customer.email}</p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-xs text-muted-foreground">{formatRelativeTime(o.date)}</td>
                <td className="numeric whitespace-nowrap px-3 py-2.5 text-end font-semibold">{formatCurrency(o.amount)}</td>
                <td className="px-4 py-2.5 text-end sm:px-5">
                  <StatusBadge tone={STATUS_TONE[o.status]}>{t(`common.status.${o.status}` as TKey)}</StatusBadge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </WidgetCard>
  );
}
