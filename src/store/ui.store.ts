import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";

export type PaletteId =
  | "ocean-blue" | "royal-violet" | "emerald-green" | "midnight-navy"
  | "graphite-gold" | "burgundy-wine" | "lagoon-teal" | "electric-fuchsia"
  | "sunset-coral" | "sapphire-indigo" | "citrus-lime" | "blush-rose"
  | "lavender-dream" | "mint-frost" | "cornflower-blue" | "aqua-mist"
  | "onyx-black" | "deep-navy" | "pure-white";

export type ColorMode = "light" | "dark";

interface UIState {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  palette: PaletteId;
  mode: ColorMode;
  locale: Locale;
  commandPaletteOpen: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setMobileNavOpen: (open: boolean) => void;
  setPalette: (palette: PaletteId) => void;
  setMode: (mode: ColorMode) => void;
  toggleMode: () => void;
  setLocale: (locale: Locale) => void;
  setCommandPaletteOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      palette: "emerald-green",
      mode: "light",
      locale: DEFAULT_LOCALE,
      commandPaletteOpen: false,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
      setPalette: (palette) => set({ palette }),
      setMode: (mode) => set({ mode }),
      toggleMode: () => set((s) => ({ mode: s.mode === "dark" ? "light" : "dark" })),
      setLocale: (locale) => set({ locale }),
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
    }),
    {
      name: "admin-ui",
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        palette: state.palette,
        mode: state.mode,
        locale: state.locale,
      }),
    },
  ),
);
