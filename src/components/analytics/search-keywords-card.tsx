import { ArrowDown, ArrowUp, Search } from "lucide-react";
import { WidgetCard } from "@/components/dashboard/widget-card";
import { formatPercent } from "@/components/dashboard/format";
import { useT } from "@/i18n";
import { cn, formatCompact, formatNumber } from "@/lib/utils";
import type { WebAnalyticsData } from "@/lib/mock/web-analytics";

export function SearchKeywordsCard({ data }: { data: WebAnalyticsData["keywords"] }) {
  const t = useT();
  const max = Math.max(...data.map((d) => d.clicks));

  return (
    <WidgetCard
      icon={<Search />}
      title={t("analytics.keywords.title")}
      subtitle={t("analytics.keywords.subtitle")}
      className="h-full"
      contentClassName="p-0 sm:p-0"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-xs text-muted-foreground">
              <th className="px-4 py-2.5 text-start font-medium sm:px-5">{t("analytics.keywords.keyword")}</th>
              <th className="px-3 py-2.5 text-end font-medium">{t("analytics.keywords.clicks")}</th>
              <th className="px-3 py-2.5 text-end font-medium">{t("analytics.keywords.impressions")}</th>
              <th className="px-3 py-2.5 text-end font-medium">{t("analytics.keywords.ctr")}</th>
              <th className="px-4 py-2.5 text-end font-medium sm:px-5">{t("analytics.keywords.position")}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((k) => {
              const improved = k.change > 0;
              return (
                <tr key={k.keyword} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="px-4 py-2.5 sm:px-5">
                    <p dir="ltr" className="text-start font-medium">
                      {k.keyword}
                    </p>
                    <div className="mt-1.5 h-1 w-full max-w-[200px] overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary/70" style={{ width: `${(k.clicks / max) * 100}%` }} />
                    </div>
                  </td>
                  <td className="numeric px-3 py-2.5 text-end font-semibold">{formatNumber(k.clicks)}</td>
                  <td className="numeric px-3 py-2.5 text-end text-muted-foreground">{formatCompact(k.impressions)}</td>
                  <td className="numeric px-3 py-2.5 text-end">{formatPercent((k.clicks / k.impressions) * 100, 1)}</td>
                  <td className="px-4 py-2.5 text-end sm:px-5">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="numeric font-semibold">{formatNumber(k.position, { minimumFractionDigits: 1 })}</span>
                      <span
                        className={cn(
                          "numeric inline-flex items-center text-[11px] font-medium",
                          improved ? "text-success" : "text-destructive",
                        )}
                      >
                        {improved ? <ArrowUp className="size-3" data-no-flip /> : <ArrowDown className="size-3" data-no-flip />}
                        {formatNumber(Math.abs(k.change), { minimumFractionDigits: 1 })}
                      </span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </WidgetCard>
  );
}
