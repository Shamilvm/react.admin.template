import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createExpense, createInvoice, fetchBudgets, fetchExpenses, fetchFinanceOverview, fetchFinanceReports,
  fetchInvoice, fetchInvoices, fetchTransactions, updateExpenseStatus, updateInvoiceStatus,
  type ExpenseInput, type ExpenseStatus, type InvoiceInput, type InvoiceStatus,
} from "@/lib/mock/finance";

export const financeKeys = {
  all: ["finance"] as const,
  overview: ["finance", "overview"] as const,
  reports: ["finance", "reports"] as const,
  invoices: ["finance", "invoices"] as const,
  invoice: (id: string) => ["finance", "invoices", id] as const,
  expenses: ["finance", "expenses"] as const,
  transactions: ["finance", "transactions"] as const,
  budgets: ["finance", "budgets"] as const,
};

export const useFinanceOverview = () =>
  useQuery({ queryKey: financeKeys.overview, queryFn: fetchFinanceOverview });

export const useFinanceReports = () =>
  useQuery({ queryKey: financeKeys.reports, queryFn: fetchFinanceReports });

export const useInvoices = () => useQuery({ queryKey: financeKeys.invoices, queryFn: fetchInvoices });

export const useInvoice = (id: string) =>
  useQuery({ queryKey: financeKeys.invoice(id), queryFn: () => fetchInvoice(id), enabled: !!id });

export function useCreateInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: InvoiceInput) => createInvoice(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: financeKeys.all }),
  });
}

export function useUpdateInvoiceStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: InvoiceStatus }) => updateInvoiceStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: financeKeys.all }),
  });
}

export const useExpenses = () => useQuery({ queryKey: financeKeys.expenses, queryFn: fetchExpenses });

export function useCreateExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ data, submittedBy }: { data: ExpenseInput; submittedBy: string }) =>
      createExpense(data, submittedBy),
    onSuccess: () => qc.invalidateQueries({ queryKey: financeKeys.all }),
  });
}

export function useUpdateExpenseStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ids, status }: { ids: string[]; status: ExpenseStatus }) => updateExpenseStatus(ids, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: financeKeys.all }),
  });
}

export const useTransactions = () =>
  useQuery({ queryKey: financeKeys.transactions, queryFn: fetchTransactions });

export const useBudgets = () => useQuery({ queryKey: financeKeys.budgets, queryFn: fetchBudgets });
