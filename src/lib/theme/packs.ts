import { useUIStore, type ColorMode, type PackId, type PaletteId } from "@/store/ui.store";
import type { CSSProperties } from "react";
import type { LatinFontId } from "./fonts";

/**
 * A design pack is a complete visual style: radius, shadows, surfaces and shell
 * layout (CSS in `[data-pack]` blocks of globals.css) plus the palette, font and
 * mode it starts with. To add a pack: add an entry here, a `[data-pack]` block
 * in globals.css and its name/description in `settings.appearance.packs.items`.
 */
export interface DesignPack {
  id: PackId;
  defaults: { palette: PaletteId; font: LatinFontId; mode?: ColorMode };
  layout: {
    sidebar: "rail" | "panel";
    sidebarRounded: "none" | "inner" | "float";
    sidebarClassName?: string;
    navbarClassName: string;
  };
  /** Static values for the picker thumbnails, which render outside the live tokens. */
  preview: {
    /** Overrides the palette's swatch colour when it doesn't match the rendered brand. */
    color?: string;
    radius: number;
    canvas: string;
    card: CSSProperties;
  };
}

export const PACKS: DesignPack[] = [
  {
    id: "classic",
    defaults: { palette: "emerald-green", font: "system" },
    layout: {
      sidebar: "rail",
      sidebarRounded: "none",
      navbarClassName: "border-b bg-card",
    },
    preview: {
      radius: 5,
      canvas: "#f1f5f9",
      card: { background: "#fff", border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgb(15 23 42 / 0.08)" },
    },
  },
  {
    id: "minimal",
    defaults: { palette: "pure-white", font: "inter" },
    layout: {
      sidebar: "panel",
      sidebarRounded: "none",
      navbarClassName: "border-b bg-card",
    },
    preview: {
      color: "#18181b",
      radius: 3,
      canvas: "#ffffff",
      card: { background: "#fff", border: "1px solid #e4e4e7" },
    },
  },
  {
    id: "soft",
    defaults: { palette: "lavender-dream", font: "plus-jakarta" },
    layout: {
      sidebar: "rail",
      sidebarRounded: "float",
      navbarClassName: "m-2 mb-0 rounded-xl bg-card shadow-card lg:ms-0",
    },
    preview: {
      radius: 8,
      canvas: "#f5f3ff",
      card: { background: "#fff", boxShadow: "0 6px 16px -6px rgb(15 23 42 / 0.18)" },
    },
  },
  {
    id: "glass",
    defaults: { palette: "ocean-blue", font: "outfit" },
    layout: {
      sidebar: "panel",
      sidebarRounded: "float",
      sidebarClassName: "pack-surface",
      navbarClassName: "border-b border-white/40 bg-card/50 backdrop-blur-xl dark:border-white/10",
    },
    preview: {
      radius: 7,
      canvas: "linear-gradient(135deg, #bae6fd 0%, #e0e7ff 50%, #fbcfe8 100%)",
      card: { background: "rgb(255 255 255 / 0.55)", border: "1px solid rgb(255 255 255 / 0.7)", backdropFilter: "blur(6px)" },
    },
  },
  {
    id: "bold",
    defaults: { palette: "sunset-coral", font: "space-grotesk" },
    layout: {
      sidebar: "panel",
      sidebarRounded: "none",
      sidebarClassName: "border-e-2 border-foreground",
      navbarClassName: "border-b-2 border-foreground bg-card",
    },
    preview: {
      radius: 0,
      canvas: "#fffbeb",
      card: { background: "#fff", border: "2px solid #0f172a", boxShadow: "3px 3px 0 #0f172a" },
    },
  },
];

export const getPack = (id: string): DesignPack => PACKS.find((p) => p.id === id) ?? PACKS[0];

export const usePack = () => getPack(useUIStore((s) => s.pack));

/** Switches pack and resets palette, font and (if the pack sets one) mode to its defaults. */
export function applyPack(id: PackId) {
  const { defaults } = getPack(id);
  useUIStore.setState((s) => ({
    pack: id,
    palette: defaults.palette,
    font: defaults.font,
    mode: defaults.mode ?? s.mode,
  }));
}
