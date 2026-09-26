export type FontCategory = "system" | "geometric" | "humanist" | "grotesque" | "rounded" | "kufi" | "naskh" | "serif";

export interface FontInfo<Id extends string = string> {
  id: Id;
  /** Display name; also the Google Fonts family unless `google` is null. */
  name: string;
  category: FontCategory;
  /** CSS font-family stack. */
  stack: string;
  /** Google Fonts `family=` value, or null for locally available fonts. */
  google: string | null;
}

const SYSTEM_STACK = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial';

const g = (family: string, weights = "400;500;600;700") => `${family.replace(/ /g, "+")}:wght@${weights}`;

export const LATIN_FONTS = [
  { id: "system", name: "System UI", category: "system", stack: SYSTEM_STACK, google: null },
  { id: "inter", name: "Inter", category: "grotesque", stack: '"Inter"', google: g("Inter") },
  { id: "plus-jakarta", name: "Plus Jakarta Sans", category: "geometric", stack: '"Plus Jakarta Sans"', google: g("Plus Jakarta Sans") },
  { id: "dm-sans", name: "DM Sans", category: "geometric", stack: '"DM Sans"', google: g("DM Sans") },
  { id: "manrope", name: "Manrope", category: "geometric", stack: '"Manrope"', google: g("Manrope") },
  { id: "poppins", name: "Poppins", category: "geometric", stack: '"Poppins"', google: g("Poppins") },
  { id: "outfit", name: "Outfit", category: "geometric", stack: '"Outfit"', google: g("Outfit") },
  { id: "figtree", name: "Figtree", category: "geometric", stack: '"Figtree"', google: g("Figtree") },
  { id: "lexend", name: "Lexend", category: "geometric", stack: '"Lexend"', google: g("Lexend") },
  { id: "nunito", name: "Nunito", category: "rounded", stack: '"Nunito"', google: g("Nunito") },
  { id: "work-sans", name: "Work Sans", category: "grotesque", stack: '"Work Sans"', google: g("Work Sans") },
  { id: "space-grotesk", name: "Space Grotesk", category: "grotesque", stack: '"Space Grotesk"', google: g("Space Grotesk") },
  { id: "ibm-plex", name: "IBM Plex Sans", category: "humanist", stack: '"IBM Plex Sans"', google: g("IBM Plex Sans") },
  { id: "source-sans", name: "Source Sans 3", category: "humanist", stack: '"Source Sans 3"', google: g("Source Sans 3") },
] as const satisfies readonly FontInfo[];

export const ARABIC_FONTS = [
  { id: "ibm-plex-arabic", name: "IBM Plex Sans Arabic", category: "humanist", stack: '"IBM Plex Sans Arabic"', google: g("IBM Plex Sans Arabic") },
  { id: "cairo", name: "Cairo", category: "kufi", stack: '"Cairo"', google: g("Cairo") },
  { id: "tajawal", name: "Tajawal", category: "geometric", stack: '"Tajawal"', google: g("Tajawal", "400;500;700") },
  { id: "almarai", name: "Almarai", category: "geometric", stack: '"Almarai"', google: g("Almarai", "400;700") },
  { id: "noto-kufi", name: "Noto Kufi Arabic", category: "kufi", stack: '"Noto Kufi Arabic"', google: g("Noto Kufi Arabic") },
  { id: "readex-pro", name: "Readex Pro", category: "geometric", stack: '"Readex Pro"', google: g("Readex Pro") },
  { id: "rubik", name: "Rubik", category: "rounded", stack: '"Rubik"', google: g("Rubik") },
  { id: "changa", name: "Changa", category: "kufi", stack: '"Changa"', google: g("Changa") },
  { id: "noto-naskh", name: "Noto Naskh Arabic", category: "naskh", stack: '"Noto Naskh Arabic"', google: g("Noto Naskh Arabic") },
  { id: "amiri", name: "Amiri", category: "serif", stack: '"Amiri"', google: g("Amiri", "400;700") },
] as const satisfies readonly FontInfo[];

export type LatinFontId = (typeof LATIN_FONTS)[number]["id"];
export type ArabicFontId = (typeof ARABIC_FONTS)[number]["id"];

export const FONT_SIZES = { sm: 14, md: 15, lg: 16, xl: 17 } as const;
export type FontSizeId = keyof typeof FONT_SIZES;

export const DEFAULT_LATIN_FONT: LatinFontId = "system";
export const DEFAULT_ARABIC_FONT: ArabicFontId = "ibm-plex-arabic";

export const getLatinFont = (id: string): FontInfo =>
  LATIN_FONTS.find((f) => f.id === id) ?? LATIN_FONTS[0];
export const getArabicFont = (id: string): FontInfo =>
  ARABIC_FONTS.find((f) => f.id === id) ?? ARABIC_FONTS[0];

/** Injects a Google Fonts stylesheet once per unique family list. Files download only when glyphs render. */
export function loadGoogleFonts(fonts: readonly FontInfo[]) {
  const families = fonts.map((f) => f.google).filter((f): f is string => !!f);
  if (!families.length || typeof document === "undefined") return;
  const href = `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join("&")}&display=swap`;
  if (document.head.querySelector(`link[data-font-href="${CSS.escape(href)}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  link.dataset.fontHref = href;
  document.head.appendChild(link);
}
