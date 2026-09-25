import { MapPin } from "lucide-react";
import { WidgetCard } from "@/components/dashboard/widget-card";
import { formatDelta, formatPercent } from "@/components/dashboard/format";
import { useT } from "@/i18n";
import { cn, formatCompact } from "@/lib/utils";
import type { WebAnalyticsData } from "@/lib/mock/web-analytics";
import { countryName, flagEmoji } from "./format";

export function CountriesCard({ data }: { data: WebAnalyticsData["visitorsByCountry"] }) {
  const t = useT();
  const total = data.reduce((s, d) => s + d.visitors, 0);
  const max = Math.max(...data.map((d) => d.visitors));

  return (
    <WidgetCard
      icon={<MapPin />}
      title={t("analytics.countries.title")}
      subtitle={t("analytics.countries.subtitle")}
      className="h-full"
    >
      <ul className="space-y-3">
        {data.map((c) => {
          const share = (c.visitors / total) * 100;
          return (
            <li key={c.code} className="flex items-center gap-3">
              <span className="text-xl leading-none" aria-hidden>
                {flagEmoji(c.code)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="truncate font-medium">{countryName(c.code)}</span>
                  <span className="numeric font-semibold">{formatCompact(c.visitors)}</span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <div
                    className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
                    title={t("analytics.countries.share", { percent: formatPercent(share, 1) })}
                  >
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(c.visitors / max) * 100}%` }} />
                  </div>
                  <span className="numeric w-10 text-end text-[11px] text-muted-foreground">{formatPercent(share)}</span>
                  <span
                    dir="ltr"
                    className={cn(
                      "numeric w-12 text-end text-[11px] font-medium",
                      c.delta >= 0 ? "text-success" : "text-destructive",
                    )}
                  >
                    {formatDelta(c.delta)}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </WidgetCard>
  );
}
