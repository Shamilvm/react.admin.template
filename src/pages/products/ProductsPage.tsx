import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Plus,
  Package,
  Star,
  Eye,
  Pencil,
  Archive,
  ArchiveRestore,
  AlertCircle,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { RowActions } from "@/components/ui/row-actions";
import { useToast } from "@/components/ui/toast";
import { DataTable } from "@/components/data-table";
import { useProducts, useUpdateProduct } from "@/hooks/use-data";
import type { Product } from "@/lib/mock/products";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useT } from "@/i18n";
import {
  productCategoryLabel,
  productCategoryOptions,
  productStatusLabel,
  productStatusOptions,
} from "./product-labels";

const productStatusTone = (status: Product["status"]) =>
  status === "active" ? "success" : status === "draft" ? "warning" : "muted";

function StockLevel({ stock }: { stock: number }) {
  const t = useT();
  if (stock === 0) {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-destructive">
        <AlertCircle className="size-3.5" /> {t("products.stock.out")}
      </span>
    );
  }
  if (stock < 30) {
    return (
      <span className="whitespace-nowrap text-xs font-medium text-warning">
        {t("products.stock.low", { count: stock })}
      </span>
    );
  }
  return (
    <span className="whitespace-nowrap text-xs text-foreground">
      {t("products.stock.inStock", { count: stock })}
    </span>
  );
}

