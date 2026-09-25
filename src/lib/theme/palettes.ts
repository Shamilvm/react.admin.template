import { PaletteId } from "@/store/ui.store";

export interface PaletteInfo {
  id: PaletteId;
  name: string;
  primaryColor: string;
  accentColor: string;
  description: string;
}

export const PALETTES: PaletteInfo[] = [
  { id: "sapphire-indigo", name: "Sapphire Indigo", primaryColor: "#4f46e5", accentColor: "#6366f1", description: "Modern indigo with vibrant blue undertones" },
  { id: "ocean-blue", name: "Ocean Blue", primaryColor: "#0284c7", accentColor: "#38bdf8", description: "Clean corporate azure with high contrast" },
  { id: "royal-violet", name: "Royal Violet", primaryColor: "#7c3aed", accentColor: "#a78bfa", description: "Deep purple luxury aesthetic" },
  { id: "emerald-green", name: "Emerald Green", primaryColor: "#059669", accentColor: "#34d399", description: "Refreshing botanical emerald green" },
  { id: "midnight-navy", name: "Midnight Navy", primaryColor: "#1e3a8a", accentColor: "#3b82f6", description: "Authoritative deep navy blue" },
  { id: "graphite-gold", name: "Graphite Gold", primaryColor: "#ca8a04", accentColor: "#facc15", description: "Sleek slate with warm amber gold" },
  { id: "burgundy-wine", name: "Burgundy Wine", primaryColor: "#9f1239", accentColor: "#fb7185", description: "Sophisticated deep ruby wine" },
  { id: "lagoon-teal", name: "Lagoon Teal", primaryColor: "#0d9488", accentColor: "#2dd4bf", description: "Crisp tropical teal & cyan" },
  { id: "electric-fuchsia", name: "Electric Fuchsia", primaryColor: "#c026d3", accentColor: "#e879f9", description: "High-energy fuchsia and magenta" },
  { id: "sunset-coral", name: "Sunset Coral", primaryColor: "#ea580c", accentColor: "#fb923c", description: "Energetic warm orange and terracotta" },
  { id: "citrus-lime", name: "Citrus Lime", primaryColor: "#65a30d", accentColor: "#a3e635", description: "Vibrant zesty lime green" },
  { id: "blush-rose", name: "Blush Rose", primaryColor: "#e11d48", accentColor: "#fda4af", description: "Chic soft rose and crimson" },
  { id: "lavender-dream", name: "Lavender Dream", primaryColor: "#9333ea", accentColor: "#c084fc", description: "Dreamy pastel lavender tone" },
  { id: "mint-frost", name: "Mint Frost", primaryColor: "#10b981", accentColor: "#6ee7b7", description: "Cool alpine mint and pine" },
  { id: "cornflower-blue", name: "Cornflower Blue", primaryColor: "#2563eb", accentColor: "#60a5fa", description: "Classic crisp cornflower blue" },
  { id: "aqua-mist", name: "Aqua Mist", primaryColor: "#0891b2", accentColor: "#22d3ee", description: "Subtle glacial aqua marine" },
  { id: "onyx-black", name: "Onyx Black", primaryColor: "#18181b", accentColor: "#71717a", description: "Monochrome minimalism and carbon" },
  { id: "deep-navy", name: "Deep Navy", primaryColor: "#0f172a", accentColor: "#38bdf8", description: "Dark nautical deep ocean" },
  { id: "pure-white", name: "Clean Minimal", primaryColor: "#2563eb", accentColor: "#f1f5f9", description: "Airy light aesthetic" },
];
