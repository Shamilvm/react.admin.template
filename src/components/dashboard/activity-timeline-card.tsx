import { Activity, AlertTriangle, ShoppingCart, Star, Truck, UserPlus } from "lucide-react";
import { useT, type TFunction } from "@/i18n";
import { cn, formatCurrency, formatRelativeTime } from "@/lib/utils";
import type { ActivityKind, AnalyticsData } from "@/lib/mock/analytics";
import { WidgetCard } from "./widget-card";

type ActivityItem = AnalyticsData["activityFeed"][number];

const KIND_STYLE: Record<ActivityKind, { icon: React.ReactNode; className: string }> = {
  orderPlaced: { icon: <ShoppingCart />, className: "bg-primary/10 text-primary" },
  userRegistered: { icon: <UserPlus />, className: "bg-info/10 text-info" },
  orderShipped: { icon: <Truck />, className: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
  lowStock: { icon: <AlertTriangle />, className: "bg-warning/10 text-warning" },
  review: { icon: <Star />, className: "bg-amber-400/15 text-amber-600 dark:text-amber-400" },
};

function describe(t: TFunction, item: ActivityItem) {
  const p = item.params;
  switch (item.kind) {
    case "orderPlaced":
      return {
        title: t("dashboard.activity.orderPlaced", p),
        body: t("dashboard.activity.orderPlacedBody", { ...p, amount: formatCurrency(Number(p.amount)) }),
      };
    case "userRegistered":
      return { title: t("dashboard.activity.userRegistered", p), body: t("dashboard.activity.userRegisteredBody", p) };
    case "orderShipped":
      return { title: t("dashboard.activity.orderShipped", p), body: t("dashboard.activity.orderShippedBody", p) };
    case "lowStock":
      return { title: t("dashboard.activity.lowStock", p), body: t("dashboard.activity.lowStockBody", p) };
    case "review":
      return { title: t("dashboard.activity.review", p), body: t("dashboard.activity.reviewBody", p) };
  }
}

export function ActivityTimelineCard({ data }: { data: AnalyticsData["activityFeed"] }) {
  const t = useT();

  return (
    <WidgetCard
      icon={<Activity />}
      title={t("dashboard.activity.title")}
      subtitle={t("dashboard.activity.subtitle")}
      action={
        <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-75" />
            <span className="relative inline-flex size-1.5 rounded-full bg-success" />
          </span>
          {t("common.status.live")}
        </span>
      }
      className="h-full"
    >
      <ol className="relative">
        {data.map((item, i) => {
          const { title, body } = describe(t, item);
          const style = KIND_STYLE[item.kind];
          const isLast = i === data.length - 1;
          return (
            <li key={item.id} className="relative flex gap-3 pb-5 last:pb-0">
              {!isLast && <span aria-hidden="true" className="absolute start-4 top-9 -bottom-0 w-px -translate-x-1/2 bg-border rtl:translate-x-1/2" />}
              <span className={cn("relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full ring-4 ring-card [&_svg]:size-3.5", style.className)}>
                {style.icon}
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium leading-snug">{title}</p>
                  <time className="shrink-0 text-[11px] text-muted-foreground" dateTime={item.timestamp}>
                    {formatRelativeTime(item.timestamp)}
                  </time>
                </div>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {body}
                  {item.actor === "System" && <> · {t("dashboard.activity.system")}</>}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </WidgetCard>
  );
}
