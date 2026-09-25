import * as React from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Printer,
  Package,
  Truck,
  CreditCard,
  MapPin,
  XCircle,
  Mail,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Stepper } from "@/components/ui/stepper";
import { Alert } from "@/components/ui/alert";
import { StatusBadge } from "@/components/ui/status-badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { PageSpinner } from "@/components/ui/spinner";
import { useOrder, useUpdateOrderStatus } from "@/hooks/use-data";
import { nextOrderStatus, type Order } from "@/lib/mock/orders";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { t as translate, useT, type TFunction, type TKey } from "@/i18n";
import { formatPaymentMethod } from "./utils";

const TAX_RATE = 0.1;

const getFulfillmentSteps = (t: TFunction) => [
  {
    id: "s1",
    label: t("orders.detail.steps.ordered"),
    description: t("orders.detail.steps.orderedDesc"),
  },
  {
    id: "s2",
    label: t("orders.detail.steps.processing"),
    description: t("orders.detail.steps.processingDesc"),
  },
  {
    id: "s3",
    label: t("orders.detail.steps.shipped"),
    description: t("orders.detail.steps.shippedDesc"),
  },
  {
    id: "s4",
    label: t("orders.detail.steps.delivered"),
    description: t("orders.detail.steps.deliveredDesc"),
  },
];

const statusLabel = (status: Order["status"]) => translate(`common.status.${status}` as TKey);

const stepForStatus: Record<Order["status"], number> = {
  pending: 0,
  processing: 1,
  shipped: 2,
  delivered: 4,
  cancelled: 0,
  refunded: 0,
};

const advanceLabelKey: Partial<Record<Order["status"], TKey>> = {
  pending: "orders.detail.advance.pending",
  processing: "orders.detail.advance.processing",
  shipped: "orders.detail.advance.shipped",
};

