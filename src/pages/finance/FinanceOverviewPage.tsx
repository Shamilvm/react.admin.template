import { Link, useNavigate } from "react-router-dom";
import {
  ArrowDownLeft, ArrowUpRight, Banknote, CalendarClock, CreditCard, DollarSign, Download, FileText,
  Landmark, PiggyBank, Plus, Receipt, TrendingDown, TrendingUp, Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ComparisonChart } from "@/components/charts/comparison-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import { seriesColor } from "@/components/charts/chart-theme";
import { WidgetCard, deltaDirection, formatDelta, monthLabel } from "@/components/dashboard";
import { useFinanceOverview } from "@/hooks/use-finance";
import { useT } from "@/i18n";
import { downloadCsv } from "@/lib/csv";
import type { BankAccount, FinanceOverview, InvoiceStatus } from "@/lib/mock/finance";
import { cn, formatCompact, formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import {
  categoryLabel, daysBetween, invoiceStatusLabel, invoiceTone, money, TODAY, transactionStatusLabel,
  transactionTone,
} from "./finance-labels";

function OverviewSkeleton() {
  return (
    <div className="space-y-4 sm:space-y-6" aria-busy="true">
      <Skeleton className="h-12 w-1/2" />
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

const ACCOUNT_ICON: Record<BankAccount["kind"], typeof Landmark> = {
  checking: Landmark,
  savings: PiggyBank,
  credit: CreditCard,
};

export default function FinanceOverviewPage() {
  const t = useT();
  const navigate = useNavigate();
  const { data, isLoading } = useFinanceOverview();

  if (isLoading || !data) return <OverviewSkeleton />;

  const { kpis } = data;
  const caption = t("common.time.vsLastMonth");

  const exportCashflow = () =>
    downloadCsv("cash-flow", data.cashflow, [
      { header: t("dashboard.revenue.month"), value: (r) => monthLabel(r.month) },
      { header: t("finance.overview.cashflow.inflow"), value: (r) => r.inflow },
      { header: t("finance.overview.cashflow.outflow"), value: (r) => r.outflow },
      { header: t("finance.overview.cashflow.net"), value: (r) => r.net },
    ]);

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title={t("finance.overview.title")}
        description={t("finance.overview.description")}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={exportCashflow}>
              <Download /> {t("common.actions.export")}
            </Button>
            <Button size="sm" onClick={() => navigate("/finance/invoices/new")}>
              <Plus /> {t("finance.overview.newInvoice")}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatCard
          tone="primary"
          label={t("finance.overview.kpis.revenue")}
          value={formatCurrency(kpis.revenue.value)}
          icon={<DollarSign />}
          delta={{ value: formatDelta(kpis.revenue.delta), direction: deltaDirection(kpis.revenue.delta) }}
          caption={caption}
          trend={kpis.revenue.trend}
        />
        <StatCard
          tone="warning"
          label={t("finance.overview.kpis.expenses")}
          value={formatCurrency(kpis.expenses.value)}
          icon={<Receipt />}
          delta={{
            value: formatDelta(kpis.expenses.delta),
            direction: deltaDirection(kpis.expenses.delta),
            favorable: kpis.expenses.delta <= 0,
          }}
          caption={caption}
          trend={kpis.expenses.trend}
        />
        <StatCard
          tone="success"
          label={t("finance.overview.kpis.profit")}
          value={formatCurrency(kpis.profit.value)}
          icon={<TrendingUp />}
          delta={{ value: formatDelta(kpis.profit.delta), direction: deltaDirection(kpis.profit.delta) }}
          caption={caption}
          trend={kpis.profit.trend}
        />
        <StatCard
          tone="info"
          label={t("finance.overview.kpis.cash")}
          value={formatCurrency(kpis.cash.value)}
          icon={<Wallet />}
          delta={{ value: formatDelta(kpis.cash.delta), direction: deltaDirection(kpis.cash.delta) }}
          caption={caption}
          trend={kpis.cash.trend}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        <CashflowCard data={data.cashflow} />
        <ReceivablesCard receivables={data.receivables} summary={data.invoiceSummary} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
        <SpendingCard data={data.expenseBreakdown} />
        <AccountsCard accounts={data.accounts} />
        <div className="md:col-span-2 xl:col-span-1">
          <BillsCard bills={data.upcomingBills} />
        </div>
      </div>

      <RecentTransactionsCard data={data.recentTransactions} />
    </div>
  );
}

function CashflowCard({ data }: { data: FinanceOverview["cashflow"] }) {
  const t = useT();
  const totals = data.reduce(
    (acc, r) => ({ inflow: acc.inflow + r.inflow, outflow: acc.outflow + r.outflow }),
    { inflow: 0, outflow: 0 },
  );
  const chartData = data.map((r) => ({ ...r, label: monthLabel(r.month) }));

  return (
    <WidgetCard
      className="xl:col-span-2"
      icon={<Banknote />}
      title={t("finance.overview.cashflow.title")}
      subtitle={t("finance.overview.cashflow.subtitle")}
    >
      <div className="mb-4 grid grid-cols-3 gap-3">
        {[
          { label: t("finance.overview.cashflow.inflow"), value: totals.inflow, icon: ArrowDownLeft, color: "text-success" },
          { label: t("finance.overview.cashflow.outflow"), value: totals.outflow, icon: ArrowUpRight, color: "text-destructive" },
          { label: t("finance.overview.cashflow.net"), value: totals.inflow - totals.outflow, icon: TrendingUp, color: "text-primary" },
        ].map((s) => (
          <div key={s.label} className="min-w-0 rounded-lg border bg-muted/30 p-3">
            <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
              <s.icon className={cn("size-3.5 shrink-0", s.color)} />
              {s.label}
            </p>
            <p className="numeric mt-1 truncate text-base font-bold sm:text-lg">{formatCompact(s.value)}</p>
          </div>
        ))}
      </div>
      <div className="h-64 sm:h-72">
        <ComparisonChart
          data={chartData}
          xKey="label"
          series={[
            { key: "inflow", label: t("finance.overview.cashflow.inflow"), color: "hsl(var(--success))" },
            { key: "outflow", label: t("finance.overview.cashflow.outflow"), color: "hsl(var(--destructive) / 0.75)" },
          ]}
          valueFormatter={(v) => formatCurrency(v)}
        />
      </div>
    </WidgetCard>
  );
}

function ReceivablesCard({
  receivables,
  summary,
}: {
  receivables: FinanceOverview["receivables"];
  summary: FinanceOverview["invoiceSummary"];
}) {
  const t = useT();
  const shown: InvoiceStatus[] = ["sent", "partial", "overdue", "paid", "draft"];

  return (
    <WidgetCard
      icon={<FileText />}
      title={t("finance.overview.receivables.title")}
      subtitle={t("finance.overview.receivables.subtitle")}
      action={
        <Link to="/finance/invoices" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          {t("common.actions.viewAll")}
        </Link>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-primary/10 p-3">
          <p className="text-xs text-muted-foreground">{t("finance.overview.receivables.outstanding")}</p>
          <p className="numeric mt-1 text-lg font-bold text-primary">{formatCurrency(receivables.outstanding)}</p>
        </div>
        <div className="rounded-lg bg-destructive/10 p-3">
          <p className="text-xs text-muted-foreground">{t("finance.overview.receivables.overdue")}</p>
          <p className="numeric mt-1 text-lg font-bold text-destructive">{formatCurrency(receivables.overdue)}</p>
        </div>
      </div>
      <dl className="mt-4 space-y-2 border-b pb-4 text-sm">
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">{t("finance.overview.receivables.collected")}</dt>
          <dd className="numeric font-semibold">{formatCurrency(receivables.collectedThisMonth)}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">{t("finance.overview.receivables.dso")}</dt>
          <dd className="font-semibold">{t("finance.overview.receivables.days", { count: receivables.dso })}</dd>
        </div>
      </dl>
      <p className="mb-2 mt-4 text-xs font-medium text-muted-foreground">
        {t("finance.overview.receivables.byStatus")}
      </p>
      <ul className="space-y-2">
        {shown.map((status) => {
          const row = summary.find((s) => s.status === status);
          if (!row) return null;
          return (
            <li key={status} className="flex items-center justify-between gap-2 text-sm">
              <StatusBadge tone={invoiceTone[status]}>{invoiceStatusLabel(status)}</StatusBadge>
              <span className="flex items-baseline gap-2">
                <span className="text-xs text-muted-foreground">{formatNumber(row.count)}</span>
                <span className="numeric font-medium">{formatCurrency(row.amount)}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </WidgetCard>
  );
}

function SpendingCard({ data }: { data: FinanceOverview["expenseBreakdown"] }) {
  const t = useT();
  const total = data.reduce((s, d) => s + d.value, 0);
  const slices = data.map((d) => ({ label: categoryLabel(d.category), value: d.value }));

  return (
    <WidgetCard
      icon={<TrendingDown />}
      title={t("finance.overview.spending.title")}
      subtitle={t("finance.overview.spending.subtitle")}
    >
      <div className="h-48">
        <DonutChart
          data={slices}
          centerValue={formatCompact(total)}
          centerLabel={t("finance.overview.spending.total")}
          valueFormatter={(v) => formatCurrency(v)}
        />
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
        {slices.map((s, i) => (
          <li key={s.label} className="flex min-w-0 items-center justify-between gap-2 text-xs">
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="size-2 shrink-0 rounded-full" style={{ background: seriesColor(i) }} />
              <span className="truncate">{s.label}</span>
            </span>
            <span className="numeric text-muted-foreground">
              {formatNumber(s.value / total, { style: "percent" })}
            </span>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}

function AccountsCard({ accounts }: { accounts: BankAccount[] }) {
  const t = useT();
  const total = accounts.reduce((s, a) => s + a.balance, 0);

  return (
    <WidgetCard
      icon={<Landmark />}
      title={t("finance.overview.accounts.title")}
      subtitle={t("finance.overview.accounts.subtitle")}
    >
      <div className="rounded-xl bg-gradient-to-br from-primary to-primary/70 p-4 text-primary-foreground">
        <p className="text-xs opacity-80">{t("finance.overview.accounts.total")}</p>
        <p className="numeric mt-1 text-2xl font-bold">{formatCurrency(total)}</p>
      </div>
      <ul className="mt-4 divide-y">
        {accounts.map((a) => {
          const Icon = ACCOUNT_ICON[a.kind];
          return (
            <li key={a.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Icon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{a.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {a.bank} ·{" "}
                  <span dir="ltr">••{a.last4}</span> · {t(`finance.accountKind.${a.kind}`)}
                </p>
              </div>
              <span className={cn("numeric text-sm font-semibold", a.balance < 0 && "text-destructive")}>
                {money(a.balance)}
              </span>
            </li>
          );
        })}
      </ul>
    </WidgetCard>
  );
}

function BillsCard({ bills }: { bills: FinanceOverview["upcomingBills"] }) {
  const t = useT();

  return (
    <WidgetCard
      icon={<CalendarClock />}
      title={t("finance.overview.bills.title")}
      subtitle={t("finance.overview.bills.subtitle")}
    >
      <ul className="space-y-3">
        {bills.map((b) => {
          const days = daysBetween(TODAY, b.dueDate);
          const d = new Date(`${b.dueDate}T00:00:00`);
          return (
            <li key={b.id} className="flex items-center gap-3">
              <div
                className={cn(
                  "flex size-11 shrink-0 flex-col items-center justify-center rounded-lg border text-center leading-none",
                  days <= 3 && "border-warning/40 bg-warning/10 text-warning",
                )}
              >
                <span className="text-[10px] uppercase">{formatDate(d, { month: "short" })}</span>
                <span className="mt-0.5 text-base font-bold">{formatDate(d, { day: "numeric" })}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{b.vendor}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {b.category} · {t("finance.overview.bills.due", { date: formatDate(d, { weekday: "short" }) })}
                </p>
              </div>
              <span className="numeric text-sm font-semibold">{money(b.amount)}</span>
            </li>
          );
        })}
      </ul>
    </WidgetCard>
  );
}

function RecentTransactionsCard({ data }: { data: FinanceOverview["recentTransactions"] }) {
  const t = useT();

  return (
    <WidgetCard
      icon={<ArrowDownLeft />}
      title={t("finance.overview.recent.title")}
      subtitle={t("finance.overview.recent.subtitle")}
      action={
        <Link to="/finance/transactions" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          {t("common.actions.viewAll")}
        </Link>
      }
      contentClassName="px-0 pb-2 sm:px-0 sm:pb-2"
    >
      <ul className="divide-y">
        {data.map((tx) => {
          const credit = tx.type === "credit";
          return (
            <li key={tx.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full",
                  credit ? "bg-success/10 text-success" : "bg-muted text-muted-foreground",
                )}
              >
                {credit ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{tx.description}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {tx.account} · {formatDate(tx.date, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                </p>
              </div>
              <StatusBadge tone={transactionTone[tx.status]} className="hidden sm:inline-flex">
                {transactionStatusLabel(tx.status)}
              </StatusBadge>
              <span
                dir="ltr"
                className={cn("numeric w-28 text-end text-sm font-semibold", credit && "text-success")}
              >
                {credit ? "+" : "−"}
                {money(tx.amount)}
              </span>
            </li>
          );
        })}
      </ul>
    </WidgetCard>
  );
}
