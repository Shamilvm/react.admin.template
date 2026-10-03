import * as React from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AlarmClock, ArrowLeft, Ban, CheckCircle2, Download, Printer, Send, Zap } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { StatusBadge } from "@/components/ui/status-badge";
import { Progress } from "@/components/ui/progress";
import { Timeline, type TimelineEntry } from "@/components/ui/timeline";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageSpinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { useInvoice, useUpdateInvoiceStatus } from "@/hooks/use-finance";
import { useT } from "@/i18n";
import { invoiceTotals, type Invoice, type InvoiceStatus } from "@/lib/mock/finance";
import { formatDate, formatNumber } from "@/lib/utils";
import { daysBetween, invoiceStatusLabel, invoiceTone, money, TODAY } from "./finance-labels";

const COMPANY = {
  name: "AdminKit Inc.",
  address: ["500 Howard St, Suite 300", "San Francisco, CA 94105"],
  email: "billing@adminkit.dev",
  bank: "Chase Business",
  account: "•••• 4821",
  routing: "021000021",
};

function activity(invoice: Invoice, t: ReturnType<typeof useT>): TimelineEntry[] {
  const stamp = (date: string) => formatDate(date, { dateStyle: "medium" });
  const entries: TimelineEntry[] = [
    { id: "created", title: t("finance.invoiceDetail.events.created"), timestamp: stamp(invoice.issueDate) },
  ];
  if (invoice.status === "draft") return entries;
  entries.push({
    id: "sent",
    title: t("finance.invoiceDetail.events.sent", { email: invoice.client.email }),
    timestamp: stamp(invoice.issueDate),
    tone: "info",
  });
  entries.push({ id: "viewed", title: t("finance.invoiceDetail.events.viewed"), timestamp: stamp(invoice.issueDate) });
  if (invoice.status === "partial")
    entries.push({ id: "partial", title: t("finance.invoiceDetail.events.partial"), timestamp: stamp(invoice.dueDate), tone: "warning" });
  if (invoice.status === "paid")
    entries.push({ id: "paid", title: t("finance.invoiceDetail.events.paid"), timestamp: stamp(invoice.dueDate), tone: "success" });
  if (invoice.status === "overdue")
    entries.push({ id: "overdue", title: t("finance.invoiceDetail.events.overdue"), timestamp: stamp(invoice.dueDate), tone: "destructive" });
  if (invoice.status === "void")
    entries.push({ id: "void", title: t("finance.invoiceDetail.events.voided"), timestamp: stamp(invoice.dueDate), tone: "destructive" });
  return entries.reverse();
}

