import { CheckCircle2, Download, Mail, PlayCircle, ShoppingBag, Target, UserPlus } from "lucide-react";
import { WidgetCard } from "@/components/dashboard/widget-card";
import { formatDelta, formatPercent } from "@/components/dashboard/format";
import { useT } from "@/i18n";
import { cn, formatNumber } from "@/lib/utils";
import type { GoalKey, WebAnalyticsData } from "@/lib/mock/web-analytics";

const GOAL_ICONS: Record<GoalKey, typeof Target> = {
  signup: UserPlus,
  newsletter: Mail,
  purchase: ShoppingBag,
  demo: PlayCircle,
  download: Download,
};

export function GoalsCard({ data }: { data: WebAnalyticsData["goals"] }) {
  const t = useT();

  return (
    <WidgetCard
      icon={<Target />}
      title={t("analytics.goals.title")}
      subtitle={t("analytics.goals.subtitle")}
      className="h-full"
    >
      <ul className="space-y-4">
        {data.map((g) => {
          const Icon = GOAL_ICONS[g.goal];
          const progress = Math.min(100, (g.completions / g.target) * 100);
          const done = g.completions >= g.target;
          return (
            <li key={g.goal} className="flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                <Icon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-1.5 text-sm font-medium">
                    <span className="truncate">{t(`analytics.goals.items.${g.goal}`)}</span>
                    {done && <CheckCircle2 className="size-3.5 shrink-0 text-success" />}
                  </span>
                  <span
                    dir="ltr"
                    className={cn("numeric text-xs font-medium", g.delta >= 0 ? "text-success" : "text-destructive")}
                  >
                    {formatDelta(g.delta)}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn("h-full rounded-full", done ? "bg-success" : "bg-primary")}
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="mt-1 flex justify-between gap-2 text-[11px] text-muted-foreground">
                  <span className="numeric">
                    {t("analytics.goals.ofTarget", { value: formatNumber(g.completions), target: formatNumber(g.target) })}
                  </span>
                  <span>{t("analytics.goals.rate", { percent: formatPercent(g.rate, 2) })}</span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </WidgetCard>
  );
}
