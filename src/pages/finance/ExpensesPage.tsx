import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  BadgeCheck, Car, Check, CircleDollarSign, Clock, Coffee, FileWarning, Laptop, Megaphone, Monitor, Paperclip,
  Plug, Plus, Receipt, ShoppingBag, X,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/status-badge";
import { RowActions } from "@/components/ui/row-actions";
import { Offcanvas } from "@/components/ui/offcanvas";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { FileDropzone } from "@/components/fields";
import { DataTable } from "@/components/data-table";
import { useCreateExpense, useExpenses, useUpdateExpenseStatus } from "@/hooks/use-finance";
import { t as translate, useT } from "@/i18n";
import {
  EXPENSE_CATEGORIES, EXPENSE_STATUSES, type Expense, type ExpenseCategory, type ExpenseStatus,
} from "@/lib/mock/finance";
import { useAuthStore } from "@/store/auth.store";
import { formatCurrency, formatDate } from "@/lib/utils";
import { categoryLabel, expenseStatusLabel, expenseTone, money, TODAY } from "./finance-labels";
import { SummaryTile } from "./summary-tile";

const CATEGORY_ICON: Record<ExpenseCategory, typeof Car> = {
  travel: Car,
  meals: Coffee,
  software: Laptop,
  office: ShoppingBag,
  marketing: Megaphone,
  utilities: Plug,
  equipment: Monitor,
};

const PAYMENT_METHODS = ["corporate", "personal", "transfer"] as const;

const createSchema = () =>
  z.object({
    merchant: z.string().trim().min(2, translate("finance.expenses.form.validation.merchant")),
    description: z.string().trim().min(3, translate("finance.expenses.form.validation.purpose")),
    category: z.enum(EXPENSE_CATEGORIES),
    amount: z.coerce
      .number({ invalid_type_error: translate("finance.expenses.form.validation.amount") })
      .positive(translate("finance.expenses.form.validation.amount")),
    date: z.string().min(1, translate("finance.expenses.form.validation.date")),
    paymentMethod: z.enum(PAYMENT_METHODS),
    receipt: z.array(z.instanceof(File)),
  });

type ExpenseForm = z.infer<ReturnType<typeof createSchema>>;

const DEFAULTS: ExpenseForm = {
  merchant: "",
  description: "",
  category: "travel",
  amount: 0,
  date: TODAY,
  paymentMethod: "corporate",
  receipt: [],
};

