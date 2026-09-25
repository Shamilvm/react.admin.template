import { Grid3x3 } from "lucide-react";
import { WidgetCard } from "@/components/dashboard/widget-card";
import { formatPercent } from "@/components/dashboard/format";
import { useT } from "@/i18n";
import { formatNumber } from "@/lib/utils";
import type { WebAnalyticsData } from "@/lib/mock/web-analytics";
import { shortDate } from "./format";

export function CohortRetentionCard({ data }: { data: WebAnalyticsData["cohorts"] }) {
  const t = useT();
  const weeks = Math.max(...data.map((c) => c.retention.length));
  const week4 = data.filter((c) => c.retention.length > 4).map((c) => c.retention[4]);
  const avgWeek4 = week4.reduce((a, b) => a + b, 0) / (week4.length || 1);

  return (
    <WidgetCard
      icon={<Grid3x3 />}
      title={t("analytics.cohort.title")}
      subtitle={t("analytics.cohort.subtitle")}
      className="h-full"
      action={
        <span className="hidden rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary sm:inline-block">
          {t("analytics.cohort.average", { percent: formatPercent(avgWeek4, 1) })}
        </span>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] border-separate border-spacing-1 text-xs">
          <thead>
            <tr className="text-muted-foreground">
              <th className="px-2 py-1 text-start font-medium">{t("analytics.cohort.cohort")}</th>
              <th className="px-2 py-1 text-end font-medium">{t("analytics.cohort.users")}</th>
              {Array.from({ length: weeks }, (_, w) => (
                <th key={w} className="px-1 py-1 text-center font-medium" title={t("analytics.cohort.weekTitle", { n: w })}>
                  {t("analytics.cohort.week", { n: w })}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((c) => (
              <tr key={c.start}>
                <td className="whitespace-nowrap px-2 py-1 font-medium">{shortDate(c.start)}</td>
                <td className="numeric px-2 py-1 text-end text-muted-foreground">{formatNumber(c.size)}</td>
                {Array.from({ length: weeks }, (_, w) => {
                  const v = c.retention[w];
                  if (v === undefined) return <td key={w} className="rounded bg-muted/30" />;
                  const strong = v >= 55;
                  return (
                    <td
                      key={w}
                      className="numeric rounded px-1 py-1.5 text-center font-medium"
                      style={{
                        background: `hsl(var(--primary) / ${Math.max(0.08, v / 100)})`,
                        color: strong ? "hsl(var(--primary-foreground))" : undefined,
                      }}
                      title={`${shortDate(c.start)} · ${t("analytics.cohort.weekTitle", { n: w })}: ${formatPercent(v, 1)}`}
                    >
                      {formatPercent(v)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted-foreground sm:hidden">
        {t("analytics.cohort.average", { percent: formatPercent(avgWeek4, 1) })}
      </p>
    </WidgetCard>
  );
}
