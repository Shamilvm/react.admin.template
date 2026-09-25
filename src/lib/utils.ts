import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { getIntlLocale, t } from "@/i18n";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number, currency = "USD", fractionDigits = 0): string {
  return new Intl.NumberFormat(getIntlLocale(), {
    style: "currency",
    currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })
    .formatToParts(value)
    // Some locales (e.g. Arabic) render "US$"; the Latin prefix gets split from "$" in RTL text.
    .map((part) => (part.type === "currency" ? part.value.replace(/^[A-Z]{1,3}(?=\W)/, "") : part.value))
    .join("");
}

export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(getIntlLocale(), options).format(value);
}

export function formatCompact(value: number): string {
  return new Intl.NumberFormat(getIntlLocale(), { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(
    getIntlLocale(),
    options ?? { year: "numeric", month: "short", day: "numeric" },
  ).format(new Date(date));
}

export function formatRelativeTime(date: string | Date): string {
  const diffSec = Math.round((new Date(date).getTime() - Date.now()) / 1000);
  const abs = Math.abs(diffSec);
  if (abs < 60) return t("common.time.justNow");
  const rtf = new Intl.RelativeTimeFormat(getIntlLocale(), { numeric: "auto", style: "short" });
  if (abs < 3600) return rtf.format(Math.round(diffSec / 60), "minute");
  if (abs < 86_400) return rtf.format(Math.round(diffSec / 3600), "hour");
  if (abs < 604_800) return rtf.format(Math.round(diffSec / 86_400), "day");
  return formatDate(date);
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
