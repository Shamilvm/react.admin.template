import * as React from "react";
import { Download, Printer } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { WidgetCard } from "@/components/dashboard";
import { seriesColor } from "@/components/charts/chart-theme";
import { useFinanceReports } from "@/hooks/use-finance";
import { useT, type TKey } from "@/i18n";
import { downloadCsv } from "@/lib/csv";
import type { FinanceReports, ReportLine } from "@/lib/mock/finance";
import { cn, formatCurrency, formatNumber } from "@/lib/utils";

type Tab = "pnl" | "cashflow" | "aging";

const ytd = (line: Pick<ReportLine, "values">) => line.values.reduce((s, v) => s + v, 0);

/** Sums lines column by column: [q1, q2, q3, ytd, prior]. */
function sumLines(lines: ReportLine[]): number[] {
  return lines.reduce(
    (acc, l) => [acc[0] + l.values[0], acc[1] + l.values[1], acc[2] + l.values[2], acc[3] + ytd(l), acc[4] + l.prior],
    [0, 0, 0, 0, 0],
  );
}
const rowOf = (l: ReportLine) => [...l.values, ytd(l), l.prior];
const minus = (a: number[], b: number[]) => a.map((v, i) => v - b[i]);
const plus = (...rows: number[][]) => rows[0].map((_, i) => rows.reduce((s, r) => s + r[i], 0));

const amount = (v: number) => (v < 0 ? `(${formatCurrency(Math.abs(v))})` : formatCurrency(v));

function Change({ current, prior }: { current: number; prior: number }) {
  if (!prior) return <span className="text-muted-foreground">—</span>;
  const pct = (current - prior) / Math.abs(prior);
  const good = current >= prior;
  return (
    <span className={cn("numeric", good ? "text-success" : "text-destructive")} dir="ltr">
      {formatNumber(pct, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" })}
    </span>
  );
}

type Row =
  | { kind: "section"; label: string }
  | { kind: "line" | "subtotal" | "total"; label: string; values: number[]; invert?: boolean };

function StatementTable({ quarters, rows }: { quarters: string[]; rows: Row[] }) {
  const t = useT();
  return (
    <div className="scrollbar-slim overflow-x-auto">
      <table className="w-full min-w-[44rem] text-sm">
        <thead>
          <tr className="border-y bg-muted/40 text-xs text-muted-foreground">
            <th className="px-4 py-2.5 text-start font-medium sm:px-5">{t("finance.reports.columns.account")}</th>
            {quarters.map((q) => (
              <th key={q} className="px-3 py-2.5 text-end font-medium">{q}</th>
            ))}
            <th className="px-3 py-2.5 text-end font-semibold text-foreground">{t("finance.reports.columns.ytd")}</th>
            <th className="px-3 py-2.5 text-end font-medium">{t("finance.reports.columns.prior")}</th>
            <th className="px-4 py-2.5 text-end font-medium sm:px-5">{t("finance.reports.columns.change")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) =>
            row.kind === "section" ? (
              <tr key={i}>
                <td colSpan={7} className="px-4 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:px-5">
                  {row.label}
                </td>
              </tr>
            ) : (
              <tr
                key={i}
                className={cn(
                  row.kind === "line" && "hover:bg-muted/30",
                  row.kind === "subtotal" && "border-t font-semibold",
                  row.kind === "total" && "border-y-2 border-foreground/20 bg-primary/5 text-base font-bold",
                )}
              >
                <td className={cn("px-4 py-2 sm:px-5", row.kind === "line" && "ps-8 sm:ps-9")}>{row.label}</td>
                {row.values.slice(0, 3).map((v, j) => (
                  <td key={j} className="numeric whitespace-nowrap px-3 py-2 text-end">{amount(v)}</td>
                ))}
                <td className="numeric whitespace-nowrap px-3 py-2 text-end font-semibold">{amount(row.values[3])}</td>
                <td className="numeric whitespace-nowrap px-3 py-2 text-end text-muted-foreground">{amount(row.values[4])}</td>
                <td className="whitespace-nowrap px-4 py-2 text-end text-xs sm:px-5">
                  {row.invert ? (
                    <Change current={-row.values[3]} prior={-row.values[4]} />
                  ) : (
                    <Change current={row.values[3]} prior={row.values[4]} />
                  )}
                </td>
              </tr>
            ),
          )}
        </tbody>
      </table>
    </div>
  );
}

