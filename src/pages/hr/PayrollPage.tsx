import * as React from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { BadgeCheck, Banknote, CalendarCheck, FileText, Loader2, MinusCircle, Play, Users, Wallet } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/status-badge";
import { RowActions } from "@/components/ui/row-actions";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { ComparisonChart } from "@/components/charts/comparison-chart";
import { DataTable } from "@/components/data-table";
import { WidgetCard } from "@/components/dashboard";
import { usePayRuns, usePayslips, useUpdatePayRun } from "@/hooks/use-hr";
import { useT } from "@/i18n";
import { DEPARTMENTS, employeeById, payslipTotals, type Payslip } from "@/lib/mock/hr";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { money } from "../finance/finance-labels";
import { SummaryTile } from "../finance/summary-tile";
import { departmentName, localDate, payRunStatusLabel, payRunTone } from "./hr-labels";

export default function PayrollPage() {
  const t = useT();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [params, setParams] = useSearchParams();
  const { data: runs, isLoading } = usePayRuns();
  const update = useUpdatePayRun();
  const runId = params.get("run") ?? runs?.find((r) => r.status !== "draft")?.id ?? "";
  const run = runs?.find((r) => r.id === runId);
  const { data: slips, isLoading: slipsLoading } = usePayslips(runId);

  const columns = React.useMemo<ColumnDef<Payslip>[]>(
    () => [
      {
        id: "employee",
        header: t("hr.payroll.slips.employee"),
        accessorFn: (p) => employeeById(p.employeeId)?.name ?? "",
        enableHiding: false,
        meta: { label: t("hr.payroll.slips.employee"), filter: { type: "text" }, cellClassName: "max-w-0 md:max-w-none" },
        cell: ({ row }) => {
          const e = employeeById(row.original.employeeId);
          return (
            <div className="flex min-w-0 items-center gap-3">
              <Avatar name={e?.name} size="sm" />
              <div className="min-w-0">
                <Link to={`/hr/payroll/payslips/${row.original.id}`} className="block truncate text-sm font-medium hover:underline">
                  {e?.name}
                </Link>
                <p className="truncate text-xs text-muted-foreground">{e?.title}</p>
              </div>
            </div>
          );
        },
      },
      {
        id: "department",
        header: t("hr.employees.columns.department"),
        accessorFn: (p) => employeeById(p.employeeId)?.departmentId ?? "",
        meta: {
          label: t("hr.employees.columns.department"),
          filter: { type: "select", options: DEPARTMENTS.map((d) => ({ label: d.name, value: d.id })), toolbar: true },
          hideBelow: "lg",
          exportValue: (p) => departmentName(employeeById(p.employeeId)?.departmentId ?? ""),
        },
        cell: ({ getValue }) => <span className="whitespace-nowrap text-xs">{departmentName(getValue<string>())}</span>,
      },
      {
        id: "basic",
        header: t("hr.payroll.slips.basic"),
        accessorKey: "basic",
        meta: { label: t("hr.payroll.slips.basic"), filter: { type: "number", format: formatCurrency }, align: "right", hideBelow: "md" },
        cell: ({ row }) => <span className="numeric whitespace-nowrap text-sm">{money(row.original.basic)}</span>,
      },
      {
        id: "earnings",
        header: t("hr.payroll.slips.earnings"),
        accessorFn: (p) => p.earnings.reduce((s, e) => s + e.amount, 0),
        meta: { label: t("hr.payroll.slips.earnings"), filter: { type: "number", format: formatCurrency }, align: "right", hideBelow: "xl" },
        cell: ({ getValue }) => <span className="numeric whitespace-nowrap text-sm text-success">+{money(getValue<number>())}</span>,
      },
      {
        id: "deductions",
        header: t("hr.payroll.slips.deductions"),
        accessorFn: (p) => payslipTotals(p).deductions,
        meta: { label: t("hr.payroll.slips.deductions"), filter: { type: "number", format: formatCurrency }, align: "right", hideBelow: "lg" },
        cell: ({ getValue }) => <span className="numeric whitespace-nowrap text-sm text-destructive">−{money(getValue<number>())}</span>,
      },
      {
        id: "net",
        header: t("hr.payroll.slips.net"),
        accessorFn: (p) => payslipTotals(p).net,
        meta: { label: t("hr.payroll.slips.net"), filter: { type: "number", format: formatCurrency }, align: "right" },
        cell: ({ getValue }) => <span className="numeric whitespace-nowrap font-semibold">{money(getValue<number>())}</span>,
      },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("hr.payroll.slips.view")}</span>,
        meta: { label: t("hr.payroll.slips.view"), headerClassName: "w-12", cellClassName: "w-12 text-end" },
        enableSorting: false,
        enableHiding: false,
        enableGlobalFilter: false,
        cell: ({ row }) => (
          <RowActions
            actions={[
              { label: t("hr.payroll.slips.view"), icon: <FileText className="size-3.5" />, onClick: () => navigate(`/hr/payroll/payslips/${row.original.id}`) },
            ]}
          />
        ),
      },
    ],
    [navigate, t],
  );

  if (isLoading || !runs) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-12 w-1/2" />
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  const advance = async () => {
    if (!run) return;
    const next = run.status === "draft" ? "processing" : "paid";
    await update.mutateAsync({ id: run.id, status: next });
    toast(
      next === "paid"
        ? { title: t("hr.payroll.toast.paidTitle"), description: t("hr.payroll.toast.paidBody", { period: run.period, count: run.employees }), tone: "success" }
        : { title: t("hr.payroll.toast.processingTitle"), description: t("hr.payroll.toast.processingBody", { period: run.period }), tone: "info" },
    );
  };

  const chartData = [...runs].reverse().map((r) => ({
    label: formatDate(localDate(r.periodStart), { month: "short" }),
    gross: r.gross,
    net: r.net,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("hr.payroll.title")}
        description={t("hr.payroll.description")}
        actions={
          run && run.status !== "paid" ? (
            <Button size="sm" onClick={advance} loading={update.isPending}>
              {!update.isPending && (run.status === "draft" ? <Play /> : <BadgeCheck />)}
              {run.status === "draft" ? t("hr.payroll.process") : t("hr.payroll.runPayroll")}
            </Button>
          ) : undefined
        }
      />

      {run && (
        <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <SummaryTile
            label={t("hr.payroll.summary.gross")}
            value={formatCurrency(run.gross)}
            caption={t("hr.payroll.summary.period", { period: run.period })}
            icon={<Banknote />}
            className="bg-primary/10 text-primary"
          />
          <SummaryTile
            label={t("hr.payroll.summary.deductions")}
            value={formatCurrency(run.deductions)}
            caption={t("hr.payroll.summary.period", { period: run.period })}
            icon={<MinusCircle />}
            className="bg-destructive/10 text-destructive"
          />
          <SummaryTile
            label={t("hr.payroll.summary.net")}
            value={formatCurrency(run.net)}
            caption={t("hr.payroll.summary.period", { period: run.period })}
            icon={<Wallet />}
            className="bg-success/10 text-success"
          />
          <SummaryTile
            label={t("hr.payroll.summary.employees")}
            value={String(run.employees)}
            caption={payRunStatusLabel(run.status)}
            icon={<Users />}
            className="bg-info/10 text-info"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-5">
        <WidgetCard
          className="xl:col-span-3"
          icon={<CalendarCheck />}
          title={t("hr.payroll.runs.title")}
          subtitle={t("hr.payroll.runs.subtitle")}
          contentClassName="px-0 pb-2 sm:px-0 sm:pb-2"
        >
          <div className="scrollbar-slim overflow-x-auto">
            <table className="w-full min-w-[36rem] text-sm">
              <thead>
                <tr className="border-y bg-muted/40 text-xs text-muted-foreground">
                  <th className="px-4 py-2 text-start font-medium sm:px-5">{t("hr.payroll.runs.period")}</th>
                  <th className="px-3 py-2 text-start font-medium">{t("hr.payroll.runs.payDate")}</th>
                  <th className="px-3 py-2 text-end font-medium">{t("hr.payroll.runs.gross")}</th>
                  <th className="px-3 py-2 text-end font-medium">{t("hr.payroll.runs.net")}</th>
                  <th className="px-4 py-2 text-end font-medium sm:px-5">{t("hr.payroll.runs.status")}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {runs.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => setParams({ run: r.id }, { replace: true })}
                    className={cn("cursor-pointer hover:bg-muted/40", r.id === runId && "bg-primary/5")}
                  >
                    <td className="px-4 py-2.5 sm:px-5">
                      <div className="flex items-center gap-2">
                        <span className={cn("h-6 w-1 rounded-full", r.id === runId ? "bg-primary" : "bg-transparent")} />
                        <span className="font-medium">{r.period}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-xs text-muted-foreground">{formatDate(localDate(r.payDate))}</td>
                    <td className="numeric whitespace-nowrap px-3 py-2.5 text-end">{formatCurrency(r.gross)}</td>
                    <td className="numeric whitespace-nowrap px-3 py-2.5 text-end font-semibold">{formatCurrency(r.net)}</td>
                    <td className="px-4 py-2.5 text-end sm:px-5">
                      <StatusBadge tone={payRunTone[r.status]}>
                        {r.status === "processing" && <Loader2 className="size-3 animate-spin" />}
                        {payRunStatusLabel(r.status)}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </WidgetCard>

        <WidgetCard className="xl:col-span-2" icon={<Banknote />} title={t("hr.payroll.trend.title")} subtitle={t("hr.payroll.trend.subtitle")}>
          <div className="h-64">
            <ComparisonChart
              data={chartData}
              xKey="label"
              series={[
                { key: "gross", label: t("hr.payroll.summary.gross") },
                { key: "net", label: t("hr.payroll.summary.net") },
              ]}
              valueFormatter={(v) => formatCurrency(v)}
            />
          </div>
        </WidgetCard>
      </div>

      {run && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold">{t("hr.payroll.slips.title", { period: run.period })}</h2>
          <DataTable
            key={runId}
            columns={columns}
            data={slips ?? []}
            getRowId={(p) => p.id}
            isLoading={slipsLoading}
            storageKey="hr-payslips"
            searchPlaceholder={t("hr.payroll.slips.search")}
            resultLabel={(n) => t("hr.payroll.slips.count", { count: n })}
            exportFilename={`payroll-${runId}`}
            initialSorting={[{ id: "net", desc: true }]}
          />
        </section>
      )}
    </div>
  );
}
