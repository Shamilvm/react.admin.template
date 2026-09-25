/**
 * Plural message. Categories follow Intl.PluralRules; Arabic uses all six
 * (zero, one, two, few, many, other) while English only needs one/other.
 */
export interface Plural {
  readonly __plural: true;
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}

export const plural = (forms: Omit<Plural, "__plural">): Plural => ({ __plural: true, ...forms });

/** Widens literal strings so other locales can be typed against the English shape. */
export type DeepMessages<T> = {
  [K in keyof T]: T[K] extends Plural ? Plural : T[K] extends string ? string : DeepMessages<T[K]>;
};

type Leaves<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends Plural | string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];

export type KeysOf<T> = Leaves<T>;

export type TParams = Record<string, string | number>;
