import { FileText } from "lucide-react";
import { WidgetCard } from "@/components/dashboard/widget-card";
import { formatPercent } from "@/components/dashboard/format";
import { useT } from "@/i18n";
import { cn, formatCompact } from "@/lib/utils";
import type { WebAnalyticsData } from "@/lib/mock/web-analytics";
import { formatDuration } from "./format";

export function TopPagesCard({ data }: { data: WebAnalyticsData["topPages"] }) {
  const t = useT();
  const max = Math.max(...data.map((d) => d.views));

  return (
    <WidgetCard
      icon={<FileText />}
      title={t("analytics.pages.title")}
      subtitle={t("analytics.pages.subtitle")}
      className="h-full"
      contentClassName="p-0 sm:p-0"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-xs text-muted-foreground">
              <th className="px-4 py-2.5 text-start font-medium sm:px-5">{t("analytics.pages.page")}</th>
              <th className="px-3 py-2.5 text-end font-medium">{t("analytics.pages.views")}</th>
              <th className="px-3 py-2.5 text-end font-medium">{t("analytics.pages.unique")}</th>
              <th className="px-3 py-2.5 text-end font-medium">{t("analytics.pages.avgTime")}</th>
              <th className="px-4 py-2.5 text-end font-medium sm:px-5">{t("analytics.pages.bounce")}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((p) => (
              <tr key={p.path} className="border-b last:border-0 hover:bg-muted/30">
                <td className="px-4 py-2.5 sm:px-5">
                  <p className="font-medium">{t(`analytics.pages.names.${p.page}`)}</p>
                  <p dir="ltr" className="truncate text-start font-mono text-[11px] text-muted-foreground">
                    {p.path}
                  </p>
                  <div className="mt-1.5 h-1 w-full max-w-[220px] overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(p.views / max) * 100}%` }} />
                  </div>
                </td>
                <td className="numeric px-3 py-2.5 text-end font-semibold">{formatCompact(p.views)}</td>
                <td className="numeric px-3 py-2.5 text-end text-muted-foreground">{formatCompact(p.unique)}</td>
                <td className="numeric whitespace-nowrap px-3 py-2.5 text-end">{formatDuration(p.avgTime)}</td>
                <td className="px-4 py-2.5 text-end sm:px-5">
                  <span
                    className={cn(
                      "numeric inline-block rounded-full px-2 py-0.5 text-xs font-medium",
                      p.bounce < 30
                        ? "bg-success/10 text-success"
                        : p.bounce < 45
                          ? "bg-warning/10 text-warning"
                          : "bg-destructive/10 text-destructive",
                    )}
                  >
                    {formatPercent(p.bounce, 1)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </WidgetCard>
  );
}