export default function ExpensesPage() {
  const t = useT();
  const { toast } = useToast();
  const userName = useAuthStore((s) => s.user?.name ?? "");
  const { data, isLoading, isFetching } = useExpenses();
  const updateStatus = useUpdateExpenseStatus();
  const createExpense = useCreateExpense();
  const [formOpen, setFormOpen] = React.useState(false);
  const expenses = React.useMemo(() => data ?? [], [data]);

  const summary = React.useMemo(() => {
    const sum = (list: Expense[]) => list.reduce((s, e) => s + e.amount, 0);
    const by = (status: ExpenseStatus) => expenses.filter((e) => e.status === status);
    const missing = expenses.filter((e) => !e.hasReceipt);
    return {
      pending: { count: by("pending").length, amount: sum(by("pending")) },
      approved: { count: by("approved").length, amount: sum(by("approved")) },
      reimbursed: { count: by("reimbursed").length, amount: sum(by("reimbursed")) },
      missing: { count: missing.length, amount: sum(missing) },
    };
  }, [expenses]);

  const setStatus = React.useCallback(
    async (ids: string[], status: ExpenseStatus) => {
      try {
        await updateStatus.mutateAsync({ ids, status });
        toast({
          title: translate("finance.expenses.toast.updatedTitle"),
          description: translate("finance.expenses.toast.updatedBody", {
            count: ids.length,
            status: expenseStatusLabel(status).toLowerCase(),
          }),
          tone: status === "rejected" ? "info" : "success",
        });
      } catch {
        toast({ title: translate("common.toast.error"), description: translate("finance.expenses.toast.error"), tone: "error" });
      }
    },
    [toast, updateStatus],
  );

  const columns = React.useMemo<ColumnDef<Expense>[]>(() => {
    const categoryOptions = EXPENSE_CATEGORIES.map((value) => ({ label: categoryLabel(value), value }));
    const statusOptions = EXPENSE_STATUSES.map((value) => ({ label: expenseStatusLabel(value), value }));
    const people = [...new Set(expenses.map((e) => e.submittedBy))].sort().map((value) => ({ label: value, value }));

    return [
      {
        id: "merchant",
        header: t("finance.expenses.columns.merchant"),
        accessorFn: (e) => `${e.merchant} ${e.description}`,
        enableHiding: false,
        meta: { label: t("finance.expenses.columns.merchant"), filter: { type: "text" }, exportValue: (e) => e.merchant },
        cell: ({ row }) => {
          const Icon = CATEGORY_ICON[row.original.category];
          return (
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Icon className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{row.original.merchant}</p>
                <p className="truncate text-xs text-muted-foreground">{row.original.description}</p>
              </div>
            </div>
          );
        },
      },
      {
        id: "category",
        header: t("finance.expenses.columns.category"),
        accessorKey: "category",
        meta: {
          label: t("finance.expenses.columns.category"),
          filter: { type: "select", options: categoryOptions, toolbar: true },
          hideBelow: "lg",
          exportValue: (e) => categoryLabel(e.category),
        },
        cell: ({ row }) => <span className="whitespace-nowrap text-xs">{categoryLabel(row.original.category)}</span>,
      },
      {
        id: "submittedBy",
        header: t("finance.expenses.columns.submittedBy"),
        accessorKey: "submittedBy",
        meta: { label: t("finance.expenses.columns.submittedBy"), filter: { type: "select", options: people }, hideBelow: "md" },
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Avatar name={row.original.submittedBy} size="xs" />
            <span className="truncate text-sm">{row.original.submittedBy}</span>
          </div>
        ),
      },
      {
        id: "date",
        header: t("finance.expenses.columns.date"),
        accessorKey: "date",
        meta: { label: t("finance.expenses.columns.date"), filter: { type: "date" }, hideBelow: "lg" },
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs text-muted-foreground">{formatDate(row.original.date)}</span>
        ),
      },
      {
        id: "receipt",
        header: t("finance.expenses.columns.receipt"),
        accessorFn: (e) => (e.hasReceipt ? "attached" : "missing"),
        meta: {
          label: t("finance.expenses.columns.receipt"),
          filter: {
            type: "select",
            options: [
              { label: t("finance.expenses.receipt.attached"), value: "attached" },
              { label: t("finance.expenses.receipt.missing"), value: "missing" },
            ],
          },
          hideBelow: "xl",
        },
        cell: ({ row }) =>
          row.original.hasReceipt ? (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Paperclip className="size-3.5" /> {t("finance.expenses.receipt.attached")}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-warning">
              <FileWarning className="size-3.5" /> {t("finance.expenses.receipt.missing")}
            </span>
          ),
      },
      {
        id: "amount",
        header: t("finance.expenses.columns.amount"),
        accessorKey: "amount",
        meta: { label: t("finance.expenses.columns.amount"), filter: { type: "number", format: formatCurrency }, align: "right" },
        cell: ({ row }) => <span className="numeric whitespace-nowrap font-semibold">{money(row.original.amount)}</span>,
      },
      {
        id: "status",
        header: t("finance.expenses.columns.status"),
        accessorKey: "status",
        meta: {
          label: t("finance.expenses.columns.status"),
          filter: { type: "select", options: statusOptions, toolbar: true },
          hideBelow: "sm",
          exportValue: (e) => expenseStatusLabel(e.status),
        },
        cell: ({ row }) => (
          <StatusBadge tone={expenseTone[row.original.status]}>{expenseStatusLabel(row.original.status)}</StatusBadge>
        ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("finance.expenses.columns.actions")}</span>,
        meta: { label: t("finance.expenses.columns.actions"), headerClassName: "w-12", cellClassName: "w-12 text-end" },
        enableSorting: false,
        enableHiding: false,
        enableGlobalFilter: false,
        cell: ({ row }) => {
          const e = row.original;
          return (
            <RowActions
              actions={[
                { label: t("finance.expenses.actions.approve"), icon: <Check className="size-3.5" />, disabled: e.status !== "pending", onClick: () => setStatus([e.id], "approved") },
                { label: t("finance.expenses.actions.reimburse"), icon: <CircleDollarSign className="size-3.5" />, disabled: e.status !== "approved", onClick: () => setStatus([e.id], "reimbursed") },
                { label: t("finance.expenses.actions.reject"), icon: <X className="size-3.5" />, tone: "destructive", disabled: e.status !== "pending", onClick: () => setStatus([e.id], "rejected") },
              ]}
            />
          );
        },
      },
    ];
  }, [expenses, setStatus, t]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("finance.expenses.title")}
        description={t("finance.expenses.description")}
        actions={
          <Button size="sm" onClick={() => setFormOpen(true)}>
            <Plus /> {t("finance.expenses.add")}
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <SummaryTile
          label={t("finance.expenses.summary.pending")}
          value={formatCurrency(summary.pending.amount)}
          caption={t("finance.expenses.summary.items", { count: summary.pending.count })}
          icon={<Clock />}
          className="bg-warning/10 text-warning"
        />
        <SummaryTile
          label={t("finance.expenses.summary.approved")}
          value={formatCurrency(summary.approved.amount)}
          caption={t("finance.expenses.summary.items", { count: summary.approved.count })}
          icon={<BadgeCheck />}
          className="bg-info/10 text-info"
        />
        <SummaryTile
          label={t("finance.expenses.summary.reimbursed")}
          value={formatCurrency(summary.reimbursed.amount)}
          caption={t("finance.expenses.summary.items", { count: summary.reimbursed.count })}
          icon={<CircleDollarSign />}
          className="bg-success/10 text-success"
        />
        <SummaryTile
          label={t("finance.expenses.summary.missingReceipts")}
          value={formatCurrency(summary.missing.amount)}
          caption={t("finance.expenses.summary.items", { count: summary.missing.count })}
          icon={<FileWarning />}
          className="bg-destructive/10 text-destructive"
        />
      </div>

      <DataTable
        columns={columns}
        data={expenses}
        getRowId={(e) => e.id}
        isLoading={isLoading}
        isFetching={isFetching}
        storageKey="finance-expenses"
        searchPlaceholder={t("finance.expenses.search")}
        resultLabel={(count) => t("finance.expenses.count", { count })}
        exportFilename="expenses"
        enableRowSelection
        initialSorting={[{ id: "date", desc: true }]}
        bulkActions={(rows, clear) => {
          const pending = rows.filter((r) => r.status === "pending").map((r) => r.id);
          return (
            <>
              <Button
                size="sm"
                variant="outline"
                disabled={!pending.length}
                onClick={async () => {
                  await setStatus(pending, "approved");
                  clear();
                }}
              >
                <Check /> {t("finance.expenses.actions.approveSelected", { count: pending.length })}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="text-destructive"
                disabled={!pending.length}
                onClick={async () => {
                  await setStatus(pending, "rejected");
                  clear();
                }}
              >
                <X /> {t("finance.expenses.actions.rejectSelected", { count: pending.length })}
              </Button>
            </>
          );
        }}
        emptyState={{
          icon: <Receipt />,
          title: t("finance.expenses.emptyTitle"),
          description: t("finance.expenses.emptyBody"),
        }}
      />

      <ExpenseFormPanel
        open={formOpen}
        onClose={() => setFormOpen(false)}
        pending={createExpense.isPending}
        onSubmit={async (values) => {
          const method = {
            corporate: "Corporate card *8812",
            personal: "Personal card",
            transfer: "Bank transfer",
          }[values.paymentMethod];
          try {
            await createExpense.mutateAsync({
              submittedBy: userName,
              data: {
                merchant: values.merchant,
                description: values.description,
                category: values.category,
                amount: values.amount,
                date: values.date,
                paymentMethod: method,
                hasReceipt: values.receipt.length > 0,
              },
            });
            toast({
              title: t("finance.expenses.toast.createdTitle"),
              description: t("finance.expenses.toast.createdBody", { merchant: values.merchant }),
              tone: "success",
            });
            setFormOpen(false);
          } catch {
            toast({ title: t("common.toast.error"), description: t("finance.expenses.toast.error"), tone: "error" });
          }
        }}
      />
    </div>
  );
}

