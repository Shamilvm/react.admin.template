import { getIntlLocale } from "@/i18n";
import { formatNumber } from "@/lib/utils";

/** 252 → "4m 12s" / "4 د 12 ث" using narrow Intl units. */
export function formatDuration(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.round(totalSeconds % 60);
  const unit = (value: number, u: "minute" | "second") =>
    formatNumber(value, { style: "unit", unit: u, unitDisplay: "narrow" });
  if (!m) return unit(s, "second");
  return s ? `${unit(m, "minute")} ${unit(s, "second")}` : unit(m, "minute");
}

/** Short day label, e.g. "Sep 12" / "12 سبتمبر". */
export const shortDate = (iso: string) =>
  new Intl.DateTimeFormat(getIntlLocale(), { month: "short", day: "numeric" }).format(new Date(iso));

const regionNames = new Map<string, Intl.DisplayNames>();

/** Localised country name from an ISO 3166 alpha-2 code. */
export function countryName(code: string) {
  const locale = getIntlLocale();
  let names = regionNames.get(locale);
  if (!names) {
    names = new Intl.DisplayNames([locale], { type: "region" });
    regionNames.set(locale, names);
  }
  return names.of(code) ?? code;
}

/** "AE" → 🇦🇪 */
export const flagEmoji = (code: string) =>
  String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
