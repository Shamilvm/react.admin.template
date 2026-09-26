import * as React from "react";
import { Check, RotateCcw, Type } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/ui.store";
import {
  ARABIC_FONTS,
  DEFAULT_ARABIC_FONT,
  DEFAULT_LATIN_FONT,
  FONT_SIZES,
  LATIN_FONTS,
  loadGoogleFonts,
  type FontInfo,
  type FontSizeId,
} from "@/lib/theme/fonts";

const LATIN_SAMPLE = "The quick brown fox jumps over the lazy dog";
const ARABIC_SAMPLE = "نص حكيم له سر قاطع وذو شأن عظيم";

function FontOption({
  font,
  label,
  category,
  glyphs,
  sample,
  script,
  selected,
  onSelect,
}: {
  font: FontInfo;
  label: string;
  category: string;
  glyphs: string;
  sample: string;
  script: "latin" | "arabic";
  selected: boolean;
  onSelect: () => void;
}) {
  const fontFamily = `${font.stack}, system-ui, sans-serif`;
  const lang = script === "arabic" ? "ar" : "en";

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "group relative flex min-w-0 flex-col rounded-xl border p-3.5 text-start transition-all",
        selected
          ? "border-primary bg-primary/5 shadow-sm ring-2 ring-primary"
          : "border-border/70 hover:border-primary/50 hover:bg-muted/30",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span lang={lang} className="text-3xl font-semibold leading-none" style={{ fontFamily }}>
          {glyphs}
        </span>
        {selected ? (
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-3 stroke-[3]" />
          </span>
        ) : (
          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">{category}</span>
        )}
      </div>
      <p className="mt-3 truncate text-xs font-bold text-foreground" style={{ fontFamily }}>
        {label}
      </p>
      <p lang={lang} className="mt-0.5 truncate text-[12px] text-muted-foreground" style={{ fontFamily }}>
        {sample}
      </p>
    </button>
  );
}

export function TypographySettings() {
  const t = useT();
  const { toast } = useToast();
  const { font, arabicFont, fontSize, setFont, setArabicFont, setFontSize } = useUIStore();

  React.useEffect(() => {
    loadGoogleFonts(LATIN_FONTS);
    loadGoogleFonts(ARABIC_FONTS);
  }, []);

  const fontLabel = (f: FontInfo) => (f.id === "system" ? t("settings.appearance.typography.systemName") : f.name);
  const isDefault = font === DEFAULT_LATIN_FONT && arabicFont === DEFAULT_ARABIC_FONT && fontSize === "md";

  const announce = (name: string) =>
    toast({
      title: t("settings.appearance.typography.updatedTitle"),
      description: t("settings.appearance.typography.updatedBody", { name }),
      tone: "success",
    });

  const handleSize = (size: FontSizeId) => {
    if (size === fontSize) return;
    setFontSize(size);
    toast({
      title: t("settings.appearance.typography.updatedTitle"),
      description: t("settings.appearance.typography.sizeUpdatedBody", {
        size: t(`settings.appearance.typography.sizes.${size}`),
      }),
      tone: "success",
    });
  };

  const handleReset = () => {
    setFont(DEFAULT_LATIN_FONT);
    setArabicFont(DEFAULT_ARABIC_FONT);
    setFontSize("md");
    toast({
      title: t("settings.appearance.typography.resetTitle"),
      description: t("settings.appearance.typography.resetBody"),
      tone: "success",
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-3 pb-2">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Type className="size-4" />
          </span>
          <div className="min-w-0">
            <CardTitle className="text-base font-semibold">{t("settings.appearance.typography.title")}</CardTitle>
            <p className="mt-0.5 text-xs text-muted-foreground">{t("settings.appearance.typography.description")}</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={handleReset} disabled={isDefault}>
          <RotateCcw className="size-3.5" />
          {t("settings.appearance.typography.reset")}
        </Button>
      </CardHeader>

      <CardContent className="space-y-7">
        <section>
          <h3 className="text-sm font-semibold">{t("settings.appearance.typography.sizeTitle")}</h3>
          <p className="mb-3 text-xs text-muted-foreground">{t("settings.appearance.typography.sizeDescription")}</p>
          <div role="radiogroup" className="grid max-w-xl grid-cols-2 gap-2 sm:grid-cols-4">
            {(Object.keys(FONT_SIZES) as FontSizeId[]).map((size, i) => (
              <button
                key={size}
                type="button"
                role="radio"
                aria-checked={fontSize === size}
                onClick={() => handleSize(size)}
                className={cn(
                  "flex flex-col items-center justify-end gap-1 rounded-lg border px-3 py-2.5 transition-all",
                  fontSize === size
                    ? "border-primary bg-primary/5 ring-2 ring-primary"
                    : "border-border/70 hover:border-primary/50 hover:bg-muted/30",
                )}
              >
                <span className="font-semibold leading-none" style={{ fontSize: 14 + i * 4 }} aria-hidden>
                  Aa
                </span>
                <span className="text-xs font-medium">{t(`settings.appearance.typography.sizes.${size}`)}</span>
                <span className="numeric text-[10px] text-muted-foreground" dir="ltr">
                  {FONT_SIZES[size]}px
                </span>
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold">{t("settings.appearance.typography.latinTitle")}</h3>
          <p className="mb-3 text-xs text-muted-foreground">{t("settings.appearance.typography.latinDescription")}</p>
          <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {LATIN_FONTS.map((f) => (
              <FontOption
                key={f.id}
                font={f}
                label={fontLabel(f)}
                category={t(`settings.appearance.typography.categories.${f.category}`)}
                glyphs="Aa"
                sample={LATIN_SAMPLE}
                script="latin"
                selected={font === f.id}
                onSelect={() => {
                  if (font === f.id) return;
                  setFont(f.id);
                  announce(fontLabel(f));
                }}
              />
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold">{t("settings.appearance.typography.arabicTitle")}</h3>
          <p className="mb-3 text-xs text-muted-foreground">{t("settings.appearance.typography.arabicDescription")}</p>
          <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {ARABIC_FONTS.map((f) => (
              <FontOption
                key={f.id}
                font={f}
                label={f.name}
                category={t(`settings.appearance.typography.categories.${f.category}`)}
                glyphs="أبجد"
                sample={ARABIC_SAMPLE}
                script="arabic"
                selected={arabicFont === f.id}
                onSelect={() => {
                  if (arabicFont === f.id) return;
                  setArabicFont(f.id);
                  announce(f.name);
                }}
              />
            ))}
          </div>
        </section>
      </CardContent>
    </Card>
  );
}
