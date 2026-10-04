import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";
import {
  DEFAULT_ARABIC_FONT,
  DEFAULT_LATIN_FONT,
  type ArabicFontId,
  type FontSizeId,
  type LatinFontId,
} from "@/lib/theme/fonts";

export type PaletteId =
  | "ocean-blue" | "royal-violet" | "emerald-green" | "midnight-navy"
  | "graphite-gold" | "burgundy-wine" | "lagoon-teal" | "electric-fuchsia"
  | "sunset-coral" | "sapphire-indigo" | "citrus-lime" | "blush-rose"
  | "lavender-dream" | "mint-frost" | "cornflower-blue" | "aqua-mist"
  | "onyx-black" | "deep-navy" | "pure-white";

export type ColorMode = "light" | "dark";

export type PackId = "classic" | "minimal" | "soft" | "glass" | "bold";

/** Pack a fresh install starts with — change this per project. */
export const DEFAULT_PACK: PackId = "classic";

interface UIState {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  pack: PackId;
  onboarded: boolean;
  palette: PaletteId;
  mode: ColorMode;
  font: LatinFontId;
  arabicFont: ArabicFontId;
  fontSize: FontSizeId;
  locale: Locale;
  commandPaletteOpen: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setMobileNavOpen: (open: boolean) => void;
  setPalette: (palette: PaletteId) => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  setMode: (mode: ColorMode) => void;
  toggleMode: () => void;
  setFont: (font: LatinFontId) => void;
  setArabicFont: (font: ArabicFontId) => void;
  setFontSize: (size: FontSizeId) => void;
  setLocale: (locale: Locale) => void;
  setCommandPaletteOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      pack: DEFAULT_PACK,
      onboarded: false,
      palette: "emerald-green",
      mode: "light",
      font: DEFAULT_LATIN_FONT,
      arabicFont: DEFAULT_ARABIC_FONT,
      fontSize: "md",
      locale: DEFAULT_LOCALE,
      commandPaletteOpen: false,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
      setPalette: (palette) => set({ palette }),
      completeOnboarding: () => set({ onboarded: true }),
      resetOnboarding: () => set({ onboarded: false }),
      setMode: (mode) => set({ mode }),
      toggleMode: () => set((s) => ({ mode: s.mode === "dark" ? "light" : "dark" })),
      setFont: (font) => set({ font }),
      setArabicFont: (arabicFont) => set({ arabicFont }),
      setFontSize: (fontSize) => set({ fontSize }),
      setLocale: (locale) => set({ locale }),
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
    }),
    {
      name: "admin-ui",
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        pack: state.pack,
        onboarded: state.onboarded,
        palette: state.palette,
        mode: state.mode,
        font: state.font,
        arabicFont: state.arabicFont,
        fontSize: state.fontSize,
        locale: state.locale,
      }),
    },
  ),
);
