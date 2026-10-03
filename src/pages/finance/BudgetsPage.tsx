import { AlertTriangle, PiggyBank, Target, TrendingDown, Wallet } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Progress } from "@/components/ui/progress";
import { StatusBadge, type StatusBadgeProps } from "@/components/ui/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ComparisonChart } from "@/components/charts/comparison-chart";
import { Sparkline } from "@/components/charts/sparkline";
import { WidgetCard } from "@/components/dashboard";
import { useBudgets } from "@/hooks/use-finance";
import { useT } from "@/i18n";
import type { Budget } from "@/lib/mock/finance";
import { cn, formatCurrency, formatNumber } from "@/lib/utils";
import { SummaryTile } from "./summary-tile";

type Health = "onTrack" | "atRisk" | "over";

/** Months elapsed in the fiscal year (Jan–Sep seeded). */
const ELAPSED = 9;

function health(b: Budget): Health {
  const projected = (b.actual / ELAPSED) * 12;
  if (b.actual > b.budget) return "over";
  if (projected > b.budget) return "atRisk";
  return "onTrack";
}

const HEALTH_TONE: Record<Health, NonNullable<StatusBadgeProps["tone"]>> = {
  onTrack: "success",
  atRisk: "warning",
  over: "destructive",
};

const HEALTH_BAR: Record<Health, string> = {
  onTrack: "bg-success",
  atRisk: "bg-warning",
  over: "bg-destructive",
};

export default function BudgetsPage() {
  const t = useT();
  const { data, isLoading } = useBudgets();

  if (isLoading || !data) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-12 w-1/2" />
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  const total = data.reduce((s, b) => s + b.budget, 0);
  const spent = data.reduce((s, b) => s + b.actual, 0);
  const over = data.filter((b) => b.actual > b.budget);
  const pct = (v: number) => formatNumber(v, { style: "percent", maximumFractionDigits: 0 });

  return (
    <div className="space-y-6">
      <PageHeader title={t("finance.budgets.title")} description={t("finance.budgets.description")} />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <SummaryTile
          label={t("finance.budgets.summary.total")}
          value={formatCurrency(total)}
          caption={t("finance.budgets.summary.departments", { count: data.length })}
          icon={<Target />}
          className="bg-primary/10 text-primary"
        />
        <SummaryTile
          label={t("finance.budgets.summary.spent")}
          value={formatCurrency(spent)}
          caption={t("finance.budgets.summary.used", { percent: pct(spent / total) })}
          icon={<Wallet />}
          className="bg-info/10 text-info"
        />
        <SummaryTile
          label={t("finance.budgets.summary.remaining")}
          value={formatCurrency(total - spent)}
          caption={pct((total - spent) / total)}
          icon={<PiggyBank />}
          className="bg-success/10 text-success"
        />
        <SummaryTile
          label={t("finance.budgets.summary.over")}
          value={formatNumber(over.length)}
          caption={over.map((b) => b.department).join(", ") || "—"}
          icon={<AlertTriangle />}
          className="bg-destructive/10 text-destructive"
        />
      </div>

      <WidgetCard
        icon={<TrendingDown />}
        title={t("finance.budgets.chart.title")}
        subtitle={t("finance.budgets.chart.subtitle")}
      >
        <div className="h-72">
          <ComparisonChart
            data={data.map((b) => ({ department: b.department, budget: b.budget, actual: b.actual }))}
            xKey="department"
            series={[
              { key: "budget", label: t("finance.budgets.chart.budget"), color: "hsl(var(--muted-foreground) / 0.35)" },
              { key: "actual", label: t("finance.budgets.chart.actual") },
            ]}
            valueFormatter={(v) => formatCurrency(v)}
          />
        </div>
      </WidgetCard>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
        {data.map((b) => {
          const h = health(b);
          const used = b.actual / b.budget;
          const left = b.budget - b.actual;
          const projected = (b.actual / ELAPSED) * 12;
          return (
            <section key={b.id} className="flex flex-col rounded-xl border bg-card p-4 shadow-card sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold">{b.department}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {t("finance.budgets.card.of", { amount: formatCurrency(b.budget) })}
                  </p>
                </div>
                <StatusBadge tone={HEALTH_TONE[h]}>{t(`finance.budgets.health.${h}`)}</StatusBadge>
              </div>

              <div className="mt-4 flex items-end justify-between gap-2">
                <div>
                  <p className="text-xs text-muted-foreground">{t("finance.budgets.card.spent")}</p>
                  <p className="numeric text-2xl font-bold">{formatCurrency(b.actual)}</p>
                </div>
                <p className={cn("numeric text-sm font-semibold", h === "over" ? "text-destructive" : "text-muted-foreground")}>
                  {pct(used)}
                </p>
              </div>
              <Progress
                className="mt-2"
                value={Math.min(100, used * 100)}
                indicatorClassName={HEALTH_BAR[h]}
              />
              <p className={cn("mt-2 text-xs", left < 0 ? "font-medium text-destructive" : "text-muted-foreground")}>
                {left >= 0
                  ? t("finance.budgets.card.remaining", { amount: formatCurrency(left) })
                  : t("finance.budgets.card.over", { amount: formatCurrency(-left) })}
              </p>

              <div className="mt-4 border-t pt-3">
                <p className="text-xs text-muted-foreground">{t("finance.budgets.card.monthly")}</p>
                <div className="mt-1 h-12">
                  <Sparkline
                    data={b.monthly}
                    variant="area"
                    color={h === "over" ? "hsl(var(--destructive))" : h === "atRisk" ? "hsl(var(--warning))" : "hsl(var(--primary))"}
                  />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t("finance.budgets.card.projected", { amount: formatCurrency(projected) })}
                </p>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
