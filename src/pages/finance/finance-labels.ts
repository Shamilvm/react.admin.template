import type { StatusBadgeProps } from "@/components/ui/status-badge";
import { t, type TKey } from "@/i18n";
import { formatCurrency } from "@/lib/utils";
import type { ExpenseCategory, ExpenseStatus, InvoiceStatus, TransactionStatus } from "@/lib/mock/finance";

type Tone = NonNullable<StatusBadgeProps["tone"]>;

export const invoiceTone: Record<InvoiceStatus, Tone> = {
  draft: "muted",
  sent: "info",
  partial: "warning",
  paid: "success",
  overdue: "destructive",
  void: "muted",
};

export const expenseTone: Record<ExpenseStatus, Tone> = {
  pending: "warning",
  approved: "info",
  rejected: "destructive",
  reimbursed: "success",
};

export const transactionTone: Record<TransactionStatus, Tone> = {
  completed: "success",
  pending: "warning",
  failed: "destructive",
};

export const invoiceStatusLabel = (s: InvoiceStatus) => t(`finance.invoiceStatus.${s}` as TKey);
export const expenseStatusLabel = (s: ExpenseStatus) => t(`finance.expenseStatus.${s}` as TKey);
export const transactionStatusLabel = (s: TransactionStatus) => t(`finance.transactionStatus.${s}` as TKey);
export const categoryLabel = (c: ExpenseCategory) => t(`finance.categories.${c}` as TKey);

/** Money with cents, used wherever amounts are itemised (invoices, ledgers). */
export const money = (value: number) => formatCurrency(value, "USD", 2);

/** Whole days from `from` until `to` (ISO dates); negative when `to` is in the past. */
export const daysBetween = (from: string | Date, to: string | Date) =>
  Math.round((new Date(to).getTime() - new Date(from).getTime()) / 86_400_000);

/** Mock "today" so seeded data reads consistently. */
export const TODAY = "2026-09-30";
