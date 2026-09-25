import * as React from "react";
import { useUIStore } from "@/store/ui.store";

/**
 * Applies [data-theme] and the .dark class to <html> whenever the
 * Zustand UI store changes. Must be mounted once near the root.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { palette, mode } = useUIStore();

  React.useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = palette;
    root.classList.toggle("dark", mode === "dark");
    root.style.colorScheme = mode;
  }, [palette, mode]);

  return <>{children}</>;
}
