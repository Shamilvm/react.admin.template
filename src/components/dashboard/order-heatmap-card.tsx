import * as React from "react";
import { Flame } from "lucide-react";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { hourLabel, weekdayNames } from "./format";
import { WidgetCard } from "./widget-card";

const LEVELS = ["bg-muted", "bg-primary/20", "bg-primary/40", "bg-primary/65", "bg-primary"];

export function OrderHeatmapCard({ data }: { data: number[][] }) {
  const t = useT();
  const days = React.useMemo(() => weekdayNames("short"), []);
  const longDays = React.useMemo(() => weekdayNames("long"), []);
  const hours = React.useMemo(() => Array.from({ length: 24 }, (_, h) => hourLabel(h)), []);

  const { max, peak } = React.useMemo(() => {
    let best = { day: 0, hour: 0, value: -1 };
    data.forEach((row, day) =>
      row.forEach((value, hour) => {
        if (value > best.value) best = { day, hour, value };
      }),
    );
    return { max: best.value, peak: best };
  }, [data]);

  const level = (v: number) => (v === 0 ? 0 : Math.min(LEVELS.length - 1, Math.ceil((v / max) * (LEVELS.length - 1))));

  return (
    <WidgetCard
      icon={<Flame />}
      title={t("dashboard.heatmap.title")}
      subtitle={t("dashboard.heatmap.subtitle")}
      action={
        <span className="hidden rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary sm:inline">
          {t("dashboard.heatmap.peak", { day: longDays[peak.day], hour: hours[peak.hour] })}
        </span>
      }
      className="h-full"
    >
      <div className="scrollbar-slim overflow-x-auto pb-1">
        <div className="grid min-w-[36rem] grid-cols-[auto_repeat(24,minmax(0,1fr))] gap-[3px]">
          <span />
          {hours.map((h, i) => (
            <span key={i} className="whitespace-nowrap text-center text-[9px] leading-4 text-muted-foreground">
              {i % 3 === 0 ? h : ""}
            </span>
          ))}
          {data.map((row, day) => (
            <React.Fragment key={day}>
              <span className="pe-2 text-[11px] leading-[1.125rem] text-muted-foreground">{days[day]}</span>
              {row.map((value, hour) => (
                <span
                  key={hour}
                  title={t("dashboard.heatmap.cell", { day: longDays[day], hour: hours[hour], count: value })}
                  className={cn(
                    "aspect-square min-h-[14px] rounded-[3px] transition-transform hover:scale-125 hover:ring-2 hover:ring-primary/40",
                    LEVELS[level(value)],
                  )}
                />
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[11px] text-muted-foreground">
        {t("dashboard.heatmap.less")}
        {LEVELS.map((c) => (
          <span key={c} className={cn("size-3 rounded-[3px]", c)} />
        ))}
        {t("dashboard.heatmap.more")}
      </div>
    </WidgetCard>
  );
}