const statusTone: Record<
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

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const t = useT();
  const { toast } = useToast();
  const updateStatus = useUpdateOrderStatus();
  const [cancelOpen, setCancelOpen] = React.useState(false);

  const { data: order, isLoading } = useOrder(id || "");

  if (isLoading) {
    return <PageSpinner />;
  }

  if (!order) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" className="-ms-2" onClick={() => navigate("/orders")}>
          <ArrowLeft className="size-4" /> {t("orders.detail.back")}
        </Button>
        <div className="rounded-lg border p-8 text-center sm:p-12">
          <p className="text-base font-semibold">{t("orders.detail.notFoundTitle")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("orders.detail.notFoundBody")}</p>
        </div>
      </div>
    );
  }

  const next = nextOrderStatus(order.status);
  const isClosed = order.status === "cancelled" || order.status === "refunded";
  const canCancel = order.status === "pending" || order.status === "processing";
  const subtotal = order.total / (1 + TAX_RATE);
  const tax = order.total - subtotal;
  const advanceKey = advanceLabelKey[order.status];

  const changeStatus = async (status: Order["status"]) => {
    try {
      await updateStatus.mutateAsync({ id: order.id, status });
      toast({
        title: translate("orders.toast.statusUpdated"),
        description: translate("orders.toast.statusUpdatedBody", {
          number: order.orderNumber,
          status: statusLabel(status),
        }),
        tone: "success",
      });
    } catch {
      toast({
        title: translate("common.toast.error"),
        description: translate("orders.toast.statusError"),
        tone: "error",
      });
    }
  };

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        size="sm"
        className="no-print -ms-2"
        onClick={() => navigate("/orders")}
      >
        <ArrowLeft className="size-4" />
        {t("orders.detail.back")}
      </Button>

      <PageHeader
        title={t("orders.detail.title", { number: order.orderNumber })}
        description={t("orders.detail.placedOn", {
          date: formatDate(order.createdAt, { dateStyle: "medium", timeStyle: "short" }),
          customer: order.customer.name,
        })}
        actions={
          <div className="no-print flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="size-4" />
              {t("orders.detail.printInvoice")}
            </Button>
            {canCancel && (
              <Button
                variant="outline"
                size="sm"
                className="text-destructive"
                onClick={() => setCancelOpen(true)}
              >
                <XCircle className="size-4" />
                {t("orders.detail.cancelOrder")}
              </Button>
            )}
            {next && advanceKey && (
              <Button size="sm" onClick={() => changeStatus(next)} loading={updateStatus.isPending}>
                {!updateStatus.isPending && <Truck className="size-4" />}
                {t(advanceKey)}
              </Button>
            )}
          </div>
        }
      />

      <Card>
        <CardContent className="space-y-4 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">{t("orders.detail.fulfillment")}</p>
            <StatusBadge tone={statusTone[order.status]}>{statusLabel(order.status)}</StatusBadge>
          </div>
          {isClosed ? (
            <Alert variant={order.status === "cancelled" ? "destructive" : "default"}>
              {t(
                order.status === "cancelled"
                  ? "orders.detail.closed.cancelled"
                  : "orders.detail.closed.refunded",
                {
                  date: formatDate(order.updatedAt),
                },
              )}
            </Alert>
          ) : (
            <Stepper steps={getFulfillmentSteps(t)} activeStep={stepForStatus[order.status]} />
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                {t("orders.detail.itemsTitle", { count: formatNumber(order.items) })}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("orders.detail.itemsTable.item")}</TableHead>
                    <TableHead className="hidden sm:table-cell">
                      {t("orders.detail.itemsTable.quantity")}
                    </TableHead>
                    <TableHead className="hidden text-end sm:table-cell">
                      {t("orders.detail.itemsTable.price")}
                    </TableHead>
                    <TableHead className="text-end">
                      {t("orders.detail.itemsTable.total")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                          <Package className="size-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-foreground">Pro Headphones X1</p>
                          <p className="text-xs text-muted-foreground">
                            {t("orders.detail.sku", { sku: "PHX-001" })}
                          </p>
                          <p className="text-xs text-muted-foreground sm:hidden">
                            {formatNumber(order.items)} ×{" "}
                            {formatCurrency(order.total / order.items)}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {formatNumber(order.items)}
                    </TableCell>
                    <TableCell className="hidden text-end sm:table-cell">
                      {formatCurrency(order.total / order.items)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-end font-semibold">
                      {formatCurrency(order.total)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>

              <div className="mt-6 flex justify-end">
                <div className="w-full space-y-2 text-sm sm:max-w-xs">
                  <div className="flex justify-between text-muted-foreground">
                    <span>{t("orders.detail.subtotal")}</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>{t("orders.detail.shipping")}</span>
                    <span>{t("orders.detail.free")}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>
                      {t("orders.detail.tax", {
                        rate: formatNumber(TAX_RATE, { style: "percent" }),
                      })}
                    </span>
                    <span>{formatCurrency(tax)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2 text-base font-bold text-foreground">
                    <span>{t("orders.detail.grandTotal")}</span>
                    <span>{formatCurrency(order.total)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                {t("orders.detail.customerDetails")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="font-medium text-foreground">{order.customer.name}</p>
              <a
                href={`mailto:${order.customer.email}`}
                className="flex items-center gap-1.5 break-all text-xs text-muted-foreground hover:text-foreground"
              >
                <Mail className="size-3.5 shrink-0" />
                {order.customer.email}
              </a>
              <div className="border-t pt-3">
                <p className="mb-1 text-xs font-medium text-muted-foreground">
                  {t("orders.detail.paymentMethod")}
                </p>
                <div className="flex items-center gap-2">
                  <CreditCard className="size-4 text-muted-foreground" />
                  <span>{formatPaymentMethod(order.paymentMethod)}</span>
                </div>
              </div>
              <div className="border-t pt-3">
                <p className="mb-1 text-xs font-medium text-muted-foreground">
                  {t("orders.detail.shippingAddress")}
                </p>
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <span className="text-xs leading-relaxed text-muted-foreground">
                    {order.shippingAddress}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title={t("orders.detail.cancelTitle", { number: order.orderNumber })}
        description={t("orders.detail.cancelBody")}
        confirmLabel={t("orders.detail.cancelOrder")}
        cancelLabel={t("orders.detail.keepOrder")}
        tone="destructive"
        loading={updateStatus.isPending}
        onConfirm={async () => {
          await changeStatus("cancelled");
          setCancelOpen(false);
        }}
      />
    </div>
  );
}