export default function InvoiceDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const t = useT();
  const { toast } = useToast();
  const { data: invoice, isLoading } = useInvoice(id);
  const updateStatus = useUpdateInvoiceStatus();
  const [voidOpen, setVoidOpen] = React.useState(false);

  // `?print=1` (from the list's row menu) opens the print dialog once the invoice renders.
  const autoPrint = params.get("print") === "1" && !!invoice;
  React.useEffect(() => {
    if (!autoPrint) return;
    setParams({}, { replace: true });
    const timer = window.setTimeout(() => window.print(), 300);
    return () => window.clearTimeout(timer);
  }, [autoPrint, setParams]);

  if (isLoading) return <PageSpinner />;

  if (!invoice) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" className="-ms-2" onClick={() => navigate("/finance/invoices")}>
          <ArrowLeft className="size-4" /> {t("finance.invoiceDetail.back")}
        </Button>
        <div className="rounded-lg border p-8 text-center sm:p-12">
          <p className="text-base font-semibold">{t("finance.invoiceDetail.notFoundTitle")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("finance.invoiceDetail.notFoundBody")}</p>
        </div>
      </div>
    );
  }

  const totals = invoiceTotals(invoice);
  const isOpen = ["sent", "partial", "overdue"].includes(invoice.status);
  const overdueDays = daysBetween(invoice.dueDate, TODAY);

  const setStatus = async (status: InvoiceStatus) => {
    await updateStatus.mutateAsync({ id: invoice.id, status });
    const key = status === "paid" ? "paid" : status === "sent" ? "sent" : "void";
    toast({
      title: t(`finance.invoices.toast.${key}Title`),
      description: t(`finance.invoices.toast.${key}Body`, { number: invoice.number, email: invoice.client.email }),
      tone: status === "void" ? "info" : "success",
    });
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="no-print -ms-2" onClick={() => navigate("/finance/invoices")}>
        <ArrowLeft className="size-4" /> {t("finance.invoiceDetail.back")}
      </Button>

      <PageHeader
        className="no-print"
        title={invoice.number}
        description={`${invoice.client.company} · ${money(totals.total)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer /> {t("finance.invoices.actions.print")}
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Download /> {t("finance.invoices.actions.download")}
            </Button>
            {isOpen && (
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  toast({
                    title: t("finance.invoices.toast.reminderTitle"),
                    description: t("finance.invoices.toast.reminderBody", { number: invoice.number, email: invoice.client.email }),
                    tone: "info",
                  })
                }
              >
                <AlarmClock /> {t("finance.invoices.actions.remind")}
              </Button>
            )}
            {invoice.status === "draft" && (
              <Button size="sm" loading={updateStatus.isPending} onClick={() => setStatus("sent")}>
                {!updateStatus.isPending && <Send />} {t("finance.invoices.actions.send")}
              </Button>
            )}
            {isOpen && (
              <Button size="sm" variant="success" loading={updateStatus.isPending} onClick={() => setStatus("paid")}>
                {!updateStatus.isPending && <CheckCircle2 />} {t("finance.invoices.actions.markPaid")}
              </Button>
            )}
          </div>
        }
      />

      {invoice.status === "overdue" && (
        <Alert variant="destructive" className="no-print">
          {t("finance.invoiceDetail.overdueAlert", {
            days: t("finance.invoiceDetail.overdueDays", { count: Math.max(1, overdueDays) }),
          })}
        </Alert>
      )}
      {invoice.status === "paid" && (
        <Alert variant="success" className="no-print">
          {t("finance.invoiceDetail.paidAlert")}
        </Alert>
      )}
      {invoice.status === "void" && (
        <Alert className="no-print">{t("finance.invoiceDetail.voidAlert")}</Alert>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* The printable document */}
        <Card className="min-w-0 overflow-hidden xl:col-span-2 print:border-0">
          <div className="h-1.5 bg-primary print:hidden" />
          <CardContent className="space-y-8 p-5 sm:p-8 print:p-0">
            <div className="flex flex-col justify-between gap-6 sm:flex-row">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <Zap className="size-5" />
                  </span>
                  <span className="text-lg font-bold">{COMPANY.name}</span>
                </div>
                <address className="mt-3 text-xs not-italic leading-relaxed text-muted-foreground">
                  {COMPANY.address.map((l) => (
                    <div key={l}>{l}</div>
                  ))}
                  <div>{COMPANY.email}</div>
                </address>
              </div>
              <div className="sm:text-end">
                <p className="text-2xl font-bold uppercase tracking-wide text-primary">
                  {t("finance.invoiceDetail.invoice")}
                </p>
                <p className="mt-1 font-mono text-sm">{invoice.number}</p>
                <StatusBadge tone={invoiceTone[invoice.status]} className="mt-2">
                  {invoiceStatusLabel(invoice.status)}
                </StatusBadge>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 rounded-lg bg-muted/40 p-4 sm:grid-cols-3 print:bg-transparent print:p-0">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t("finance.invoiceDetail.billTo")}
                </p>
                <p className="mt-2 text-sm font-semibold">{invoice.client.company}</p>
                <p className="text-xs text-muted-foreground">{invoice.client.name}</p>
                <p className="text-xs text-muted-foreground">{invoice.client.address}</p>
                <p className="break-all text-xs text-muted-foreground">{invoice.client.email}</p>
              </div>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">{t("finance.invoiceDetail.issueDate")}</dt>
                  <dd className="font-medium">{formatDate(invoice.issueDate, { dateStyle: "long" })}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">{t("finance.invoiceDetail.dueDate")}</dt>
                  <dd className="font-medium">{formatDate(invoice.dueDate, { dateStyle: "long" })}</dd>
                </div>
              </dl>
              <div className="sm:text-end">
                <p className="text-xs text-muted-foreground">{t("finance.invoiceDetail.balanceDue")}</p>
                <p className="numeric mt-1 text-2xl font-bold">
                  {money(invoice.status === "void" ? 0 : totals.balance)}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[30rem] text-sm">
                <thead>
                  <tr className="border-b text-xs text-muted-foreground">
                    <th className="py-2 text-start font-medium">{t("finance.invoiceForm.item")}</th>
                    <th className="px-3 py-2 text-end font-medium">{t("finance.invoiceForm.quantity")}</th>
                    <th className="px-3 py-2 text-end font-medium">{t("finance.invoiceForm.rate")}</th>
                    <th className="py-2 text-end font-medium">{t("finance.invoiceForm.amount")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {invoice.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 font-medium">{item.description}</td>
                      <td className="numeric px-3 py-3 text-end">{formatNumber(item.quantity)}</td>
                      <td className="numeric px-3 py-3 text-end">{money(item.rate)}</td>
                      <td className="numeric py-3 text-end font-medium">{money(item.quantity * item.rate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <dl className="w-full space-y-2 text-sm sm:max-w-xs">
                <div className="flex justify-between text-muted-foreground">
                  <dt>{t("finance.invoiceForm.subtotal")}</dt>
                  <dd className="numeric">{money(totals.subtotal)}</dd>
                </div>
                {invoice.discount > 0 && (
                  <div className="flex justify-between text-muted-foreground">
                    <dt>{t("finance.invoiceDetail.discount")}</dt>
                    <dd className="numeric">−{money(invoice.discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <dt>{t("finance.invoiceForm.tax", { rate: formatNumber(invoice.taxRate, { style: "percent" }) })}</dt>
                  <dd className="numeric">{money(totals.tax)}</dd>
                </div>
                <div className="flex justify-between border-t pt-2 font-semibold">
                  <dt>{t("finance.invoiceForm.total")}</dt>
                  <dd className="numeric">{money(totals.total)}</dd>
                </div>
                {invoice.amountPaid > 0 && (
                  <div className="flex justify-between text-success">
                    <dt>{t("finance.invoiceDetail.amountPaid")}</dt>
                    <dd className="numeric">−{money(invoice.amountPaid)}</dd>
                  </div>
                )}
                <div className="flex justify-between rounded-md bg-primary/10 px-3 py-2 text-base font-bold text-primary print:bg-transparent print:px-0">
                  <dt>{t("finance.invoiceDetail.balanceDue")}</dt>
                  <dd className="numeric">{money(invoice.status === "void" ? 0 : totals.balance)}</dd>
                </div>
              </dl>
            </div>

            <div className="grid grid-cols-1 gap-6 border-t pt-6 text-xs sm:grid-cols-2">
              <div>
                <p className="font-semibold uppercase tracking-wide text-muted-foreground">
                  {t("finance.invoiceDetail.notes")}
                </p>
                <p className="mt-2 leading-relaxed text-muted-foreground">{invoice.notes}</p>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wide text-muted-foreground">
                  {t("finance.invoiceDetail.paymentInfo")}
                </p>
                <dl className="mt-2 space-y-1 text-muted-foreground">
                  <div className="flex gap-2">
                    <dt className="w-20 shrink-0">{t("finance.invoiceDetail.bank")}</dt>
                    <dd className="text-foreground">{COMPANY.bank}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="w-20 shrink-0">{t("finance.invoiceDetail.accountNo")}</dt>
                    <dd dir="ltr" className="font-mono text-foreground">{COMPANY.account}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="w-20 shrink-0">{t("finance.invoiceDetail.routing")}</dt>
                    <dd dir="ltr" className="font-mono text-foreground">{COMPANY.routing}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="no-print space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{t("finance.invoiceDetail.paymentTitle")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="numeric text-2xl font-bold">{money(invoice.amountPaid)}</p>
              <Progress value={totals.total ? (invoice.amountPaid / totals.total) * 100 : 0} />
              <p className="text-xs text-muted-foreground">
                {t("finance.invoiceDetail.paidOf", { paid: money(invoice.amountPaid), total: money(totals.total) })}
              </p>
              {invoice.status !== "void" && invoice.status !== "paid" && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-destructive"
                  onClick={() => setVoidOpen(true)}
                >
                  <Ban /> {t("finance.invoices.actions.void")}
                </Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{t("finance.invoiceDetail.activity")}</CardTitle>
            </CardHeader>
            <CardContent>
              <Timeline entries={activity(invoice, t)} />
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={voidOpen}
        onClose={() => setVoidOpen(false)}
        title={t("finance.invoices.actions.void")}
        description={t("finance.invoices.toast.voidBody", { number: invoice.number })}
        confirmLabel={t("finance.invoices.actions.void")}
        cancelLabel={t("common.actions.cancel")}
        tone="destructive"
        loading={updateStatus.isPending}
        onConfirm={async () => {
          await setStatus("void");
          setVoidOpen(false);
        }}
      />
    </div>
  );
}
