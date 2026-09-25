import { Users2 } from "lucide-react";
import { WidgetCard } from "@/components/dashboard/widget-card";
import { formatPercent } from "@/components/dashboard/format";
import { useT } from "@/i18n";
import type { WebAnalyticsData } from "@/lib/mock/web-analytics";

const MALE = "var(--chart-1)";
const FEMALE = "var(--chart-5)";

export function DemographicsCard({ data }: { data: WebAnalyticsData["demographics"] }) {
  const t = useT();
  const max = Math.max(...data.ages.flatMap((a) => [a.male, a.female]));

  return (
    <WidgetCard
      icon={<Users2 />}
      title={t("analytics.demographics.title")}
      subtitle={t("analytics.demographics.subtitle")}
      className="h-full"
    >
      <div className="grid grid-cols-2 gap-2">
        {(["male", "female"] as const).map((g) => (
          <div key={g} className="rounded-lg border p-3">
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="size-2 rounded-full" style={{ background: g === "male" ? MALE : FEMALE }} />
              {t(`analytics.demographics.${g}`)}
            </span>
            <p className="numeric mt-1 text-xl font-bold">{formatPercent(data.gender[g], 1)}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex h-2 w-full overflow-hidden rounded-full">
        <div style={{ width: `${data.gender.male}%`, background: MALE }} />
        <div style={{ width: `${data.gender.female}%`, background: FEMALE }} />
      </div>

      <h4 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {t("analytics.demographics.age")}
      </h4>
      <ul className="space-y-2">
        {data.ages.map((a) => (
          <li key={a.range} className="grid grid-cols-[3rem_1fr] items-center gap-2">
            <span dir="ltr" className="numeric text-xs text-muted-foreground">
              {a.range}
            </span>
            <div className="space-y-0.5">
              {(["male", "female"] as const).map((g) => (
                <div key={g} className="flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted/60">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${(a[g] / max) * 100}%`, background: g === "male" ? MALE : FEMALE }}
                      title={`${t(`analytics.demographics.${g}`)}: ${formatPercent(a[g], 1)}`}
                    />
                  </div>
                  <span className="numeric w-9 text-end text-[10px] text-muted-foreground">{formatPercent(a[g], 1)}</span>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}
