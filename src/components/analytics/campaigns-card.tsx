import { Megaphone } from "lucide-react";
import { WidgetCard } from "@/components/dashboard/widget-card";
import { formatPercent } from "@/components/dashboard/format";
import { seriesColor } from "@/components/charts/chart-theme";
import { useT } from "@/i18n";
import { cn, formatCompact, formatCurrency, formatNumber } from "@/lib/utils";
import type { CampaignChannel, WebAnalyticsData } from "@/lib/mock/web-analytics";

const CHANNEL_INDEX: Record<CampaignChannel, number> = { search: 0, social: 4, email: 2, display: 3, video: 6 };

const roas = (revenue: number, spend: number) => formatNumber(revenue / spend, { maximumFractionDigits: 1 }) + "×";

export function CampaignsCard({ data }: { data: WebAnalyticsData["campaigns"] }) {
  const t = useT();
  const totals = data.reduce(
    (acc, c) => ({
      spend: acc.spend + c.spend,
      clicks: acc.clicks + c.clicks,
      impressions: acc.impressions + c.impressions,
      conversions: acc.conversions + c.conversions,
      revenue: acc.revenue + c.revenue,
    }),
    { spend: 0, clicks: 0, impressions: 0, conversions: 0, revenue: 0 },
  );

  const roasTone = (value: number) =>
    value >= 4 ? "bg-success/10 text-success" : value >= 2 ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive";

  return (
    <WidgetCard
      icon={<Megaphone />}
      title={t("analytics.campaigns.title")}
      subtitle={t("analytics.campaigns.subtitle")}
      className="h-full"
      contentClassName="p-0 sm:p-0"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-xs text-muted-foreground">
              <th className="px-4 py-2.5 text-start font-medium sm:px-5">{t("analytics.campaigns.campaign")}</th>
              <th className="px-3 py-2.5 text-end font-medium">{t("analytics.campaigns.spend")}</th>
              <th className="px-3 py-2.5 text-end font-medium">{t("analytics.campaigns.clicks")}</th>
              <th className="px-3 py-2.5 text-end font-medium">{t("analytics.campaigns.ctr")}</th>
              <th className="px-3 py-2.5 text-end font-medium">{t("analytics.campaigns.conversions")}</th>
              <th className="px-3 py-2.5 text-end font-medium">{t("analytics.campaigns.cpa")}</th>
              <th className="px-4 py-2.5 text-end font-medium sm:px-5">{t("analytics.campaigns.roas")}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((c) => (
              <tr key={c.id} className="border-b hover:bg-muted/30">
                <td className="px-4 py-2.5 sm:px-5">
                  <p className="font-medium">{c.name}</p>
                  <span className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span className="size-1.5 rounded-full" style={{ background: seriesColor(CHANNEL_INDEX[c.channel]) }} />
                    {t(`analytics.campaigns.channels.${c.channel}`)}
                  </span>
                </td>
                <td className="numeric px-3 py-2.5 text-end">{formatCurrency(c.spend)}</td>
                <td className="numeric px-3 py-2.5 text-end">{formatCompact(c.clicks)}</td>
                <td className="numeric px-3 py-2.5 text-end text-muted-foreground">
                  {formatPercent((c.clicks / c.impressions) * 100, 2)}
                </td>
                <td className="numeric px-3 py-2.5 text-end font-semibold">{formatNumber(c.conversions)}</td>
                <td className="numeric px-3 py-2.5 text-end text-muted-foreground">
                  {formatCurrency(c.spend / c.conversions, "USD", 2)}
                </td>
                <td className="px-4 py-2.5 text-end sm:px-5">
                  <span
                    dir="ltr"
                    className={cn("numeric inline-block rounded-full px-2 py-0.5 text-xs font-semibold", roasTone(c.revenue / c.spend))}
                  >
                    {roas(c.revenue, c.spend)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-muted/30 font-semibold">
              <td className="px-4 py-2.5 sm:px-5">{t("analytics.campaigns.total")}</td>
              <td className="numeric px-3 py-2.5 text-end">{formatCurrency(totals.spend)}</td>
              <td className="numeric px-3 py-2.5 text-end">{formatCompact(totals.clicks)}</td>
              <td className="numeric px-3 py-2.5 text-end">{formatPercent((totals.clicks / totals.impressions) * 100, 2)}</td>
              <td className="numeric px-3 py-2.5 text-end">{formatNumber(totals.conversions)}</td>
              <td className="numeric px-3 py-2.5 text-end">{formatCurrency(totals.spend / totals.conversions, "USD", 2)}</td>
              <td className="px-4 py-2.5 text-end sm:px-5">
                <span dir="ltr" className="numeric">
                  {roas(totals.revenue, totals.spend)}
                </span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </WidgetCard>
  );
}
