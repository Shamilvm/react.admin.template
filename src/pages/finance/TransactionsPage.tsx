import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, CreditCard, Landmark, PiggyBank } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { DataTable } from "@/components/data-table";
import { useTransactions } from "@/hooks/use-finance";
import { useT } from "@/i18n";
import { ACCOUNTS, type BankAccount, type Transaction } from "@/lib/mock/finance";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { money, transactionStatusLabel, transactionTone } from "./finance-labels";

const ACCOUNT_ICON: Record<BankAccount["kind"], typeof Landmark> = {
  checking: Landmark,
  savings: PiggyBank,
  credit: CreditCard,
};

export default function TransactionsPage() {
  const t = useT();
  const { data, isLoading, isFetching } = useTransactions();
  const transactions = React.useMemo(() => data ?? [], [data]);

  const flow = React.useMemo(() => {
    const done = transactions.filter((tx) => tx.status === "completed");
    return {
      in: done.filter((tx) => tx.type === "credit").reduce((s, tx) => s + tx.amount, 0),
      out: done.filter((tx) => tx.type === "debit").reduce((s, tx) => s + tx.amount, 0),
    };
  }, [transactions]);

  const columns = React.useMemo<ColumnDef<Transaction>[]>(() => {
    const unique = (key: "account" | "category") =>
      [...new Set(transactions.map((tx) => tx[key]))].sort().map((value) => ({ label: value, value }));
    const signed = (tx: Transaction) => (tx.type === "credit" ? tx.amount : -tx.amount);

    return [
      {
        id: "date",
        header: t("finance.transactions.columns.date"),
        accessorKey: "date",
        meta: { label: t("finance.transactions.columns.date"), filter: { type: "date" }, hideBelow: "md" },
        cell: ({ row }) => (
          <div className="whitespace-nowrap text-xs">
            <p className="font-medium">{formatDate(row.original.date)}</p>
            <p className="text-muted-foreground">
              {formatDate(row.original.date, { hour: "numeric", minute: "2-digit" })}
            </p>
          </div>
        ),
      },
      {
        id: "description",
        header: t("finance.transactions.columns.description"),
        accessorFn: (tx) => `${tx.description} ${tx.reference}`,
        enableHiding: false,
        meta: {
          label: t("finance.transactions.columns.description"),
          filter: { type: "text" },
          exportValue: (tx) => tx.description,
          cellClassName: "max-w-0 md:max-w-none",
        },
        cell: ({ row }) => {
          const credit = row.original.type === "credit";
          return (
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full",
                  credit ? "bg-success/10 text-success" : "bg-muted text-muted-foreground",
                )}
              >
                {credit ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{row.original.description}</p>
                <p className="truncate font-mono text-xs text-muted-foreground">{row.original.reference}</p>
              </div>
            </div>
          );
        },
      },
      {
        id: "account",
        header: t("finance.transactions.columns.account"),
        accessorKey: "account",
        meta: {
          label: t("finance.transactions.columns.account"),
          filter: { type: "select", options: unique("account"), toolbar: true },
          hideBelow: "lg",
        },
        cell: ({ row }) => <span className="whitespace-nowrap text-xs">{row.original.account}</span>,
      },
      {
        id: "category",
        header: t("finance.transactions.columns.category"),
        accessorKey: "category",
        meta: {
          label: t("finance.transactions.columns.category"),
          filter: { type: "select", options: unique("category") },
          hideBelow: "xl",
        },
        cell: ({ row }) => (
          <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            {row.original.category}
          </span>
        ),
      },
      {
        id: "type",
        header: t("finance.transactions.columns.type"),
        accessorKey: "type",
        meta: {
          label: t("finance.transactions.columns.type"),
          filter: {
            type: "select",
            toolbar: true,
            options: [
              { label: t("finance.transactions.type.credit"), value: "credit" },
              { label: t("finance.transactions.type.debit"), value: "debit" },
            ],
          },
          defaultHidden: true,
          exportValue: (tx) => t(`finance.transactions.type.${tx.type}`),
        },
        cell: ({ row }) => <span className="text-xs">{t(`finance.transactions.type.${row.original.type}`)}</span>,
      },
      {
        id: "amount",
        header: t("finance.transactions.columns.amount"),
        accessorFn: signed,
        meta: {
          label: t("finance.transactions.columns.amount"),
          filter: { type: "number", format: formatCurrency },
          align: "right",
        },
        cell: ({ row }) => {
          const credit = row.original.type === "credit";
          return (
            <span
              dir="ltr"
              className={cn(
                "numeric whitespace-nowrap font-semibold",
                credit && "text-success",
                row.original.status === "failed" && "text-muted-foreground line-through",
              )}
            >
              {credit ? "+" : "−"}
              {money(row.original.amount)}
            </span>
          );
        },
      },
      {
        id: "status",
        header: t("finance.transactions.columns.status"),
        accessorKey: "status",
        meta: {
          label: t("finance.transactions.columns.status"),
          filter: {
            type: "select",
            options: (["completed", "pending", "failed"] as const).map((value) => ({
              label: transactionStatusLabel(value),
              value,
            })),
          },
          hideBelow: "sm",
          exportValue: (tx) => transactionStatusLabel(tx.status),
        },
        cell: ({ row }) => (
          <StatusBadge tone={transactionTone[row.original.status]}>
            {transactionStatusLabel(row.original.status)}
          </StatusBadge>
        ),
      },
    ];
  }, [t, transactions]);

  return (
    <div className="space-y-6">
      <PageHeader title={t("finance.transactions.title")} description={t("finance.transactions.description")} />

      <div className="flex snap-x gap-3 overflow-x-auto pb-1 sm:gap-4 xl:grid xl:grid-cols-4 xl:overflow-visible xl:pb-0">
        {ACCOUNTS.map((a) => {
          const Icon = ACCOUNT_ICON[a.kind];
          return (
            <div
              key={a.id}
              className="min-w-[15rem] shrink-0 snap-start rounded-xl border bg-card p-4 shadow-card xl:min-w-0"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-4" />
                </span>
                <span dir="ltr" className="font-mono text-xs text-muted-foreground">
                  •••• {a.last4}
                </span>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                {a.name} · {a.bank}
              </p>
              <p className={cn("numeric truncate text-xl font-bold", a.balance < 0 && "text-destructive")}>
                {money(a.balance)}
              </p>
              <p className="text-xs text-muted-foreground">{t(`finance.accountKind.${a.kind}`)}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-card">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-success/10 text-success">
            <ArrowDownLeft className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs text-muted-foreground">{t("finance.transactions.moneyIn")}</p>
            <p className="numeric truncate text-lg font-bold text-success">{formatCurrency(flow.in)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-card">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
            <ArrowUpRight className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs text-muted-foreground">{t("finance.transactions.moneyOut")}</p>
            <p className="numeric truncate text-lg font-bold">{formatCurrency(flow.out)}</p>
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={transactions}
        getRowId={(tx) => tx.id}
        isLoading={isLoading}
        isFetching={isFetching}
        storageKey="finance-transactions"
        searchPlaceholder={t("finance.transactions.search")}
        resultLabel={(count) => t("finance.transactions.count", { count })}
        exportFilename="transactions"
        initialSorting={[{ id: "date", desc: true }]}
        emptyState={{
          icon: <ArrowLeftRight />,
          title: t("finance.transactions.emptyTitle"),
          description: t("finance.transactions.emptyBody"),
        }}
      />
    </div>
  );
}
