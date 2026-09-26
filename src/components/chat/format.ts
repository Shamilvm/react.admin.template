import type { TFunction } from "@/i18n";
import { formatDate, formatNumber } from "@/lib/utils";

const DAY = 86_400_000;

const startOfDay = (value: string | Date) => {
  const d = new Date(value);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};

export const daysAgo = (iso: string) => Math.round((startOfDay(new Date()) - startOfDay(iso)) / DAY);

export const isSameDay = (a: string, b: string) => startOfDay(a) === startOfDay(b);

const isThisYear = (iso: string) => new Date(iso).getFullYear() === new Date().getFullYear();

export const formatClock = (iso: string | Date, timeZone?: string) =>
  formatDate(iso, { hour: "numeric", minute: "2-digit", timeZone });

/** Sidebar timestamp: time today, "Yesterday", weekday this week, otherwise a short date. */
export function formatListTime(iso: string, t: TFunction) {
  const days = daysAgo(iso);
  if (days <= 0) return formatClock(iso);
  if (days === 1) return t("common.time.yesterday");
  if (days < 7) return formatDate(iso, { weekday: "short" });
  return formatDate(iso, isThisYear(iso) ? { month: "short", day: "numeric" } : { year: "numeric", month: "short", day: "numeric" });
}

export function formatDayLabel(iso: string, t: TFunction) {
  const days = daysAgo(iso);
  if (days <= 0) return t("common.time.today");
  if (days === 1) return t("common.time.yesterday");
  if (days < 7) return formatDate(iso, { weekday: "long" });
  return formatDate(
    iso,
    isThisYear(iso)
      ? { weekday: "long", month: "long", day: "numeric" }
      : { year: "numeric", month: "long", day: "numeric" },
  );
}

export const formatFullDate = (iso: string) =>
  formatDate(iso, { year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });

export function formatDuration(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function formatFileSize(bytes: number) {
  if (bytes < 1_000_000) {
    return formatNumber(Math.max(1, Math.round(bytes / 1000)), { style: "unit", unit: "kilobyte", unitDisplay: "short" });
  }
  return formatNumber(bytes / 1_000_000, {
    style: "unit",
    unit: "megabyte",
    unitDisplay: "short",
    maximumFractionDigits: 1,
  });
}

export const fileExtension = (name: string) => (name.includes(".") ? name.split(".").pop()!.toLowerCase() : "");

const FILE_COLORS: Record<string, string> = {
  pdf: "var(--chart-8)",
  doc: "var(--chart-1)",
  docx: "var(--chart-1)",
  xls: "var(--chart-3)",
  xlsx: "var(--chart-3)",
  csv: "var(--chart-3)",
  ppt: "var(--chart-2)",
  pptx: "var(--chart-2)",
  fig: "var(--chart-7)",
  sketch: "var(--chart-4)",
  zip: "var(--chart-other)",
  mp4: "var(--chart-5)",
  mov: "var(--chart-5)",
};

export const fileColor = (name: string) => FILE_COLORS[fileExtension(name)] ?? "hsl(var(--primary))";

const GRADIENTS = [
  ["--chart-1", "--chart-7"],
  ["--chart-3", "--chart-1"],
  ["--chart-2", "--chart-4"],
  ["--chart-5", "--chart-7"],
  ["--chart-4", "--chart-8"],
  ["--chart-7", "--chart-5"],
  ["--chart-6", "--chart-3"],
  ["--chart-8", "--chart-2"],
];

export const toneGradient = (tone: number) => {
  const [from, to] = GRADIENTS[Math.abs(tone) % GRADIENTS.length];
  return `linear-gradient(135deg, var(${from}), var(${to}))`;
};

export const senderColor = (id: string) => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  const palette = [1, 2, 3, 5, 7, 8];
  return `var(--chart-${palette[Math.abs(hash) % palette.length]})`;
};
