import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";
import { PACKS, applyPack, type DesignPack } from "@/lib/theme/packs";
import { PALETTES } from "@/lib/theme/palettes";
import { getLatinFont } from "@/lib/theme/fonts";
import { useUIStore, type PackId } from "@/store/ui.store";

const paletteColor = (pack: DesignPack) =>
  pack.preview.color ??
  PALETTES.find((p) => p.id === pack.defaults.palette)?.primaryColor ?? "#059669";

/** Miniature app shell drawn with the pack's static preview values. */
export function PackPreview({ pack, className }: { pack: DesignPack; className?: string }) {
  const color = paletteColor(pack);
  const { radius, canvas, card } = pack.preview;
  const { sidebar, sidebarRounded } = pack.layout;
  const float = sidebarRounded === "float";
  const bold = pack.id === "bold";

  const sidebarStyle: CSSProperties =
    sidebar === "rail"
      ? { background: `linear-gradient(to bottom, color-mix(in srgb, ${color} 55%, #000), ${color})` }
      : { ...card, boxShadow: float ? card.boxShadow : "none" };

  return (
    <div
      aria-hidden="true"
      dir="ltr"
      className={cn("flex aspect-[16/10] w-full overflow-hidden", className)}
      style={{ background: canvas }}
    >
      <div
        className="flex w-[22%] shrink-0 flex-col gap-[6%] p-[4%]"
        style={{
          ...sidebarStyle,
          margin: float ? "4%" : 0,
          marginInlineEnd: 0,
          borderRadius: float ? radius + 2 : 0,
          ...(!float && sidebar === "panel" && { borderWidth: 0, borderInlineEndWidth: bold ? 2 : 1 }),
        }}
      >
        <span className="aspect-square w-[34%]" style={{ borderRadius: radius / 2, background: sidebar === "rail" ? "#fff" : color }} />
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="h-[5%] min-h-1"
            style={{
              borderRadius: radius / 3,
              background: sidebar === "rail" ? `rgb(255 255 255 / ${i === 0 ? 0.6 : 0.25})` : i === 0 ? color : "#cbd5e1",
              width: `${80 - i * 10}%`,
            }}
          />
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-[5%] p-[4%]">
        <div
          className="h-[11%] shrink-0"
          style={{ ...card, borderRadius: pack.id === "soft" ? radius : radius / 2, boxShadow: pack.id === "soft" ? card.boxShadow : "none" }}
        />
        <div className="grid flex-1 grid-cols-3 gap-[6%]">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col justify-end p-[10%]" style={{ ...card, borderRadius: radius }}>
              <span className="h-[18%] rounded-full" style={{ width: `${50 + i * 15}%`, background: i === 0 ? color : "#cbd5e1" }} />
            </div>
          ))}
        </div>
        <div className="flex flex-[1.4] items-end gap-[4%] p-[4%]" style={{ ...card, borderRadius: radius }}>
          {[45, 70, 55, 90, 65, 80].map((h, i) => (
            <span key={i} className="flex-1" style={{ height: `${h}%`, background: color, opacity: 0.35 + i * 0.1, borderRadius: radius / 3 }} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Small colour/shape chip used in menus. */
export function PackSwatch({ pack }: { pack: DesignPack }) {
  return (
    <span
      className="block size-4 border"
      style={{
        background: paletteColor(pack),
        borderRadius: pack.preview.radius === 0 ? 0 : Math.min(pack.preview.radius, 6),
        borderColor: pack.id === "bold" ? "#0f172a" : "transparent",
      }}
    />
  );
}

export interface PackGridProps {
  onSelect?: (id: PackId) => void;
  className?: string;
}

/** Selectable grid of all design packs; applies the pack (and its defaults) on click. */
export function PackGrid({ onSelect, className }: PackGridProps) {
  const t = useT();
  const active = useUIStore((s) => s.pack);

  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-3", className)} role="radiogroup">
      {PACKS.map((pack) => {
        const selected = pack.id === active;
        return (
          <button
            key={pack.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => {
              if (selected) return;
              applyPack(pack.id);
              onSelect?.(pack.id);
            }}
            className={cn(
              "group overflow-hidden rounded-lg border bg-card text-start transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selected ? "border-primary ring-2 ring-primary" : "hover:border-primary/50 hover:shadow-raised",
            )}
          >
            <PackPreview pack={pack} className="border-b" />
            <div className="space-y-1 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">
                  {t(`settings.appearance.packs.items.${pack.id}.name`)}
                </span>
                {selected ? (
                  <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-3" />
                  </span>
                ) : (
                  <span className="text-[11px] text-muted-foreground">{getLatinFont(pack.defaults.font).name}</span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {t(`settings.appearance.packs.items.${pack.id}.description`)}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