function pnlRows(data: FinanceReports["pnl"], t: ReturnType<typeof useT>) {
  const label = (k: string) => t(`finance.reports.pnl.lines.${k}` as TKey);
  const revenue = sumLines(data.revenue);
  const cogs = sumLines(data.cogs);
  const gross = minus(revenue, cogs);
  const opex = sumLines(data.opex);
  const net = minus(gross, opex);
  const rows: Row[] = [
    { kind: "section", label: t("finance.reports.pnl.revenue") },
    ...data.revenue.map((l): Row => ({ kind: "line", label: label(l.key), values: rowOf(l) })),
    { kind: "subtotal", label: t("finance.reports.pnl.totalRevenue"), values: revenue },
    { kind: "section", label: t("finance.reports.pnl.cogs") },
    ...data.cogs.map((l): Row => ({ kind: "line", label: label(l.key), values: rowOf(l), invert: true })),
    { kind: "subtotal", label: t("finance.reports.pnl.totalCogs"), values: cogs, invert: true },
    { kind: "subtotal", label: t("finance.reports.pnl.grossProfit"), values: gross },
    { kind: "section", label: t("finance.reports.pnl.opex") },
    ...data.opex.map((l): Row => ({ kind: "line", label: label(l.key), values: rowOf(l), invert: true })),
    { kind: "subtotal", label: t("finance.reports.pnl.totalOpex"), values: opex, invert: true },
    { kind: "total", label: t("finance.reports.pnl.netIncome"), values: net },
  ];
  return { rows, revenue: revenue[3], gross: gross[3], net: net[3] };
}

function cashflowRows(data: FinanceReports["cashflow"], t: ReturnType<typeof useT>) {
  const label = (k: string) => t(`finance.reports.cashflow.lines.${k}` as TKey);
  const op = sumLines(data.operating);
  const inv = sumLines(data.investing);
  const fin = sumLines(data.financing);
  const change = plus(op, inv, fin);
  const section = (title: TKey, lines: ReportLine[], totalLabel: TKey, total: number[]): Row[] => [
    { kind: "section", label: t(title) },
    ...lines.map((l): Row => ({ kind: "line", label: label(l.key), values: rowOf(l) })),
    { kind: "subtotal", label: t(totalLabel), values: total },
  ];
  const rows: Row[] = [
    ...section("finance.reports.cashflow.operating", data.operating, "finance.reports.cashflow.netOperating", op),
    ...section("finance.reports.cashflow.investing", data.investing, "finance.reports.cashflow.netInvesting", inv),
    ...section("finance.reports.cashflow.financing", data.financing, "finance.reports.cashflow.netFinancing", fin),
    { kind: "total", label: t("finance.reports.cashflow.netChange"), values: change },
  ];
  return { rows, change: change[3] };
}

export default function ReportsPage() {
  const t = useT();
  const { data, isLoading } = useFinanceReports();
  const [tab, setTab] = React.useState<Tab>("pnl");

  if (isLoading || !data) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-12 w-1/2" />
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-[32rem] rounded-xl" />
      </div>
    );
  }

  const pnl = pnlRows(data.pnl, t);
  const cash = cashflowRows(data.cashflow, t);
  const activeRows = tab === "pnl" ? pnl.rows : cash.rows;

  const exportCsv = () => {
    if (tab === "aging") {
      downloadCsv("ar-aging", data.aging, [
        { header: t("finance.reports.aging.client"), value: (r) => r.client },
        { header: t("finance.reports.aging.current"), value: (r) => r.current },
        { header: t("finance.reports.aging.d30"), value: (r) => r.d30 },
        { header: t("finance.reports.aging.d60"), value: (r) => r.d60 },
        { header: t("finance.reports.aging.d90"), value: (r) => r.d90 },
        { header: t("finance.reports.aging.d90plus"), value: (r) => r.d90plus },
      ]);
      return;
    }
    const lines = activeRows.filter((r): r is Exclude<Row, { kind: "section" }> => r.kind !== "section");
    downloadCsv(tab === "pnl" ? "profit-and-loss" : "cash-flow", lines, [
      { header: t("finance.reports.columns.account"), value: (r) => r.label },
      ...data.quarters.map((q, i) => ({ header: q, value: (r: (typeof lines)[number]) => r.values[i] })),
      { header: t("finance.reports.columns.ytd"), value: (r) => r.values[3] },
      { header: t("finance.reports.columns.prior"), value: (r) => r.values[4] },
    ]);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("finance.reports.title")}
        description={t("finance.reports.description")}
        actions={
          <div className="no-print flex gap-2">
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer /> {t("common.actions.print")}
            </Button>
            <Button variant="outline" size="sm" onClick={exportCsv}>
              <Download /> {t("common.actions.exportCsv")}
            </Button>
          </div>
        }
      />

      <Tabs
        className="no-print"
        tabs={[
          { id: "pnl", label: t("finance.reports.tabs.pnl") },
          { id: "cashflow", label: t("finance.reports.tabs.cashflow") },
          { id: "aging", label: t("finance.reports.tabs.aging") },
        ]}
        active={tab}
        onChange={(id) => setTab(id as Tab)}
      />

      {tab === "pnl" && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            <Metric label={t("finance.reports.pnl.totalRevenue")} value={formatCurrency(pnl.revenue)} />
            <Metric
              label={t("finance.reports.pnl.grossMargin")}
              value={formatNumber(pnl.gross / pnl.revenue, { style: "percent", maximumFractionDigits: 1 })}
            />
            <Metric
              label={t("finance.reports.pnl.netMargin")}
              value={formatNumber(pnl.net / pnl.revenue, { style: "percent", maximumFractionDigits: 1 })}
              accent
            />
          </div>
          <WidgetCard
            title={t("finance.reports.pnl.title")}
            subtitle={t("finance.reports.pnl.subtitle")}
            contentClassName="px-0 pb-2 sm:px-0 sm:pb-2"
          >
            <StatementTable quarters={data.quarters} rows={pnl.rows} />
          </WidgetCard>
        </>
      )}

      {tab === "cashflow" && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            <Metric label={t("finance.reports.cashflow.opening")} value={formatCurrency(data.cashflow.openingCash)} />
            <Metric label={t("finance.reports.cashflow.netChange")} value={amount(cash.change)} />
            <Metric
              label={t("finance.reports.cashflow.closing")}
              value={formatCurrency(data.cashflow.openingCash + cash.change)}
              accent
            />
          </div>
          <WidgetCard
            title={t("finance.reports.cashflow.title")}
            subtitle={t("finance.reports.cashflow.subtitle")}
            contentClassName="px-0 pb-2 sm:px-0 sm:pb-2"
          >
            <StatementTable quarters={data.quarters} rows={cash.rows} />
          </WidgetCard>
        </>
      )}

      {tab === "aging" && <AgingReport data={data.aging} />}
    </div>
  );
}

