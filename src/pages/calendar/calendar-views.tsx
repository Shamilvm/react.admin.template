import * as React from "react";
import { CalendarX2, Clock, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { useT } from "@/i18n";
import { cn, formatDate, formatNumber } from "@/lib/utils";
import {
  addDays, categoryBorder, categoryColors, formatTime, fromKey, fromMinutes, layoutDay, toKey, toMinutes,
  type CalendarEvent,
} from "./calendar-utils";

const START_HOUR = 7;
const END_HOUR = 21;
const HOUR_PX = 56;

function useNowMinutes() {
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return { key: toKey(now), minutes: now.getHours() * 60 + now.getMinutes() };
}

/** Week and day views: hours down the side, one column per day, events placed by time and length. */
export function TimeGrid({
  days,
  eventsByDay,
  selectedKey,
  onSlotClick,
  onDayClick,
  onEventClick,
}: {
  days: Date[];
  eventsByDay: Map<string, CalendarEvent[]>;
  selectedKey: string;
  onSlotClick: (dateKey: string, time: string) => void;
  onDayClick: (dateKey: string) => void;
  onEventClick: (event: CalendarEvent) => void;
}) {
  const t = useT();
  const now = useNowMinutes();
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const hours = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);
  const single = days.length === 1;
  const cols = `3.5rem repeat(${days.length}, minmax(0, 1fr))`;

  // Open scrolled to 8 AM.
  React.useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = HOUR_PX - 12;
  }, []);

  return (
    <div className="scrollbar-slim overflow-x-auto">
      <div className={cn(!single && "min-w-[42rem]")}>
        <div className="grid border-b" style={{ gridTemplateColumns: cols }}>
          <div />
          {days.map((d) => {
            const key = toKey(d);
            const isToday = key === now.key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onDayClick(key)}
                className={cn(
                  "flex flex-col items-center gap-0.5 py-2 text-xs hover:bg-muted/40",
                  key === selectedKey && !single && "bg-primary/5",
                )}
              >
                <span className="text-muted-foreground">{formatDate(d, { weekday: single ? "long" : "short" })}</span>
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full text-sm font-semibold",
                    isToday && "bg-primary text-primary-foreground",
                  )}
                >
                  {formatNumber(d.getDate())}
                </span>
              </button>
            );
          })}
        </div>

        <div ref={scrollRef} className="scrollbar-slim max-h-[36rem] overflow-y-auto">
          <div className="relative grid" style={{ gridTemplateColumns: cols }}>
            <div>
              {hours.map((h) => (
                <div key={h} className="relative pe-2 text-end" style={{ height: HOUR_PX }}>
                  <span className="-translate-y-1/2 absolute end-2 top-0 bg-card px-0.5 text-[10px] text-muted-foreground">
                    {h > START_HOUR && formatDate(new Date(2000, 0, 1, h), { hour: "numeric" })}
                  </span>
                </div>
              ))}
            </div>

            {days.map((d) => {
              const key = toKey(d);
              const positioned = layoutDay(eventsByDay.get(key) ?? []);
              return (
                <div key={key} className="relative border-s">
                  {hours.map((h) => (
                    <div key={h} className="border-b border-border/60" style={{ height: HOUR_PX }}>
                      {[0, 30].map((m) => (
                        <button
                          key={m}
                          type="button"
                          aria-label={`${formatDate(d, { dateStyle: "medium" })} ${formatTime(fromMinutes(h * 60 + m))}`}
                          onClick={() => onSlotClick(key, fromMinutes(h * 60 + m))}
                          className={cn(
                            "block h-1/2 w-full hover:bg-primary/5 focus-visible:bg-primary/10 focus-visible:outline-none",
                            m === 30 && "border-t border-dashed border-border/40",
                          )}
                        />
                      ))}
                    </div>
                  ))}

                  {positioned.map(({ event, lane, lanes }) => {
                    const start = toMinutes(event.time);
                    const top = ((start - START_HOUR * 60) / 60) * HOUR_PX;
                    const height = Math.max((event.duration / 60) * HOUR_PX - 2, 22);
                    if (top + height < 0 || top > hours.length * HOUR_PX) return null;
                    const compact = height < 44;
                    return (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() => onEventClick(event)}
                        className={cn(
                          "absolute z-[1] overflow-hidden rounded-md border border-s-[3px] px-1.5 py-1 text-start text-[11px] leading-tight shadow-sm transition-shadow hover:z-[2] hover:shadow-card",
                          categoryColors[event.category],
                          categoryBorder[event.category],
                        )}
                        style={{
                          top: top + 1,
                          height,
                          insetInlineStart: `calc(${(lane / lanes) * 100}% + 2px)`,
                          width: `calc(${100 / lanes}% - 4px)`,
                        }}
                      >
                        <span dir="auto" className="block truncate font-semibold">{event.title}</span>
                        {!compact && (
                          <span className="mt-0.5 block truncate opacity-80">
                            {t("workspace.calendar.range", {
                              start: formatTime(event.time),
                              end: formatTime(fromMinutes(start + event.duration)),
                            })}
                          </span>
                        )}
                        {single && height > 64 && (
                          <span className="mt-1 flex items-center gap-1 opacity-80">
                            <Users className="size-3" /> {t("workspace.calendar.guests", { count: event.participants })}
                          </span>
                        )}
                      </button>
                    );
                  })}

                  {key === now.key && now.minutes >= START_HOUR * 60 && now.minutes <= END_HOUR * 60 && (
                    <div
                      className="pointer-events-none absolute inset-x-0 z-[3] flex items-center"
                      style={{ top: ((now.minutes - START_HOUR * 60) / 60) * HOUR_PX }}
                      aria-label={t("workspace.calendar.now")}
                    >
                      <span className="-ms-1 size-2 rounded-full bg-destructive" />
                      <span className="h-px flex-1 bg-destructive" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <p className="px-2 pt-3 text-[11px] text-muted-foreground">{t("workspace.calendar.slotHint")}</p>
    </div>
  );
}

/** Chronological list of the next 30 days, grouped by date. */
export function AgendaView({
  start,
  eventsByDay,
  onEventClick,
}: {
  start: Date;
  eventsByDay: Map<string, CalendarEvent[]>;
  onEventClick: (event: CalendarEvent) => void;
}) {
  const t = useT();
  const todayKey = toKey(new Date());
  const tomorrowKey = toKey(addDays(new Date(), 1));
  const days = Array.from({ length: 30 }, (_, i) => toKey(addDays(start, i))).filter((k) => eventsByDay.has(k));

  if (days.length === 0) {
    return <EmptyState icon={<CalendarX2 />} title={t("workspace.calendar.empty.upcomingTitle")} description={t("workspace.calendar.agenda.empty")} />;
  }

  return (
    <ol className="divide-y">
      {days.map((key) => {
        const d = fromKey(key);
        const isToday = key === todayKey;
        return (
          <li key={key} className="flex gap-4 py-4 first:pt-0 last:pb-0">
            <div className="w-14 shrink-0 text-center">
              <p className={cn("text-[11px] uppercase", isToday ? "font-semibold text-primary" : "text-muted-foreground")}>
                {formatDate(d, { weekday: "short" })}
              </p>
              <p
                className={cn(
                  "mx-auto mt-0.5 flex size-10 items-center justify-center rounded-full text-lg font-bold",
                  isToday && "bg-primary text-primary-foreground",
                )}
              >
                {formatNumber(d.getDate())}
              </p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">{formatDate(d, { month: "short" })}</p>
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              {(isToday || key === tomorrowKey) && (
                <p className="text-xs font-semibold text-muted-foreground">
                  {isToday ? t("common.time.today") : t("workspace.calendar.agenda.tomorrow")}
                </p>
              )}
              {eventsByDay.get(key)!.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => onEventClick(e)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg border border-s-[3px] bg-card p-3 text-start transition-colors hover:bg-muted/40",
                    categoryBorder[e.category],
                  )}
                >
                  <div className="w-20 shrink-0 text-xs">
                    <p className="font-semibold">{formatTime(e.time)}</p>
                    <p className="text-muted-foreground">{formatTime(fromMinutes(toMinutes(e.time) + e.duration))}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p dir="auto" className="truncate text-sm font-medium">{e.title}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3" /> {t(`workspace.calendar.durations.${durationKey(e.duration)}`)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="size-3" /> {t("workspace.calendar.guests", { count: e.participants })}
                      </span>
                    </p>
                  </div>
                  <Badge variant="outline" className={cn("hidden text-[10px] sm:inline-flex", categoryColors[e.category])}>
                    {t(`workspace.calendar.categories.${e.category}`)}
                  </Badge>
                </button>
              ))}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function durationKey(minutes: number) {
  return minutes <= 30 ? "m30" : minutes <= 60 ? "h1" : minutes <= 90 ? "h90" : minutes <= 120 ? "h2" : "h3";
}
