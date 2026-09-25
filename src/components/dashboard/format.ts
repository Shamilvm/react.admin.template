import { getIntlLocale } from "@/i18n";
import { formatNumber } from "@/lib/utils";

/** "2026-03-01" → "Mar" / "مارس" (parsed as local time to avoid TZ day shifts). */
export const monthLabel = (isoMonth: string) =>
  new Intl.DateTimeFormat(getIntlLocale(), { month: "short" }).format(new Date(`${isoMonth.slice(0, 10)}T00:00:00`));

/** Signed percentage from a percent number: 14.2 → "+14.2%". */
export const formatDelta = (percent: number) =>
  formatNumber(percent / 100, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" });

export const formatPercent = (percent: number, digits = 0) =>
  formatNumber(percent / 100, { style: "percent", maximumFractionDigits: digits });

export const deltaDirection = (value: number): "up" | "down" | "neutral" =>
  value > 0 ? "up" : value < 0 ? "down" : "neutral";

/** Weekday names starting Monday, in the active locale. */
export function weekdayNames(style: "short" | "long" = "short") {
  const fmt = new Intl.DateTimeFormat(getIntlLocale(), { weekday: style });
  // 2024-01-01 was a Monday.
  return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2024, 0, 1 + i)));
}

export function hourLabel(hour: number) {
  return new Intl.DateTimeFormat(getIntlLocale(), { hour: "numeric" }).format(new Date(2024, 0, 1, hour));
}

export function greetingKey(date = new Date()) {
  const h = date.getHours();
  return h < 12 ? "morning" : h < 18 ? "afternoon" : "evening";
}