function ExpenseFormPanel({
  open,
  onClose,
  onSubmit,
  pending,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: ExpenseForm) => Promise<void>;
  pending: boolean;
}) {
  const t = useT();
  const schema = React.useMemo(() => createSchema(), []);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ExpenseForm>({ resolver: zodResolver(schema), defaultValues: DEFAULTS });

  React.useEffect(() => {
    if (open) reset(DEFAULTS);
  }, [open, reset]);

  const categoryOptions = EXPENSE_CATEGORIES.map((value) => ({ label: categoryLabel(value), value }));
  const methodOptions = PAYMENT_METHODS.map((value) => ({
    label: t(`finance.expenses.form.methods.${value}`),
    value,
  }));

  return (
    <Offcanvas
      open={open}
      onClose={onClose}
      title={t("finance.expenses.form.title")}
      description={t("finance.expenses.form.description")}
      size="md"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            {t("common.actions.cancel")}
          </Button>
          <Button type="submit" form="expense-form" loading={pending}>
            {t("finance.expenses.form.submit")}
          </Button>
        </div>
      }
    >
      <form id="expense-form" noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField label={t("finance.expenses.form.merchant")} htmlFor="exp-merchant" required error={errors.merchant?.message}>
          <Input
            id="exp-merchant"
            placeholder={t("finance.expenses.form.merchantPlaceholder")}
            invalid={!!errors.merchant}
            {...register("merchant")}
          />
        </FormField>
        <FormField label={t("finance.expenses.form.purpose")} htmlFor="exp-purpose" required error={errors.description?.message}>
          <Input
            id="exp-purpose"
            placeholder={t("finance.expenses.form.purposePlaceholder")}
            invalid={!!errors.description}
            {...register("description")}
          />
        </FormField>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label={t("finance.expenses.form.amount")} htmlFor="exp-amount" required error={errors.amount?.message}>
            <Input
              id="exp-amount"
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              invalid={!!errors.amount}
              {...register("amount")}
            />
          </FormField>
          <FormField label={t("finance.expenses.form.date")} htmlFor="exp-date" required error={errors.date?.message}>
            <Input id="exp-date" type="date" invalid={!!errors.date} {...register("date")} />
          </FormField>
          <FormField label={t("finance.expenses.form.category")} htmlFor="exp-category">
            <Select id="exp-category" options={categoryOptions} {...register("category")} />
          </FormField>
          <FormField label={t("finance.expenses.form.paymentMethod")} htmlFor="exp-method">
            <Select id="exp-method" options={methodOptions} {...register("paymentMethod")} />
          </FormField>
        </div>
        <FormField label={t("finance.expenses.form.receipt")} htmlFor="exp-receipt">
          <Controller
            control={control}
            name="receipt"
            render={({ field }) => (
              <FileDropzone
                id="exp-receipt"
                value={field.value}
                onChange={field.onChange}
                accept="image/*,application/pdf"
                maxFiles={1}
                hint={t("finance.expenses.form.receiptHint")}
              />
            )}
          />
        </FormField>
      </form>
    </Offcanvas>
  );
}