function Metric({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={cn("rounded-xl border bg-card p-4 shadow-card", accent && "border-primary/30 bg-primary/5")}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("numeric mt-1 text-2xl font-bold", accent && "text-primary")}>{value}</p>
    </div>
  );
}

const BUCKETS = ["current", "d30", "d60", "d90", "d90plus"] as const;

function AgingReport({ data }: { data: FinanceReports["aging"] }) {
  const t = useT();
  const bucketTotals = BUCKETS.map((b) => data.reduce((s, r) => s + r[b], 0));
  const grand = bucketTotals.reduce((s, v) => s + v, 0);
  const colors = ["hsl(var(--success))", seriesColor(1), "hsl(var(--warning))", seriesColor(4), "hsl(var(--destructive))"];

  return (
    <WidgetCard
      title={t("finance.reports.aging.title")}
      subtitle={t("finance.reports.aging.subtitle")}
      contentClassName="px-0 pb-2 sm:px-0 sm:pb-2"
    >
      <div className="px-4 pb-4 sm:px-5">
        <p className="mb-2 text-xs font-medium text-muted-foreground">{t("finance.reports.aging.share")}</p>
        <div className="flex h-3 overflow-hidden rounded-full bg-muted">
          {bucketTotals.map((v, i) => (
            <div key={BUCKETS[i]} style={{ width: `${(v / grand) * 100}%`, background: colors[i] }} />
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          {BUCKETS.map((b, i) => (
            <li key={b} className="flex items-center gap-1.5 text-xs">
              <span className="size-2 rounded-full" style={{ background: colors[i] }} />
              <span className="text-muted-foreground">{t(`finance.reports.aging.${b}`)}</span>
              <span className="numeric font-medium">{formatCurrency(bucketTotals[i])}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="scrollbar-slim overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <thead>
            <tr className="border-y bg-muted/40 text-xs text-muted-foreground">
              <th className="px-4 py-2.5 text-start font-medium sm:px-5">{t("finance.reports.aging.client")}</th>
              {BUCKETS.map((b) => (
                <th key={b} className="px-3 py-2.5 text-end font-medium">{t(`finance.reports.aging.${b}`)}</th>
              ))}
              <th className="px-4 py-2.5 text-end font-semibold text-foreground sm:px-5">{t("finance.reports.aging.total")}</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {data.map((r) => (
              <tr key={r.client} className="hover:bg-muted/30">
                <td className="px-4 py-2.5 font-medium sm:px-5">{r.client}</td>
                {BUCKETS.map((b, i) => (
                  <td
                    key={b}
                    className={cn(
                      "numeric whitespace-nowrap px-3 py-2.5 text-end",
                      !r[b] && "text-muted-foreground/50",
                      r[b] > 0 && i >= 3 && "font-medium text-destructive",
                    )}
                  >
                    {r[b] ? formatCurrency(r[b]) : "—"}
                  </td>
                ))}
                <td className="numeric whitespace-nowrap px-4 py-2.5 text-end font-semibold sm:px-5">
                  {formatCurrency(BUCKETS.reduce((s, b) => s + r[b], 0))}
                </td>
              </tr>
            ))}
            <tr className="border-t-2 border-foreground/20 bg-primary/5 font-bold">
              <td className="px-4 py-2.5 sm:px-5">{t("finance.reports.aging.total")}</td>
              {bucketTotals.map((v, i) => (
                <td key={BUCKETS[i]} className="numeric whitespace-nowrap px-3 py-2.5 text-end">{formatCurrency(v)}</td>
              ))}
              <td className="numeric whitespace-nowrap px-4 py-2.5 text-end sm:px-5">{formatCurrency(grand)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </WidgetCard>
  );
}
