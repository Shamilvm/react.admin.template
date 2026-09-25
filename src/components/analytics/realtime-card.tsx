import * as React from "react";
import { Monitor, Radio, Smartphone, Tablet } from "lucide-react";
import { WidgetCard } from "@/components/dashboard/widget-card";
import { formatPercent } from "@/components/dashboard/format";
import { useT } from "@/i18n";
import { formatNumber } from "@/lib/utils";
import type { WebAnalyticsData } from "@/lib/mock/web-analytics";

const DEVICE_ICONS = { desktop: Monitor, mobile: Smartphone, tablet: Tablet } as const;

/** Simulates a live feed with a small random walk every few seconds. */
function useLiveSeries(initialActive: number, initialSeries: number[]) {
  const [state, setState] = React.useState({ active: initialActive, series: initialSeries });
  React.useEffect(() => {
    const id = window.setInterval(() => {
      setState((prev) => {
        const drift = Math.round((Math.random() - 0.48) * 14);
        const next = Math.max(20, Math.round(18 + Math.random() * 22));
        return { active: Math.max(120, prev.active + drift), series: [...prev.series.slice(1), next] };
      });
    }, 3000);
    return () => window.clearInterval(id);
  }, []);
  return state;
}

export function RealtimeCard({ data }: { data: WebAnalyticsData["realtime"] }) {
  const t = useT();
  const { active, series } = useLiveSeries(data.active, data.perMinute);
  const max = Math.max(...series);
  const maxPage = Math.max(...data.pages.map((p) => p.active));

  return (
    <WidgetCard
      icon={<Radio />}
      title={t("analytics.realtime.title")}
      subtitle={t("analytics.realtime.subtitle")}
      className="h-full"
      action={
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
          <span className="relative inline-flex size-2.5 rounded-full bg-success" />
        </span>
      }
    >
      <p className="numeric text-4xl font-bold tracking-tight" aria-live="polite">
        {formatNumber(active)}
      </p>
      <p className="text-xs text-muted-foreground">{t("analytics.realtime.activeNow")}</p>

      <div className="mt-4 flex h-16 items-end gap-[3px]" dir="ltr" aria-hidden>
        {series.map((v, i) => (
          <span
            key={i}
            className="flex-1 rounded-t-sm bg-primary transition-[height] duration-500"
            style={{ height: `${(v / max) * 100}%`, opacity: 0.35 + (i / series.length) * 0.65 }}
          />
        ))}
      </div>
      <p className="mt-1.5 text-[11px] text-muted-foreground">{t("analytics.realtime.lastMinutes")}</p>

      <h4 className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {t("analytics.realtime.topPages")}
      </h4>
      <ul className="mt-2 space-y-2">
        {data.pages.map((p) => (
          <li key={p.path} className="relative overflow-hidden rounded-md px-2.5 py-1.5 text-sm">
            <span
              className="absolute inset-y-0 start-0 rounded-md bg-primary/10"
              style={{ width: `${(p.active / maxPage) * 100}%` }}
            />
            <span className="relative flex items-center gap-2">
              <span dir="ltr" className="min-w-0 flex-1 truncate text-start font-mono text-xs">
                {p.path}
              </span>
              <span className="numeric font-semibold">{formatNumber(p.active)}</span>
            </span>
          </li>
        ))}
      </ul>

      <h4 className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {t("analytics.realtime.devices")}
      </h4>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {(Object.keys(data.devices) as (keyof typeof data.devices)[]).map((key) => {
          const Icon = DEVICE_ICONS[key];
          return (
            <div key={key} className="rounded-lg border p-2 text-center">
              <Icon className="mx-auto size-4 text-muted-foreground" />
              <p className="numeric mt-1 text-sm font-bold">{formatPercent(data.devices[key])}</p>
              <p className="truncate text-[10px] text-muted-foreground">{t(`analytics.devices.${key}`)}</p>
            </div>
          );
        })}
      </div>
    </WidgetCard>
  );
}
