import { Target } from "lucide-react";
import { useT } from "@/i18n";
import { cn, formatCurrency } from "@/lib/utils";
import type { AnalyticsData } from "@/lib/mock/analytics";
import { formatPercent } from "./format";
import { WidgetCard } from "./widget-card";

const SIZE = 220;
const STROKE = 18;
const R = (SIZE - STROKE) / 2;
const ARC = Math.PI * R;

export function GoalCard({ goal }: { goal: AnalyticsData["monthlyGoal"] }) {
  const t = useT();
  const pct = Math.min(100, (goal.achieved / goal.target) * 100);
  const onTrack = pct >= 75;
  const remaining = Math.max(0, goal.target - goal.achieved);

  return (
    <WidgetCard
      icon={<Target />}
      title={t("dashboard.goal.title")}
      subtitle={t("dashboard.goal.subtitle")}
      action={
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[11px] font-semibold",
            onTrack ? "bg-success/10 text-success" : "bg-warning/10 text-warning",
          )}
        >
          {onTrack ? t("dashboard.goal.onTrack") : t("dashboard.goal.behind")}
        </span>
      }
      className="h-full"
      contentClassName="flex flex-col"
    >
      <div className="relative mx-auto w-full max-w-[240px]" dir="ltr">
        <svg viewBox={`0 0 ${SIZE} ${SIZE / 2 + STROKE / 2}`} className="w-full" role="img" aria-label={formatPercent(pct)}>
          <defs>
            <linearGradient id="goal-gradient" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.55} />
              <stop offset="100%" stopColor="hsl(var(--primary))" />
            </linearGradient>
          </defs>
          <path
            d={`M ${STROKE / 2} ${SIZE / 2} A ${R} ${R} 0 0 1 ${SIZE - STROKE / 2} ${SIZE / 2}`}
            fill="none"
            stroke="hsl(var(--secondary))"
            strokeWidth={STROKE}
            strokeLinecap="round"
          />
          <path
            d={`M ${STROKE / 2} ${SIZE / 2} A ${R} ${R} 0 0 1 ${SIZE - STROKE / 2} ${SIZE / 2}`}
            fill="none"
            stroke="url(#goal-gradient)"
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={ARC}
            strokeDashoffset={ARC - (pct / 100) * ARC}
            className="transition-[stroke-dashoffset] duration-700"
          />
        </svg>
        <div className="absolute inset-x-0 bottom-0 text-center">
          <p className="numeric text-3xl font-bold tracking-tight">{formatPercent(pct)}</p>
          <p className="text-xs text-muted-foreground">{t("dashboard.goal.daysLeft", { count: goal.daysLeft })}</p>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-3 divide-x divide-border rounded-lg border text-center rtl:divide-x-reverse">
        {[
          { label: t("dashboard.goal.achieved"), value: goal.achieved, className: "text-primary" },
          { label: t("dashboard.goal.target"), value: goal.target },
          { label: t("dashboard.goal.remaining"), value: remaining },
        ].map((item) => (
          <div key={item.label} className="min-w-0 px-2 py-2.5">
            <dt className="truncate text-[11px] text-muted-foreground">{item.label}</dt>
            <dd className={cn("numeric mt-0.5 truncate text-sm font-bold", item.className)}>{formatCurrency(item.value)}</dd>
          </div>
        ))}
      </dl>
    </WidgetCard>
  );
}
