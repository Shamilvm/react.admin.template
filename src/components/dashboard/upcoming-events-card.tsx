import { Link } from "react-router-dom";
import { CalendarClock, Clock } from "lucide-react";
import { AvatarStack } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { getIntlLocale, useT } from "@/i18n";
import { cn, formatDate } from "@/lib/utils";
import type { AnalyticsData } from "@/lib/mock/analytics";
import { WidgetCard } from "./widget-card";

type Tone = AnalyticsData["upcomingEvents"][number]["tone"];

const TONE: Record<Tone, string> = {
  primary: "border-primary/30 bg-primary/10 text-primary",
  info: "border-info/30 bg-info/10 text-info",
  success: "border-success/30 bg-success/10 text-success",
  warning: "border-warning/30 bg-warning/10 text-warning",
  destructive: "border-destructive/30 bg-destructive/10 text-destructive",
};

function relativeDay(iso: string) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const target = new Date(iso);
  target.setHours(0, 0, 0, 0);
  const days = Math.round((target.getTime() - start.getTime()) / 86_400_000);
  if (days > 1) return formatDate(iso, { weekday: "long" });
  return new Intl.RelativeTimeFormat(getIntlLocale(), { numeric: "auto" }).format(days, "day");
}

export function UpcomingEventsCard({ data }: { data: AnalyticsData["upcomingEvents"] }) {
  const t = useT();

  return (
    <WidgetCard
      icon={<CalendarClock />}
      title={t("dashboard.upcoming.title")}
      subtitle={t("dashboard.upcoming.subtitle")}
      action={
        <Link to="/calendar">
          <Button variant="ghost" size="sm" className="h-8">
            {t("dashboard.upcoming.openCalendar")}
          </Button>
        </Link>
      }
      className="h-full"
    >
      <ul className="space-y-3">
        {data.map((e) => (
          <li key={e.id} className="flex items-center gap-3 rounded-lg border p-2.5 transition-colors hover:bg-muted/40">
            <div className={cn("flex w-12 shrink-0 flex-col items-center rounded-md border py-1.5", TONE[e.tone])}>
              <span className="text-[10px] font-semibold uppercase leading-none">
                {formatDate(e.start, { month: "short" })}
              </span>
              <span className="numeric mt-0.5 text-lg font-bold leading-none">{formatDate(e.start, { day: "numeric" })}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{t(`dashboard.upcoming.events.${e.event}`)}</p>
              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                <Clock className="size-3" />
                <span className="first-letter:uppercase">{relativeDay(e.start)}</span>
                <span>·</span>
                <span>{formatDate(e.start, { hour: "numeric", minute: "2-digit" })}</span>
              </p>
            </div>
            {e.attendees.length > 0 && (
              <AvatarStack
                className="hidden shrink-0 min-[400px]:flex"
                avatars={e.attendees.map((name) => ({ name }))}
                max={3}
                size="xs"
              />
            )}
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}
