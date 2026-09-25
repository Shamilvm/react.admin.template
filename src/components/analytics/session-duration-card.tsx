import { Timer } from "lucide-react";
import { WidgetCard } from "@/components/dashboard/widget-card";
import { formatPercent } from "@/components/dashboard/format";
import { useT } from "@/i18n";
import { formatCompact } from "@/lib/utils";
import type { WebAnalyticsData } from "@/lib/mock/web-analytics";

export function SessionDurationCard({ data }: { data: WebAnalyticsData["sessionDuration"] }) {
  const t = useT();
  const total = data.reduce((s, d) => s + d.sessions, 0);
  const max = Math.max(...data.map((d) => d.sessions));
  const engaged = data.filter((d) => ["b4", "b5", "b6"].includes(d.bucket)).reduce((s, d) => s + d.sessions, 0);

  return (
    <WidgetCard
      icon={<Timer />}
      title={t("analytics.duration.title")}
      subtitle={t("analytics.duration.subtitle")}
      className="h-full"
    >
      <p className="text-xs text-muted-foreground">{t("analytics.duration.sessions")}</p>
      <p className="numeric text-2xl font-bold tracking-tight">{formatCompact(total)}</p>

      <div className="mt-4 flex h-44 items-end gap-2">
        {data.map((d) => (
          <div key={d.bucket} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
            <span className="numeric text-[10px] font-semibold text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
              {formatCompact(d.sessions)}
            </span>
            <div
              className="w-full rounded-t-md bg-gradient-to-t from-primary/70 to-primary transition-opacity group-hover:opacity-80"
              style={{ height: `${(d.sessions / max) * 100}%` }}
              title={`${t(`analytics.duration.buckets.${d.bucket}`)}: ${formatCompact(d.sessions)}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        {data.map((d) => (
          <span key={d.bucket} className="min-w-0 flex-1 truncate text-center text-[10px] text-muted-foreground">
            {t(`analytics.duration.buckets.${d.bucket}`)}
          </span>
        ))}
      </div>

      <p className="mt-4 rounded-lg bg-success/10 px-3 py-2 text-xs font-medium text-success">
        {t("analytics.duration.engaged", { percent: formatPercent((engaged / total) * 100) })}
      </p>
    </WidgetCard>
  );
}
