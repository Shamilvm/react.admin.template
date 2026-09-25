import {
  CreditCard,
  Download,
  Plus,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { useToast } from "@/components/ui/toast";
import { downloadCsv } from "@/lib/csv";
import { useT } from "@/i18n";
import { formatCompact, formatCurrency, formatDate, formatNumber } from "@/lib/utils";

type PlanId = "enterprise" | "growth";

interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: "paid";
  plan: PlanId;
}

const invoices: Invoice[] = [
  { id: "INV-2026-009", date: "2026-09-01", amount: 299, status: "paid", plan: "enterprise" },
  { id: "INV-2026-008", date: "2026-08-01", amount: 299, status: "paid", plan: "enterprise" },
  { id: "INV-2026-007", date: "2026-07-01", amount: 299, status: "paid", plan: "enterprise" },
  { id: "INV-2026-006", date: "2026-06-01", amount: 199, status: "paid", plan: "growth" },
];

const RENEWAL_DATE = "2026-10-01";
const CARD_EXPIRY = "2028-12-01";

const invoiceDate = (date: string) => formatDate(`${date}T00:00:00`);
const formatUnit = (value: number, unit: string) => formatNumber(value, { style: "unit", unit });

export default function BillingPage() {
  const { toast } = useToast();
  const t = useT();

  const planName = (plan: PlanId) => t(`settings.billing.plans.${plan}`);

  return (
    <div className="space-y-6">
      <PageHeader title={t("settings.billing.title")} description={t("settings.billing.description")} />

      {/* Plan Card */}
      <Card className="border-primary/30 bg-gradient-to-br from-card to-accent/20">
        <CardContent className="sm:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default" className="text-xs">
                  {t("settings.billing.plan.active")}
                </Badge>
                <h3 className="text-xl font-bold text-foreground">
                  {t("settings.billing.plan.tier", { plan: planName("enterprise") })}
                </h3>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {t("settings.billing.plan.renewal", {
                  date: formatDate(`${RENEWAL_DATE}T00:00:00`, { year: "numeric", month: "long", day: "numeric" }),
                  price: formatCurrency(299),
                })}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  toast({
                    title: t("settings.billing.toast.changeTierTitle"),
                    description: t("settings.billing.toast.changeTierBody"),
                    tone: "info",
                  })
                }
              >
                {t("settings.billing.plan.changeTier")}
              </Button>
              <Button
                size="sm"
                onClick={() =>
                  toast({
                    title: t("settings.billing.toast.upgradedTitle"),
                    description: t("settings.billing.toast.upgradedBody"),
                    tone: "success",
                  })
                }
              >
                <Zap className="size-4" />
                {t("settings.billing.plan.upgrade")}
              </Button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 border-t pt-6 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1.5">{t("settings.billing.usage.seats")}</p>
              <Progress value={18} max={25} size="sm" showValue />
              <p className="text-[11px] text-muted-foreground mt-1">
                {t("settings.billing.usage.seatsUsed", { used: formatNumber(18), total: formatNumber(25) })}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1.5">{t("settings.billing.usage.api")}</p>
              <Progress value={64} max={100} size="sm" showValue />
              <p className="text-[11px] text-muted-foreground mt-1">
                {t("settings.billing.usage.apiUsed", { used: formatCompact(642_000), total: formatCompact(1_000_000) })}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1.5">{t("settings.billing.usage.storage")}</p>
              <Progress value={42} max={100} size="sm" showValue />
              <p className="text-[11px] text-muted-foreground mt-1">
                {t("settings.billing.usage.storageUsed", {
                  used: formatUnit(420, "gigabyte"),
                  total: formatUnit(1, "terabyte"),
                })}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Method */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3 sm:pb-3">
          <CardTitle className="text-base font-semibold">{t("settings.billing.payment.title")}</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              toast({
                title: t("settings.billing.toast.addCardTitle"),
                description: t("settings.billing.toast.addCardBody"),
                tone: "info",
              })
            }
          >
            <Plus className="size-4" />
            {t("settings.billing.payment.add")}
          </Button>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 sm:p-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CreditCard className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">
                  {t("settings.billing.payment.cardEnding", { brand: "Visa", last4: "4242" })}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t("settings.billing.payment.expires", {
                    date: formatDate(`${CARD_EXPIRY}T00:00:00`, { month: "2-digit", year: "numeric" }),
                  })}
                </p>
              </div>
            </div>
            <Badge variant="outline" className="text-xs">
              {t("settings.billing.payment.default")}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Invoice History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">{t("settings.billing.invoices.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("settings.billing.invoices.number")}</TableHead>
                <TableHead className="hidden sm:table-cell">{t("settings.billing.invoices.date")}</TableHead>
                <TableHead className="hidden md:table-cell">{t("settings.billing.invoices.plan")}</TableHead>
                <TableHead>{t("settings.billing.invoices.amount")}</TableHead>
                <TableHead className="hidden sm:table-cell">{t("settings.billing.invoices.status")}</TableHead>
                <TableHead className="text-end">
                  <span className="sr-only">{t("settings.billing.invoices.receipt")}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell>
                    <p className="whitespace-nowrap font-mono text-xs font-medium">{inv.id}</p>
                    <p className="text-[11px] text-muted-foreground sm:hidden">{invoiceDate(inv.date)}</p>
                  </TableCell>
                  <TableCell className="hidden whitespace-nowrap text-xs text-muted-foreground sm:table-cell">
                    {invoiceDate(inv.date)}
                  </TableCell>
                  <TableCell className="hidden text-xs md:table-cell">{planName(inv.plan)}</TableCell>
                  <TableCell className="text-xs font-semibold">{formatCurrency(inv.amount)}</TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <StatusBadge tone="success" className="text-[11px]">
                      {t(`common.status.${inv.status}`)}
                    </StatusBadge>
                  </TableCell>
                  <TableCell className="text-end">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      aria-label={t("settings.billing.invoices.download", { id: inv.id })}
                      onClick={() => {
                        downloadCsv(inv.id, [inv], [
                          { header: t("settings.billing.invoices.invoice"), value: (i) => i.id },
                          { header: t("settings.billing.invoices.date"), value: (i) => invoiceDate(i.date) },
                          { header: t("settings.billing.invoices.plan"), value: (i) => planName(i.plan) },
                          { header: t("settings.billing.invoices.amount"), value: (i) => formatCurrency(i.amount) },
                          { header: t("settings.billing.invoices.status"), value: (i) => t(`common.status.${i.status}`) },
                        ]);
                        toast({
                          title: t("settings.billing.toast.invoiceDownloaded"),
                          description: `${inv.id}.csv`,
                          tone: "success",
                        });
                      }}
                    >
                      <Download className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
