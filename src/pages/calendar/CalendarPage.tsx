import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Calendar as CalendarIcon,
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  Plus,
  Rows3,
  Trash2,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/ui/form-field";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { SegmentedControl } from "@/components/fields";
import { usePersistentState } from "@/hooks/use-persistent-state";
import { useT, type TFunction } from "@/i18n";
import { cn, formatDate } from "@/lib/utils";
import {
  CATEGORIES, DURATIONS, addDays, categoryColors, categoryDots, formatTime, fromKey, fromMinutes, seedEvents,
  startOfWeek, toKey, toMinutes, type CalendarEvent, type CalendarView, type EventCategory,
} from "./calendar-utils";
import { AgendaView, TimeGrid } from "./calendar-views";

/** Sunday-first weekday names; 2023-01-01 was a Sunday. */
function weekdayNames() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(2023, 0, 1 + i);
    return { short: formatDate(d, { weekday: "short" }), narrow: formatDate(d, { weekday: "narrow" }) };
  });
}

/** 6-week grid starting on the Sunday on/before the 1st of the month. */
function buildMonthGrid(anchor: Date): Date[] {
  const start = startOfWeek(new Date(anchor.getFullYear(), anchor.getMonth(), 1));
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

const createEventSchema = (t: TFunction) =>
  z.object({
    title: z.string().trim().min(2, t("workspace.calendar.validation.titleMin")),
    date: z.string().min(1, t("workspace.calendar.validation.dateRequired")),
    time: z.string().min(1, t("workspace.calendar.validation.timeRequired")),
    duration: z.coerce.number().int().positive(),
    category: z.enum(["release", "meeting", "review", "holiday"]),
    participants: z.coerce
      .number()
      .int()
      .min(1, t("workspace.calendar.validation.participantsMin"))
      .max(1000, t("workspace.calendar.validation.participantsMax", { max: 1000 })),
  });

type EventFormValues = z.infer<ReturnType<typeof createEventSchema>>;

const VIEW_ICONS: Record<CalendarView, React.ReactNode> = {
  month: <CalendarDays />,
  week: <CalendarRange />,
  day: <Rows3 />,
  agenda: <List />,
};

export default function CalendarPage() {
  const { toast } = useToast();
  const t = useT();
  const eventSchema = React.useMemo(() => createEventSchema(t), [t]);
  const weekdays = React.useMemo(weekdayNames, []);
  const todayKey = toKey(new Date());
  const [view, setView] = usePersistentState<CalendarView>("calendar-view", "month");
  const [selectedKey, setSelectedKey] = React.useState(todayKey);
  const [events, setEvents] = React.useState<CalendarEvent[]>(seedEvents);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [viewing, setViewing] = React.useState<CalendarEvent | null>(null);

  const selected = fromKey(selectedKey);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EventFormValues>({ resolver: zodResolver(eventSchema) });

  const grid = React.useMemo(() => buildMonthGrid(fromKey(selectedKey)), [selectedKey]);
  const weekDays = React.useMemo(() => {
    const start = startOfWeek(fromKey(selectedKey));
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [selectedKey]);

  const eventsByDay = React.useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const e of [...events].sort((a, b) => a.time.localeCompare(b.time))) {
      map.set(e.date, [...(map.get(e.date) ?? []), e]);
    }
    return map;
  }, [events]);

  const upcoming = React.useMemo(
    () =>
      events
        .filter((e) => e.date >= todayKey)
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
        .slice(0, 6),
    [events, todayKey],
  );

  const selectedEvents = eventsByDay.get(selectedKey) ?? [];

  const title = (() => {
    const short = (d: Date) => formatDate(d, { month: "short", day: "numeric" });
    switch (view) {
      case "month":
        return formatDate(selected, { month: "long", year: "numeric" });
      case "week":
        return t("workspace.calendar.range", {
          start: short(weekDays[0]),
          end: formatDate(weekDays[6], { month: "short", day: "numeric", year: "numeric" }),
        });
      case "day":
        return formatDate(selected, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
      case "agenda":
        return t("workspace.calendar.range", {
          start: short(selected),
          end: formatDate(addDays(selected, 29), { month: "short", day: "numeric", year: "numeric" }),
        });
    }
  })();

  const shift = (dir: 1 | -1) => {
    const d = selected;
    const next =
      view === "month"
        ? new Date(d.getFullYear(), d.getMonth() + dir, 1)
        : addDays(d, dir * (view === "week" ? 7 : view === "day" ? 1 : 30));
    setSelectedKey(toKey(next));
  };

  const openNewEvent = (date = selectedKey, time = "10:00") => {
    reset({ title: "", date, time, duration: 60, category: "meeting", participants: 1 });
    setModalOpen(true);
  };

  const onCreate = (values: EventFormValues) => {
    setEvents((prev) => [...prev, { id: `e_${Date.now()}`, ...values }]);
    setSelectedKey(values.date);
    setModalOpen(false);
    toast({
      title: t("workspace.calendar.toast.created"),
      description: t("workspace.calendar.toast.createdDescription", {
        title: values.title,
        date: formatDate(fromKey(values.date), { month: "short", day: "numeric" }),
      }),
      tone: "success",
    });
  };

  const deleteEvent = (event: CalendarEvent) => {
    setEvents((prev) => prev.filter((e) => e.id !== event.id));
    setViewing(null);
    toast({ title: t("workspace.calendar.toast.removed"), description: event.title });
  };

  const categoryOptions = React.useMemo(
    () => CATEGORIES.map((c) => ({ label: t(`workspace.calendar.categories.${c}`), value: c })),
    [t],
  );
  const durationOptions = React.useMemo(
    () => DURATIONS.map((d) => ({ label: t(`workspace.calendar.durations.${d.key}`), value: String(d.minutes) })),
    [t],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("workspace.calendar.title")}
        description={t("workspace.calendar.description")}
        actions={
          <Button size="sm" onClick={() => openNewEvent()}>
            <Plus className="size-4" />
            {t("workspace.calendar.newEvent")}
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <Card>
            <CardHeader className="flex flex-col gap-3 space-y-0 pb-4 sm:pb-4 md:flex-row md:items-center md:justify-between">
              <div className="flex min-w-0 items-center gap-2">
                <CalendarIcon className="size-5 shrink-0 text-primary" />
                <CardTitle className="truncate text-base font-semibold">{title}</CardTitle>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <SegmentedControl
                  aria-label={t("workspace.calendar.title")}
                  value={view}
                  onChange={(v) => setView(v as CalendarView)}
                  options={(["month", "week", "day", "agenda"] as const).map((v) => ({
                    value: v,
                    label: t(`workspace.calendar.views.${v}`),
                    icon: VIEW_ICONS[v],
                  }))}
                  className="w-full md:w-auto"
                />
                <div className="flex items-center gap-1">
                  <Button variant="outline" size="sm" onClick={() => setSelectedKey(todayKey)}>
                    {t("common.time.today")}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-8"
                    onClick={() => shift(-1)}
                    aria-label={t("workspace.calendar.previous")}
                  >
                    <ChevronLeft className="size-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-8"
                    onClick={() => shift(1)}
                    aria-label={t("workspace.calendar.next")}
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-2 sm:px-5">
              {view === "month" && (
                <>
                  <div className="grid grid-cols-7 gap-0.5 border-b pb-2 text-center text-[11px] font-semibold text-muted-foreground sm:gap-1 sm:text-xs">
                    {weekdays.map((d) => (
                      <span key={d.short}>
                        <span className="sm:hidden">{d.narrow}</span>
                        <span className="hidden sm:inline">{d.short}</span>
                      </span>
                    ))}
                  </div>

                  <div
                    className="grid grid-cols-7 gap-0.5 pt-2 sm:gap-1"
                    role="grid"
                    aria-label={title}
                  >
                    {grid.map((day) => {
                      const key = toKey(day);
                      const dayEvents = eventsByDay.get(key) ?? [];
                      const inMonth = day.getMonth() === selected.getMonth();
                      const isSelected = key === selectedKey;
                      const isToday = key === todayKey;

                      return (
                        <button
                          key={key}
                          type="button"
                          role="gridcell"
                          aria-selected={isSelected}
                          aria-label={`${formatDate(day, { dateStyle: "full" })}${
                            dayEvents.length
                              ? `, ${t("workspace.calendar.eventCount", { count: dayEvents.length })}`
                              : ""
                          }`}
                          onClick={() => setSelectedKey(key)}
                          onDoubleClick={() => setView("day")}
                          className={cn(
                            "flex h-12 flex-col rounded-md border p-1 text-start text-xs transition-colors sm:h-20 sm:p-1.5 lg:h-24",
                            isSelected
                              ? "border-primary bg-primary/5 ring-1 ring-primary"
                              : "border-border/60 hover:bg-muted/40",
                            !inMonth && "opacity-40",
                          )}
                        >
                          <span
                            className={cn(
                              "flex size-5 items-center justify-center self-center rounded-full font-semibold sm:self-start",
                              isToday && "bg-primary text-primary-foreground",
                              !isToday && isSelected && "text-primary",
                            )}
                          >
                            {day.getDate()}
                          </span>

                          {dayEvents.length > 0 && (
                            <>
                              <span className="mt-auto flex justify-center gap-0.5 sm:hidden">
                                {dayEvents.slice(0, 3).map((e) => (
                                  <span
                                    key={e.id}
                                    className={cn("size-1.5 rounded-full", categoryDots[e.category])}
                                  />
                                ))}
                              </span>
                              <span className="mt-1 hidden min-w-0 space-y-0.5 overflow-hidden sm:block">
                                {dayEvents.slice(0, 2).map((e) => (
                                  <span
                                    key={e.id}
                                    className={cn(
                                      "block truncate rounded border px-1 py-0.5 text-[10px] font-medium",
                                      categoryColors[e.category],
                                    )}
                                  >
                                    {e.title}
                                  </span>
                                ))}
                                {dayEvents.length > 2 && (
                                  <span className="block px-1 text-[10px] text-muted-foreground">
                                    {t("workspace.calendar.moreEvents", { count: dayEvents.length - 2 })}
                                  </span>
                                )}
                              </span>
                            </>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {(view === "week" || view === "day") && (
                <TimeGrid
                  key={view}
                  days={view === "week" ? weekDays : [selected]}
                  eventsByDay={eventsByDay}
                  selectedKey={selectedKey}
                  onSlotClick={(date, time) => {
                    setSelectedKey(date);
                    openNewEvent(date, time);
                  }}
                  onDayClick={(key) => {
                    setSelectedKey(key);
                    setView("day");
                  }}
                  onEventClick={setViewing}
                />
              )}

              {view === "agenda" && (
                <AgendaView start={selected} eventsByDay={eventsByDay} onEventClick={setViewing} />
              )}

              {view !== "agenda" && (
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 px-1 text-[11px] text-muted-foreground">
                  {(Object.keys(categoryDots) as EventCategory[]).map((c) => (
                    <span key={c} className="flex items-center gap-1.5">
                      <span className={cn("size-2 rounded-full", categoryDots[c])} />
                      {t(`workspace.calendar.categories.${c}`)}
                    </span>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-1">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base font-semibold">
                {formatDate(selected, { weekday: "long", month: "short", day: "numeric" })}
              </CardTitle>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={() => openNewEvent()}
                aria-label={t("workspace.calendar.addEventOnDay")}
              >
                <Plus className="size-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {selectedEvents.length === 0 ? (
                <EmptyState
                  title={t("workspace.calendar.empty.dayTitle")}
                  description={t("workspace.calendar.empty.dayDescription")}
                  className="py-6"
                />
              ) : (
                selectedEvents.map((evt) => <EventRow key={evt.id} event={evt} onDelete={() => deleteEvent(evt)} />)
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{t("workspace.calendar.upcoming")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcoming.length === 0 ? (
                <EmptyState
                  title={t("workspace.calendar.empty.upcomingTitle")}
                  description={t("workspace.calendar.empty.upcomingDescription")}
                  className="py-6"
                />
              ) : (
                upcoming.map((evt) => (
                  <EventRow key={evt.id} event={evt} showDate onSelect={() => setSelectedKey(evt.date)} />
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t("workspace.calendar.modal.title")}
        description={t("workspace.calendar.modal.description")}
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              {t("common.actions.cancel")}
            </Button>
            <Button type="submit" form="new-event-form">
              {t("workspace.calendar.modal.submit")}
            </Button>
          </div>
        }
      >
        <form id="new-event-form" onSubmit={handleSubmit(onCreate)} className="space-y-4" noValidate>
          <FormField
            label={t("workspace.calendar.form.title")}
            htmlFor="event-title"
            required
            error={errors.title?.message}
          >
            <Input
              id="event-title"
              placeholder={t("workspace.calendar.form.titlePlaceholder")}
              invalid={!!errors.title}
              {...register("title")}
            />
          </FormField>
          <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2">
            <FormField
              label={t("workspace.calendar.form.date")}
              htmlFor="event-date"
              required
              error={errors.date?.message}
            >
              <Input id="event-date" type="date" invalid={!!errors.date} {...register("date")} />
            </FormField>
            <FormField
              label={t("workspace.calendar.form.time")}
              htmlFor="event-time"
              required
              error={errors.time?.message}
            >
              <Input id="event-time" type="time" step={900} invalid={!!errors.time} {...register("time")} />
            </FormField>
            <FormField label={t("workspace.calendar.form.duration")} htmlFor="event-duration">
              <Select id="event-duration" options={durationOptions} {...register("duration")} />
            </FormField>
            <FormField label={t("workspace.calendar.form.category")} htmlFor="event-category" required>
              <Select id="event-category" options={categoryOptions} {...register("category")} />
            </FormField>
            <FormField
              label={t("workspace.calendar.form.participants")}
              htmlFor="event-participants"
              error={errors.participants?.message}
            >
              <Input
                id="event-participants"
                type="number"
                inputMode="numeric"
                min={1}
                invalid={!!errors.participants}
                {...register("participants")}
              />
            </FormField>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!viewing}
        onClose={() => setViewing(null)}
        size="sm"
        title={viewing?.title}
        footer={
          viewing && (
            <div className="flex justify-between gap-2">
              <Button variant="outline" className="text-destructive" onClick={() => deleteEvent(viewing)}>
                <Trash2 /> {t("common.actions.delete")}
              </Button>
              <Button onClick={() => setViewing(null)}>{t("common.actions.close")}</Button>
            </div>
          )
        }
      >
        {viewing && (
          <div className="space-y-3 text-sm">
            <Badge variant="outline" className={cn("text-xs", categoryColors[viewing.category])}>
              {t(`workspace.calendar.categories.${viewing.category}`)}
            </Badge>
            <p className="flex items-center gap-2">
              <CalendarDays className="size-4 text-muted-foreground" />
              {formatDate(fromKey(viewing.date), { dateStyle: "full" })}
            </p>
            <p className="flex items-center gap-2">
              <Clock className="size-4 text-muted-foreground" />
              {t("workspace.calendar.range", {
                start: formatTime(viewing.time),
                end: formatTime(fromMinutes(toMinutes(viewing.time) + viewing.duration)),
              })}
            </p>
            <p className="flex items-center gap-2">
              <Users className="size-4 text-muted-foreground" />
              {t("workspace.calendar.guests", { count: viewing.participants })}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}

function EventRow({
  event,
  showDate,
  onSelect,
  onDelete,
}: {
  event: CalendarEvent;
  showDate?: boolean;
  onSelect?: () => void;
  onDelete?: () => void;
}) {
  const t = useT();
  const date = fromKey(event.date);
  return (
    <div
      className={cn(
        "group space-y-2 rounded-lg border p-3 transition-colors hover:bg-muted/40",
        onSelect && "cursor-pointer",
      )}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 break-words text-sm font-semibold text-foreground">{event.title}</p>
        <div className="flex shrink-0 items-center gap-1">
          <Badge variant="outline" className={cn("text-[10px]", categoryColors[event.category])}>
            {t(`workspace.calendar.categories.${event.category}`)}
          </Badge>
          {onDelete && (
            <Button
              variant="ghost"
              size="icon-sm"
              className="size-6 text-muted-foreground hover:text-destructive"
              onClick={onDelete}
              aria-label={t("workspace.calendar.deleteEvent", { title: event.title })}
            >
              <Trash2 className="size-3.5" />
            </Button>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Clock className="size-3.5" />
          {showDate
            ? t("workspace.calendar.dateTime", {
                date: formatDate(date, { month: "short", day: "numeric" }),
                time: formatTime(event.time),
              })
            : t("workspace.calendar.range", {
                start: formatTime(event.time),
                end: formatTime(fromMinutes(toMinutes(event.time) + event.duration)),
              })}
        </span>
        <span className="flex items-center gap-1">
          <Users className="size-3.5" />
          {t("workspace.calendar.guests", { count: event.participants })}
        </span>
      </div>
    </div>
  );
}
