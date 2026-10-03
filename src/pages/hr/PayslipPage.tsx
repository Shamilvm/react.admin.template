import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Download, Printer, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/status-badge";
import { PageSpinner } from "@/components/ui/spinner";
import { usePayRuns, usePayslip } from "@/hooks/use-hr";
import { useT, type TKey } from "@/i18n";
import { employeeById, payslipTotals } from "@/lib/mock/hr";
import { formatDate, formatNumber } from "@/lib/utils";
import { money } from "../finance/finance-labels";
import { departmentName, localDate, payRunStatusLabel, payRunTone } from "./hr-labels";

export default function PayslipPage() {
  const { id = "" } = useParams<{ id: string }>();
  const t = useT();
  const navigate = useNavigate();
  const { data: slip, isLoading } = usePayslip(id);
  const { data: runs } = usePayRuns();

  if (isLoading) return <PageSpinner />;

  const back = (
    <Button variant="ghost" size="sm" className="no-print -ms-2" onClick={() => navigate(`/hr/payroll${slip ? `?run=${slip.runId}` : ""}`)}>
      <ArrowLeft className="size-4" /> {t("hr.payslip.back")}
    </Button>
  );

  const employee = employeeById(slip?.employeeId);
  if (!slip || !employee) {
    return (
      <div className="space-y-4">
        {back}
        <div className="rounded-lg border p-8 text-center sm:p-12">
          <p className="text-base font-semibold">{t("hr.payslip.notFoundTitle")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("hr.payslip.notFoundBody")}</p>
        </div>
      </div>
    );
  }

  const run = runs?.find((r) => r.id === slip.runId);
  const totals = payslipTotals(slip);
  const earnings = [{ label: t("hr.payslip.basic"), amount: slip.basic }, ...slip.earnings.map((e) => ({ label: t(`hr.payslip.items.${e.key}` as TKey), amount: e.amount }))];
  const deductions = slip.deductions.map((d) => ({ label: t(`hr.payslip.items.${d.key}` as TKey), amount: d.amount }));
  const rows = Math.max(earnings.length, deductions.length);

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        {back}
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer /> {t("common.actions.print")}
          </Button>
          <Button size="sm" onClick={() => window.print()}>
            <Download /> {t("finance.invoices.actions.download")}
          </Button>
        </div>
      </div>

      <Card className="mx-auto max-w-4xl overflow-hidden print:border-0">
        <div className="h-1.5 bg-primary print:hidden" />
        <CardContent className="space-y-8 p-5 sm:p-8 print:p-0">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Zap className="size-5" />
              </span>
              <div>
                <p className="text-lg font-bold">AdminKit Inc.</p>
                <p className="text-xs text-muted-foreground">500 Howard St, San Francisco, CA 94105</p>
              </div>
            </div>
            <div className="sm:text-end">
              <p className="text-2xl font-bold uppercase tracking-wide text-primary">{t("hr.payslip.title")}</p>
              <p className="text-sm font-medium">{run?.period}</p>
              {run && (
                <StatusBadge tone={payRunTone[run.status]} className="mt-1">
                  {payRunStatusLabel(run.status)}
                </StatusBadge>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-lg bg-muted/40 p-4 sm:grid-cols-2 print:bg-transparent print:p-0">
            <div className="flex items-center gap-3">
              <Avatar name={employee.name} size="lg" />
              <div className="min-w-0">
                <p className="font-semibold">{employee.name}</p>
                <p className="text-xs text-muted-foreground">{employee.title}</p>
                <p className="text-xs text-muted-foreground">
                  {departmentName(employee.departmentId)} · <span className="font-mono">{employee.employeeNo}</span>
                </p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">{t("hr.payslip.period")}</dt>
                <dd className="font-medium">
                  {run && `${formatDate(localDate(run.periodStart), { month: "short", day: "numeric" })} – ${formatDate(localDate(run.periodEnd), { month: "short", day: "numeric" })}`}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{t("hr.payslip.payDate")}</dt>
                <dd className="font-medium">{run && formatDate(localDate(run.payDate), { dateStyle: "medium" })}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{t("hr.payslip.workedDays")}</dt>
                <dd className="numeric font-medium">{formatNumber(slip.workedDays)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{t("hr.payslip.paidLeave")}</dt>
                <dd className="numeric font-medium">{formatNumber(slip.paidLeave)}</dd>
              </div>
            </dl>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-sm">
              <thead>
                <tr className="border-b text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="py-2 text-start font-semibold">{t("hr.payslip.earnings")}</th>
                  <th className="py-2 pe-6 text-end font-semibold">{t("hr.payslip.amount")}</th>
                  <th className="border-s py-2 ps-6 text-start font-semibold">{t("hr.payslip.deductions")}</th>
                  <th className="py-2 text-end font-semibold">{t("hr.payslip.amount")}</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: rows }).map((_, i) => (
                  <tr key={i} className="border-b border-dashed">
                    <td className="py-2.5">{earnings[i]?.label}</td>
                    <td className="numeric py-2.5 pe-6 text-end">{earnings[i] && money(earnings[i].amount)}</td>
                    <td className="border-s py-2.5 ps-6">{deductions[i]?.label}</td>
                    <td className="numeric py-2.5 text-end">{deductions[i] && money(deductions[i].amount)}</td>
                  </tr>
                ))}
                <tr className="font-semibold">
                  <td className="py-3">{t("hr.payslip.grossPay")}</td>
                  <td className="numeric py-3 pe-6 text-end">{money(totals.gross)}</td>
                  <td className="border-s py-3 ps-6">{t("hr.payslip.totalDeductions")}</td>
                  <td className="numeric py-3 text-end text-destructive">{money(totals.deductions)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex flex-col items-start justify-between gap-4 rounded-xl bg-primary p-5 text-primary-foreground sm:flex-row sm:items-center print:bg-transparent print:p-0 print:text-foreground">
            <div>
              <p className="text-xs opacity-80">{t("hr.payslip.bankAccount")}</p>
              <p dir="ltr" className="font-mono text-sm rtl:text-end">Chase •••• {String(4100 + Number(employee.id.slice(1)) * 37).slice(-4)}</p>
            </div>
            <div className="sm:text-end">
              <p className="text-xs opacity-80">{t("hr.payslip.netPay")}</p>
              <p className="numeric text-3xl font-bold">{money(totals.net)}</p>
            </div>
          </div>

          <p className="border-t pt-4 text-center text-xs text-muted-foreground">{t("hr.payslip.footer")}</p>
        </CardContent>
      </Card>
    </div>
  );
}
