export const LOCALES = {
  en: { label: "English", nativeLabel: "English", dir: "ltr", intl: "en-US", flag: "🇺🇸", glyph: "En" },
  // Latin digits keep tables and financial figures easy to scan; switch to "ar-AE" for Arabic-Indic digits.
  ar: { label: "Arabic", nativeLabel: "العربية", dir: "rtl", intl: "ar-u-nu-latn", flag: "🇦🇪", glyph: "ع" },
} as const;

export type Locale = keyof typeof LOCALES;
export type Direction = (typeof LOCALES)[Locale]["dir"];

export const DEFAULT_LOCALE: Locale = "en";

export const isLocale = (value: unknown): value is Locale =>
  typeof value === "string" && Object.prototype.hasOwnProperty.call(LOCALES, value);
