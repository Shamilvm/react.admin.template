import { formatDate } from "@/lib/utils";

export type EventCategory = "release" | "meeting" | "review" | "holiday";
export type CalendarView = "month" | "week" | "day" | "agenda";

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD (local)
  time: string; // HH:mm
  /** Minutes. */
  duration: number;
  category: EventCategory;
  participants: number;
}

export const CATEGORIES: EventCategory[] = ["meeting", "release", "review", "holiday"];

export const categoryColors: Record<EventCategory, string> = {
  release: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  meeting: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  review: "bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30",
  holiday: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
};

export const categoryDots: Record<EventCategory, string> = {
  release: "bg-emerald-500",
  meeting: "bg-blue-500",
  review: "bg-purple-500",
  holiday: "bg-amber-500",
};

/** Left accent used on time-grid blocks. */
export const categoryBorder: Record<EventCategory, string> = {
  release: "border-s-emerald-500",
  meeting: "border-s-blue-500",
  review: "border-s-purple-500",
  holiday: "border-s-amber-500",
};

export const DURATIONS = [
  { minutes: 30, key: "m30" },
  { minutes: 60, key: "h1" },
  { minutes: 90, key: "h90" },
  { minutes: 120, key: "h2" },
  { minutes: 180, key: "h3" },
] as const;

const pad = (n: number) => String(n).padStart(2, "0");
export const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** Sunday on/before `d`, matching the month grid. */
export const startOfWeek = (d: Date) => addDays(d, -d.getDay());

export const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};
export const fromMinutes = (min: number) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;

export function formatTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  return formatDate(new Date(2000, 0, 1, h, m), { hour: "numeric", minute: "2-digit" });
}

export interface PositionedEvent {
  event: CalendarEvent;
  lane: number;
  lanes: number;
}

/**
 * Splits a day's events into side-by-side lanes: overlapping events share a cluster
 * and each gets the first free lane, so nothing is drawn on top of anything else.
 */
export function layoutDay(events: CalendarEvent[]): PositionedEvent[] {
  const sorted = [...events].sort((a, b) => toMinutes(a.time) - toMinutes(b.time) || b.duration - a.duration);
  const result: PositionedEvent[] = [];
  let cluster: PositionedEvent[] = [];
  let laneEnds: number[] = [];
  let clusterEnd = -1;

  const flush = () => {
    const lanes = laneEnds.length;
    cluster.forEach((p) => (p.lanes = lanes));
    result.push(...cluster);
    cluster = [];
    laneEnds = [];
  };

  for (const event of sorted) {
    const start = toMinutes(event.time);
    const end = start + event.duration;
    if (cluster.length && start >= clusterEnd) flush();
    let lane = laneEnds.findIndex((e) => e <= start);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(end);
    } else laneEnds[lane] = end;
    cluster.push({ event, lane, lanes: 0 });
    clusterEnd = Math.max(clusterEnd, end);
  }
  flush();
  return result;
}

export function seedEvents(): CalendarEvent[] {
  const now = new Date();
  const at = (day: number) => toKey(new Date(now.getFullYear(), now.getMonth(), day));
  const rel = (offset: number) => toKey(addDays(now, offset));
  return [
    { id: "e1", title: "v2.4 Release Deployment", date: at(15), time: "10:00", duration: 120, category: "release", participants: 6 },
    { id: "e2", title: "Q3 Strategy Planning", date: at(18), time: "14:00", duration: 90, category: "meeting", participants: 12 },
    { id: "e3", title: "Design Sprint Review", date: at(23), time: "11:30", duration: 60, category: "review", participants: 4 },
    { id: "e4", title: "Quarterly Townhall", date: at(28), time: "16:00", duration: 60, category: "meeting", participants: 45 },
    { id: "e5", title: "Team Offsite", date: at(5), time: "09:00", duration: 180, category: "holiday", participants: 20 },
    // A busy current week so the week and day views have something to show.
    { id: "w1", title: "Daily Standup", date: rel(0), time: "09:30", duration: 30, category: "meeting", participants: 8 },
    { id: "w2", title: "Roadmap Sync", date: rel(0), time: "11:00", duration: 60, category: "meeting", participants: 5 },
    { id: "w3", title: "Code Review: Billing", date: rel(0), time: "11:30", duration: 90, category: "review", participants: 3 },
    { id: "w4", title: "Customer Demo — Acme", date: rel(0), time: "15:00", duration: 60, category: "meeting", participants: 6 },
    { id: "w5", title: "Daily Standup", date: rel(1), time: "09:30", duration: 30, category: "meeting", participants: 8 },
    { id: "w6", title: "Hotfix 2.3.1 Rollout", date: rel(1), time: "13:00", duration: 120, category: "release", participants: 4 },
    { id: "w7", title: "1:1 with Priya", date: rel(-1), time: "10:00", duration: 30, category: "meeting", participants: 2 },
    { id: "w8", title: "Design Critique", date: rel(-1), time: "14:00", duration: 90, category: "review", participants: 7 },
    { id: "w9", title: "Hiring Panel", date: rel(2), time: "12:00", duration: 60, category: "meeting", participants: 4 },
    { id: "w10", title: "Sprint Retro", date: rel(2), time: "16:00", duration: 60, category: "review", participants: 9 },
    { id: "w11", title: "Security Review", date: rel(3), time: "10:30", duration: 90, category: "review", participants: 5 },
    { id: "w12", title: "Team Lunch", date: rel(-2), time: "12:30", duration: 90, category: "holiday", participants: 14 },
  ];
}