export default function ProductsPage() {
  const t = useT();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { mutateAsync: updateProduct } = useUpdateProduct();

  const { data, isLoading, isFetching } = useProducts({
    page: 1,
    pageSize: Number.MAX_SAFE_INTEGER,
  });
  const products = React.useMemo(() => data?.data ?? [], [data]);

  const toggleArchive = React.useCallback(
    async (product: Product) => {
      const archiving = product.status !== "archived";
      try {
        await updateProduct({
          id: product.id,
          data: { status: archiving ? "archived" : "draft" },
        });
        toast({
          title: archiving
            ? t("products.list.toast.archivedTitle")
            : t("products.list.toast.restoredTitle"),
          description: archiving
            ? t("products.list.toast.archivedDescription", { name: product.name })
            : t("products.list.toast.restoredDescription", { name: product.name }),
          tone: "success",
        });
      } catch {
        toast({
          title: t("common.toast.error"),
          description: t("products.list.toast.updateFailed"),
          tone: "error",
        });
      }
    },
    [updateProduct, toast, t],
  );

  const columns = React.useMemo<ColumnDef<Product>[]>(() => {
    const statusOptions = productStatusOptions();
    const categoryOptions = productCategoryOptions();
    return [
      {
        id: "name",
        header: t("products.list.columns.product"),
        accessorKey: "name",
        enableHiding: false,
        meta: {
          label: t("products.list.columns.product"),
          filter: { type: "text" },
          cellClassName: "max-w-0 sm:max-w-none",
        },
        cell: ({ row, table }) => {
          const product = row.original;
          const showStock = !table.getColumn("stock")?.getIsVisible();
          const showStatus = !table.getColumn("status")?.getIsVisible();
          return (
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Package className="size-4" />
              </div>
              <div className="min-w-0">
                <Link
                  to={`/products/${product.id}`}
                  className="block truncate text-sm font-medium text-foreground hover:underline"
                >
                  {product.name}
                </Link>
                <div className="mt-0.5 hidden flex-wrap items-center gap-1 sm:flex">
                  {product.tags.slice(0, 2).map((t) => (
                    <span
                      key={t}
                      className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                {(showStock || showStatus) && (
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                    {showStock && <StockLevel stock={product.stock} />}
                    {showStatus && (
                      <StatusBadge tone={productStatusTone(product.status)}>
                        {productStatusLabel(product.status)}
                      </StatusBadge>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        },
      },
      {
        id: "sku",
        header: t("products.list.columns.sku"),
        accessorKey: "sku",
        meta: { label: t("products.list.columns.sku"), filter: { type: "text" }, hideBelow: "lg" },
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">{row.original.sku}</span>
        ),
      },
      {
        id: "category",
        header: t("products.list.columns.category"),
        accessorKey: "category",
        meta: {
          label: t("products.list.columns.category"),
          filter: { type: "select", options: categoryOptions, toolbar: true },
          hideBelow: "md",
        },
        cell: ({ row }) => (
          <Badge variant="outline">{productCategoryLabel(row.original.category)}</Badge>
        ),
      },
      {
        id: "price",
        header: t("products.list.columns.price"),
        accessorKey: "price",
        meta: {
          label: t("products.list.columns.price"),
          filter: { type: "number", format: formatCurrency },
          align: "right",
        },
        cell: ({ row }) => (
          <span className="whitespace-nowrap font-semibold tabular-nums">
            {formatCurrency(row.original.price)}
          </span>
        ),
      },
      {
        id: "stock",
        header: t("products.list.columns.stock"),
        accessorKey: "stock",
        meta: {
          label: t("products.list.columns.stock"),
          filter: { type: "number", step: 1 },
          hideBelow: "sm",
        },
        cell: ({ row }) => <StockLevel stock={row.original.stock} />,
      },
      {
        id: "rating",
        header: t("products.list.columns.rating"),
        accessorKey: "rating",
        meta: {
          label: t("products.list.columns.rating"),
          filter: { type: "number", step: 0.1 },
          hideBelow: "xl",
        },
        cell: ({ row }) => (
          <div className="flex items-center gap-1 whitespace-nowrap text-xs">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            <span className="font-medium">{row.original.rating || "—"}</span>
            <span className="text-muted-foreground">({row.original.reviews})</span>
          </div>
        ),
      },
      {
        id: "status",
        header: t("products.list.columns.status"),
        accessorKey: "status",
        meta: {
          label: t("products.list.columns.status"),
          filter: { type: "select", options: statusOptions, toolbar: true },
          hideBelow: "md",
        },
        cell: ({ row }) => (
          <StatusBadge tone={productStatusTone(row.original.status)}>
            {productStatusLabel(row.original.status)}
          </StatusBadge>
        ),
      },
      {
        id: "createdAt",
        header: t("products.list.columns.created"),
        accessorKey: "createdAt",
        meta: {
          label: t("products.list.columns.created"),
          filter: { type: "date" },
          defaultHidden: true,
        },
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs text-muted-foreground">
            {formatDate(row.original.createdAt)}
          </span>
        ),
      },
      {
        id: "tags",
        header: t("products.list.columns.tags"),
        accessorFn: (p) => p.tags.join(", "),
        enableSorting: false,
        meta: {
          label: t("products.list.columns.tags"),
          filter: { type: "text" },
          defaultHidden: true,
        },
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.tags.map((t) => (
              <span
                key={t}
                className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
              >
                {t}
              </span>
            ))}
          </div>
        ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("products.list.columns.actions")}</span>,
        meta: {
          label: t("products.list.columns.actions"),
          headerClassName: "w-12",
          cellClassName: "w-12 text-end",
        },
        enableSorting: false,
        enableHiding: false,
        enableGlobalFilter: false,
        cell: ({ row }) => {
          const product = row.original;
          return (
            <RowActions
              actions={[
                {
                  label: t("products.list.actions.view"),
                  icon: <Eye className="size-3.5" />,
                  onClick: () => navigate(`/products/${product.id}`),
                },
                {
                  label: t("products.list.actions.edit"),
                  icon: <Pencil className="size-3.5" />,
                  onClick: () => navigate(`/products/${product.id}/edit`),
                },
                product.status === "archived"
                  ? {
                      label: t("products.list.actions.restore"),
                      icon: <ArchiveRestore className="size-3.5" />,
                      onClick: () => toggleArchive(product),
                    }
                  : {
                      label: t("products.list.actions.archive"),
                      icon: <Archive className="size-3.5" />,
                      tone: "destructive",
                      onClick: () => toggleArchive(product),
                    },
              ]}
            />
          );
        },
      },
    ];
  }, [navigate, toggleArchive, t]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("products.list.title")}
        description={t("products.list.description")}
        actions={
          <Link to="/products/new">
            <Button size="sm">
              <Plus className="size-4" />
              {t("products.addProduct")}
            </Button>
          </Link>
        }
      />

      <DataTable
        columns={columns}
        data={products}
        getRowId={(p) => p.id}
        isLoading={isLoading}
        isFetching={isFetching}
        storageKey="products"
        searchPlaceholder={t("products.list.searchPlaceholder")}
        resultLabel={(count) => t("products.list.count", { count })}
        exportFilename="products"
        enableRowSelection
        emptyState={{
          icon: <Package />,
          title: t("products.list.emptyTitle"),
          description: t("products.list.emptyDescription"),
          action: (
            <Link to="/products/new">
              <Button size="sm">
                <Plus className="size-4" />
                {t("products.addProduct")}
              </Button>
            </Link>
          ),
        }}
      />
    </div>
  );
}
