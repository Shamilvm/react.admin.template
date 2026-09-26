import * as React from "react";
import { cn } from "@/lib/utils";
import { toneGradient } from "./format";

/** Offline-friendly photo placeholder: gradient sky, sun and layered hills. */
export function PhotoTile({ tone, className, children }: { tone: number; className?: string; children?: React.ReactNode }) {
  return (
    <div className={cn("relative overflow-hidden", className)} style={{ background: toneGradient(tone) }}>
      <span className="absolute end-[18%] top-[16%] aspect-square w-[14%] min-w-2 max-w-24 rounded-full bg-white/40" />
      <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-3/5 w-full" aria-hidden="true">
        <path d="M0 60V38l22-20 18 17 16-12 22 18 22-14v33z" fill="white" fillOpacity=".22" />
        <path d="M0 60V50l28-15 24 14 20-9 28 14v6z" fill="white" fillOpacity=".3" />
      </svg>
      {children}
    </div>
  );
}
