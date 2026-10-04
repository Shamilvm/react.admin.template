import * as React from "react";
import { useUIStore } from "@/store/ui.store";
import { FONT_SIZES, getArabicFont, getLatinFont, loadGoogleFonts } from "./fonts";

/**
 * Applies [data-pack], [data-theme], the .dark class and the font variables to <html>
 * whenever the Zustand UI store changes. Must be mounted once near the root.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { pack, palette, mode, font, arabicFont, fontSize } = useUIStore();

  React.useEffect(() => {
    const root = document.documentElement;
    root.dataset.pack = pack;
    root.dataset.theme = palette;
    root.classList.toggle("dark", mode === "dark");
    root.style.colorScheme = mode;
  }, [pack, palette, mode]);

  React.useLayoutEffect(() => {
    const latin = getLatinFont(font);
    const arabic = getArabicFont(arabicFont);
    loadGoogleFonts([latin, arabic]);
    const root = document.documentElement;
    root.style.setProperty("--font-latin", latin.stack);
    root.style.setProperty("--font-arabic", arabic.stack);
    root.style.setProperty("--app-font-size", `${FONT_SIZES[fontSize] ?? FONT_SIZES.md}px`);
  }, [font, arabicFont, fontSize]);

  return <>{children}</>;
}
