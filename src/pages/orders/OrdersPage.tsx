import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, ShoppingCart } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/status-badge";
import { RowActions } from "@/components/ui/row-actions";
import { DataTable } from "@/components/data-table";
import { useOrders } from "@/hooks/use-data";
import type { Order } from "@/lib/mock/orders";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useT, type TKey } from "@/i18n";
import { formatPaymentMethod } from "./utils";

const statusTones: Record<
  Order["status"],
  "success" | "warning" | "destructive" | "info" | "muted" | "default"
> = {
  delivered: "success",
  shipped: "info",
  processing: "warning",
  pending: "default",
  cancelled: "destructive",
  refunded: "muted",
};

export default function OrdersPage() {
  const navigate = useNavigate();
  const t = useT();
  const { data, isLoading, isFetching } = useOrders({ page: 1, pageSize: Number.MAX_SAFE_INTEGER });
  const orders = React.useMemo(() => data?.data ?? [], [data]);

  const columns = React.useMemo<ColumnDef<Order>[]>(() => {
    const statusLabel = (status: Order["status"]) => t(`common.status.${status}` as TKey);
    const statusOptions = (Object.keys(statusTones) as Order["status"][]).map((value) => ({
      label: statusLabel(value),
      value,
    }));
    const paymentOptions = [...new Set(orders.map((o) => o.paymentMethod))]
      .sort()
      .map((value) => ({ label: formatPaymentMethod(value), value }));

    return [
      {
        id: "orderNumber",
        header: t("orders.columns.order"),
        accessorKey: "orderNumber",
        enableHiding: false,
        meta: {
          label: t("orders.columns.order"),
          filter: { type: "text" },
          cellClassName: "max-w-0 md:max-w-none",
        },
        cell: ({ row, table }) => {
          const order = row.original;
          const showCustomer = !table.getColumn("customer")?.getIsVisible();
          const showStatus = !table.getColumn("status")?.getIsVisible();
          return (
            <div className="min-w-0">
              <Link
                to={`/orders/${order.id}`}
                className="font-mono font-medium text-primary hover:underline"
              >
                {order.orderNumber}
              </Link>
              {showCustomer && (
                <p className="truncate text-xs text-muted-foreground">
                  {order.customer.name} · {formatDate(order.createdAt)}
                </p>
              )}
              {showStatus && (
                <div className="mt-1">
                  <StatusBadge tone={statusTones[order.status]}>
                    {statusLabel(order.status)}
                  </StatusBadge>
                </div>
              )}
            </div>
          );
        },
      },
      {
        id: "customer",
        header: t("orders.columns.customer"),
        accessorFn: (o) => `${o.customer.name} ${o.customer.email}`,
        sortingFn: (a, b) => a.original.customer.name.localeCompare(b.original.customer.name),
        meta: {
          label: t("orders.columns.customer"),
          filter: { type: "text", placeholder: t("orders.list.customerPlaceholder") },
          hideBelow: "md",
          exportValue: (o) => o.customer.name,
        },
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            <Avatar name={row.original.customer.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium leading-none text-foreground">
                {row.original.customer.name}
              </p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {row.original.customer.email}
              </p>
            </div>
          </div>
        ),
      },
      {
        id: "createdAt",
        header: t("orders.columns.date"),
        accessorKey: "createdAt",
        meta: { label: t("orders.columns.date"), filter: { type: "date" }, hideBelow: "lg" },
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs text-muted-foreground">
            {formatDate(row.original.createdAt)}
          </span>
        ),
      },
      {
        id: "items",
        header: t("orders.columns.items"),
        accessorKey: "items",
        meta: {
          label: t("orders.columns.items"),
          filter: { type: "number", step: 1 },
          hideBelow: "xl",
          align: "right",
        },
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs tabular-nums">
            {t("common.misc.items", { count: row.original.items })}
          </span>
        ),
      },
      {
        id: "total",
        header: t("orders.columns.total"),
        accessorKey: "total",
        meta: {
          label: t("orders.columns.total"),
          filter: { type: "number", format: formatCurrency },
          align: "right",
        },
        cell: ({ row }) => (
          <span className="whitespace-nowrap font-semibold tabular-nums text-foreground">
            {formatCurrency(row.original.total)}
          </span>
        ),
      },
      {
        id: "paymentMethod",
        header: t("orders.columns.payment"),
        accessorKey: "paymentMethod",
        meta: {
          label: t("orders.columns.payment"),
          filter: { type: "select", options: paymentOptions, toolbar: true },
          hideBelow: "xl",
        },
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs text-muted-foreground">
            {formatPaymentMethod(row.original.paymentMethod)}
          </span>
        ),
      },
      {
        id: "status",
        header: t("orders.columns.status"),
        accessorKey: "status",
        meta: {
          label: t("orders.columns.status"),
          filter: { type: "select", options: statusOptions, toolbar: true },
          hideBelow: "sm",
          exportValue: (o) => statusLabel(o.status),
        },
        cell: ({ row }) => (
          <StatusBadge tone={statusTones[row.original.status]}>
            {statusLabel(row.original.status)}
          </StatusBadge>
        ),
      },
      {
        id: "shippingAddress",
        header: t("orders.columns.shippingAddress"),
        accessorKey: "shippingAddress",
        meta: {
          label: t("orders.columns.shippingAddress"),
          filter: { type: "text" },
          defaultHidden: true,
        },
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">{row.original.shippingAddress}</span>
        ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("orders.columns.actions")}</span>,
        meta: {
          label: t("orders.columns.actions"),
          headerClassName: "w-12",
          cellClassName: "w-12 text-end",
        },
        enableSorting: false,
        enableHiding: false,
        enableGlobalFilter: false,
        cell: ({ row }) => (
          <RowActions
            actions={[
              {
                label: t("common.actions.viewDetails"),
                icon: <Eye className="size-3.5" />,
                onClick: () => navigate(`/orders/${row.original.id}`),
              },
            ]}
          />
        ),
      },
    ];
  }, [navigate, orders, t]);

  return (
    <div className="space-y-6">
      <PageHeader title={t("orders.list.title")} description={t("orders.list.description")} />

      <DataTable
        columns={columns}
        data={orders}
        getRowId={(o) => o.id}
        isLoading={isLoading}
        isFetching={isFetching}
        storageKey="orders"
        searchPlaceholder={t("orders.list.search")}
        resultLabel={(count) => t("orders.list.count", { count })}
        exportFilename="orders"
        enableRowSelection
        initialSorting={[{ id: "createdAt", desc: true }]}
        emptyState={{
          icon: <ShoppingCart />,
          title: t("orders.list.emptyTitle"),
          description: t("orders.list.emptyBody"),
        }}
      />
    </div>
  );
}
