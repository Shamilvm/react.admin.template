import * as React from "react";
import { useUIStore } from "@/store/ui.store";
import { LOCALES, type Direction, type Locale } from "./config";
import type { DeepMessages, KeysOf, Plural, TParams } from "./types";
import { en } from "./locales/en";
import { ar } from "./locales/ar";

export type Messages = DeepMessages<typeof en>;
export type TKey = KeysOf<Messages>;
export type TFunction = (key: TKey, params?: TParams) => string;

export { LOCALES, type Locale, type Direction } from "./config";
export { plural } from "./types";

const dictionaries: Record<Locale, Messages> = { en, ar };
const pluralRules = new Map<Locale, Intl.PluralRules>();

function lookup(dict: Messages, key: string): string | Plural | undefined {
  let node: unknown = dict;
  for (const part of key.split(".")) {
    if (!node || typeof node !== "object") return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" || (node && typeof node === "object" && "__plural" in node)
    ? (node as string | Plural)
    : undefined;
}

export function translate(locale: Locale, key: TKey, params?: TParams): string {
  let message = lookup(dictionaries[locale], key) ?? lookup(dictionaries.en, key);
  if (message === undefined) return key;

  if (typeof message !== "string") {
    const count = Number(params?.count ?? 0);
    let rules = pluralRules.get(locale);
    if (!rules) {
      rules = new Intl.PluralRules(LOCALES[locale].intl);
      pluralRules.set(locale, rules);
    }
    const category = count === 0 && message.zero ? "zero" : rules.select(count);
    message = message[category] ?? message.other;
    if (typeof params?.count === "number") {
      params = { ...params, count: new Intl.NumberFormat(LOCALES[locale].intl).format(params.count) };
    }
  }

  if (!params) return message;
  return message.replace(/\{(\w+)\}/g, (match, name: string) =>
    params[name] !== undefined ? String(params[name]) : match,
  );
}

export const getLocale = (): Locale => useUIStore.getState().locale;
export const getIntlLocale = () => LOCALES[getLocale()].intl;

/** Non-reactive translate for event handlers, toasts and utilities outside render. */
export const t: TFunction = (key, params) => translate(getLocale(), key, params);

export interface I18n {
  locale: Locale;
  dir: Direction;
  intl: string;
  t: TFunction;
  setLocale: (locale: Locale) => void;
}

export function useI18n(): I18n {
  const locale = useUIStore((s) => s.locale);
  const setLocale = useUIStore((s) => s.setLocale);
  return React.useMemo(
    () => ({
      locale,
      dir: LOCALES[locale].dir,
      intl: LOCALES[locale].intl,
      t: (key, params) => translate(locale, key, params),
      setLocale,
    }),
    [locale, setLocale],
  );
}

export const useT = () => useI18n().t;

function applyDocumentLocale(locale: Locale) {
  const root = document.documentElement;
  root.lang = locale;
  root.dir = LOCALES[locale].dir;
}

applyDocumentLocale(getLocale());
useUIStore.subscribe((state, prev) => {
  if (state.locale !== prev.locale) applyDocumentLocale(state.locale);
});
