import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { AlarmClock, CheckCircle2, Eye, FileClock, FilePen, FileText, Plus, Printer, Send, Wallet } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/status-badge";
import { RowActions } from "@/components/ui/row-actions";
import { useToast } from "@/components/ui/toast";
import { DataTable } from "@/components/data-table";
import { useInvoices, useUpdateInvoiceStatus } from "@/hooks/use-finance";
import { t as translate, useT } from "@/i18n";
import { INVOICE_STATUSES, invoiceTotals, type Invoice, type InvoiceStatus } from "@/lib/mock/finance";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { invoiceStatusLabel, invoiceTone, money } from "./finance-labels";
import { SummaryTile } from "./summary-tile";

export default function InvoicesPage() {
  const t = useT();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data, isLoading, isFetching } = useInvoices();
  const updateStatus = useUpdateInvoiceStatus();
  const invoices = React.useMemo(() => data ?? [], [data]);

  const summary = React.useMemo(() => {
    const pick = (statuses: InvoiceStatus[], field: "balance" | "total") => {
      const list = invoices.filter((i) => statuses.includes(i.status));
      return { count: list.length, amount: list.reduce((s, i) => s + invoiceTotals(i)[field], 0) };
    };
    return {
      outstanding: pick(["sent", "partial", "overdue"], "balance"),
      overdue: pick(["overdue"], "balance"),
      paid: pick(["paid"], "total"),
      draft: pick(["draft"], "total"),
    };
  }, [invoices]);

  const changeStatus = React.useCallback(
    async (invoice: Invoice, status: InvoiceStatus) => {
      await updateStatus.mutateAsync({ id: invoice.id, status });
      if (status === "paid") {
        toast({
          title: translate("finance.invoices.toast.paidTitle"),
          description: translate("finance.invoices.toast.paidBody", { number: invoice.number }),
          tone: "success",
        });
      } else if (status === "sent") {
        toast({
          title: translate("finance.invoices.toast.sentTitle"),
          description: translate("finance.invoices.toast.sentBody", {
            number: invoice.number,
            email: invoice.client.email,
          }),
          tone: "success",
        });
      }
    },
    [toast, updateStatus],
  );

  const remind = React.useCallback(
    (invoice: Invoice) =>
      toast({
        title: translate("finance.invoices.toast.reminderTitle"),
        description: translate("finance.invoices.toast.reminderBody", {
          number: invoice.number,
          email: invoice.client.email,
        }),
        tone: "info",
      }),
    [toast],
  );

  const columns = React.useMemo<ColumnDef<Invoice>[]>(() => {
    const statusOptions = INVOICE_STATUSES.map((value) => ({ label: invoiceStatusLabel(value), value }));
    const clientOptions = [...new Set(invoices.map((i) => i.client.company))]
      .sort()
      .map((value) => ({ label: value, value }));

    return [
      {
        id: "number",
        header: t("finance.invoices.columns.number"),
        accessorKey: "number",
        enableHiding: false,
        meta: { label: t("finance.invoices.columns.number"), filter: { type: "text" } },
        cell: ({ row }) => (
          <Link
            to={`/finance/invoices/${row.original.id}`}
            className="whitespace-nowrap font-mono text-sm font-medium text-primary hover:underline"
          >
            {row.original.number}
          </Link>
        ),
      },
      {
        id: "client",
        header: t("finance.invoices.columns.client"),
        accessorFn: (i) => i.client.company,
        meta: {
          label: t("finance.invoices.columns.client"),
          filter: { type: "select", options: clientOptions },
          hideBelow: "md",
        },
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            <Avatar name={row.original.client.company} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium leading-none">{row.original.client.company}</p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">{row.original.client.name}</p>
            </div>
          </div>
        ),
      },
      {
        id: "issueDate",
        header: t("finance.invoices.columns.issueDate"),
        accessorKey: "issueDate",
        meta: { label: t("finance.invoices.columns.issueDate"), filter: { type: "date" }, hideBelow: "lg" },
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs text-muted-foreground">{formatDate(row.original.issueDate)}</span>
        ),
      },
      {
        id: "dueDate",
        header: t("finance.invoices.columns.dueDate"),
        accessorKey: "dueDate",
        meta: { label: t("finance.invoices.columns.dueDate"), filter: { type: "date" }, hideBelow: "lg" },
        cell: ({ row }) => (
          <span
            className={cn(
              "whitespace-nowrap text-xs",
              row.original.status === "overdue" ? "font-medium text-destructive" : "text-muted-foreground",
            )}
          >
            {formatDate(row.original.dueDate)}
          </span>
        ),
      },
      {
        id: "total",
        header: t("finance.invoices.columns.total"),
        accessorFn: (i) => invoiceTotals(i).total,
        meta: {
          label: t("finance.invoices.columns.total"),
          filter: { type: "number", format: formatCurrency },
          align: "right",
        },
        cell: ({ getValue }) => (
          <span className="numeric whitespace-nowrap font-semibold">{money(getValue<number>())}</span>
        ),
      },
      {
        id: "balance",
        header: t("finance.invoices.columns.balance"),
        accessorFn: (i) => (i.status === "void" ? 0 : invoiceTotals(i).balance),
        meta: {
          label: t("finance.invoices.columns.balance"),
          filter: { type: "number", format: formatCurrency },
          align: "right",
          hideBelow: "xl",
        },
        cell: ({ getValue }) => {
          const v = getValue<number>();
          return (
            <span className={cn("numeric whitespace-nowrap", v === 0 ? "text-muted-foreground" : "font-medium")}>
              {money(v)}
            </span>
          );
        },
      },
      {
        id: "status",
        header: t("finance.invoices.columns.status"),
        accessorKey: "status",
        meta: {
          label: t("finance.invoices.columns.status"),
          filter: { type: "select", options: statusOptions, toolbar: true },
          exportValue: (i) => invoiceStatusLabel(i.status),
        },
        cell: ({ row }) => (
          <StatusBadge tone={invoiceTone[row.original.status]} className="whitespace-nowrap">
            {invoiceStatusLabel(row.original.status)}
          </StatusBadge>
        ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("finance.invoices.columns.actions")}</span>,
        meta: { label: t("finance.invoices.columns.actions"), headerClassName: "w-12", cellClassName: "w-12 text-end" },
        enableSorting: false,
        enableHiding: false,
        enableGlobalFilter: false,
        cell: ({ row }) => {
          const inv = row.original;
          const open = ["sent", "partial", "overdue"].includes(inv.status);
          return (
            <RowActions
              actions={[
                {
                  label: t("common.actions.viewDetails"),
                  icon: <Eye className="size-3.5" />,
                  onClick: () => navigate(`/finance/invoices/${inv.id}`),
                },
                ...(inv.status === "draft"
                  ? [{ label: t("finance.invoices.actions.send"), icon: <Send className="size-3.5" />, onClick: () => changeStatus(inv, "sent") }]
                  : []),
                ...(open
                  ? [
                      { label: t("finance.invoices.actions.markPaid"), icon: <CheckCircle2 className="size-3.5" />, onClick: () => changeStatus(inv, "paid") },
                      { label: t("finance.invoices.actions.remind"), icon: <AlarmClock className="size-3.5" />, onClick: () => remind(inv) },
                    ]
                  : []),
                {
                  label: t("finance.invoices.actions.print"),
                  icon: <Printer className="size-3.5" />,
                  onClick: () => navigate(`/finance/invoices/${inv.id}?print=1`),
                },
              ]}
            />
          );
        },
      },
    ];
  }, [changeStatus, invoices, navigate, remind, t]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("finance.invoices.title")}
        description={t("finance.invoices.description")}
        actions={
          <Button size="sm" onClick={() => navigate("/finance/invoices/new")}>
            <Plus /> {t("finance.invoices.create")}
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <SummaryTile
          label={t("finance.invoices.summary.outstanding")}
          value={formatCurrency(summary.outstanding.amount)}
          caption={t("finance.invoices.summary.invoices", { count: summary.outstanding.count })}
          icon={<Wallet />}
          className="bg-primary/10 text-primary"
        />
        <SummaryTile
          label={t("finance.invoices.summary.overdue")}
          value={formatCurrency(summary.overdue.amount)}
          caption={t("finance.invoices.summary.invoices", { count: summary.overdue.count })}
          icon={<FileClock />}
          className="bg-destructive/10 text-destructive"
        />
        <SummaryTile
          label={t("finance.invoices.summary.paid")}
          value={formatCurrency(summary.paid.amount)}
          caption={t("finance.invoices.summary.invoices", { count: summary.paid.count })}
          icon={<FileText />}
          className="bg-success/10 text-success"
        />
        <SummaryTile
          label={t("finance.invoices.summary.draft")}
          value={formatCurrency(summary.draft.amount)}
          caption={t("finance.invoices.summary.invoices", { count: summary.draft.count })}
          icon={<FilePen />}
          className="bg-muted text-muted-foreground"
        />
      </div>

      <DataTable
        columns={columns}
        data={invoices}
        getRowId={(i) => i.id}
        isLoading={isLoading}
        isFetching={isFetching}
        storageKey="finance-invoices"
        searchPlaceholder={t("finance.invoices.search")}
        resultLabel={(count) => t("finance.invoices.count", { count })}
        exportFilename="invoices"
        enableRowSelection
        initialSorting={[{ id: "issueDate", desc: true }]}
        emptyState={{
          icon: <FileText />,
          title: t("finance.invoices.emptyTitle"),
          description: t("finance.invoices.emptyBody"),
          action: (
            <Button size="sm" onClick={() => navigate("/finance/invoices/new")}>
              <Plus /> {t("finance.invoices.create")}
            </Button>
          ),
        }}
      />
    </div>
  );
}
