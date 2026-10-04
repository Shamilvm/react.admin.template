import { Check, Moon, Sun } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useUIStore, PaletteId } from "@/store/ui.store";
import { PALETTES } from "@/lib/theme/palettes";
import { useToast } from "@/components/ui/toast";
import { LOCALES, t as translateNow, useI18n, type Locale } from "@/i18n";
import { TypographySettings } from "./typography-settings";
import { PackGrid } from "@/components/theme/pack-picker";
import type { PackId } from "@/store/ui.store";

const optionClass = (selected: boolean) =>
  `flex items-center gap-3 rounded-lg border p-4 text-start transition-all ${
    selected ? "border-primary bg-primary/5 ring-2 ring-primary" : "border-border hover:bg-muted/40"
  }`;

export default function AppearancePage() {
  const { palette, setPalette, mode, setMode } = useUIStore();
  const { locale, setLocale, t } = useI18n();
  const { toast } = useToast();

  const paletteCount = PALETTES.length;

  const handleSelectPalette = (id: PaletteId) => {
    setPalette(id);
    toast({
      title: t("settings.appearance.palettes.updatedTitle"),
      description: t("settings.appearance.palettes.updatedBody", {
        name: t(`settings.appearance.palettes.items.${id}.name`),
      }),
      tone: "success",
    });
  };

  const handleSelectPack = (id: PackId) => {
    toast({
      title: t("settings.appearance.packs.updatedTitle"),
      description: t("settings.appearance.packs.updatedBody", {
        name: t(`settings.appearance.packs.items.${id}.name`),
      }),
      tone: "success",
    });
  };

  const handleSelectLocale = (code: Locale) => {
    if (code === locale) return;
    setLocale(code);
    toast({
      title: translateNow("settings.appearance.language.updatedTitle"),
      description: translateNow("settings.appearance.language.updatedBody", { language: LOCALES[code].nativeLabel }),
      tone: "success",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("settings.appearance.title")}
        description={t("settings.appearance.description", { count: paletteCount })}
      />

      {/* Design Pack */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">{t("settings.appearance.packs.title")}</CardTitle>
          <p className="text-xs text-muted-foreground mt-0.5">{t("settings.appearance.packs.description")}</p>
        </CardHeader>
        <CardContent>
          <PackGrid onSelect={handleSelectPack} />
        </CardContent>
      </Card>

      {/* Language & Direction */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">{t("settings.appearance.language.title")}</CardTitle>
          <p className="text-xs text-muted-foreground mt-0.5">{t("settings.appearance.language.description")}</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 max-w-md">
            {(Object.keys(LOCALES) as Locale[]).map((code) => {
              const info = LOCALES[code];
              const isSelected = locale === code;
              return (
                <button
                  key={code}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectLocale(code)}
                  className={optionClass(isSelected)}
                >
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-xl" aria-hidden>
                    {info.flag}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold" lang={code} dir={info.dir}>
                      {info.nativeLabel}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {info.label} · {t(`settings.appearance.language.${info.dir}`)}
                    </p>
                  </div>
                  {isSelected && (
                    <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3 stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Theme Mode Switcher */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">{t("settings.appearance.mode.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 max-w-md">
            <button
              type="button"
              aria-pressed={mode === "light"}
              onClick={() => setMode("light")}
              className={optionClass(mode === "light")}
            >
              <div className="flex size-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
                <Sun className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">{t("settings.appearance.mode.light")}</p>
                <p className="text-xs text-muted-foreground">{t("settings.appearance.mode.lightDescription")}</p>
              </div>
            </button>

            <button
              type="button"
              aria-pressed={mode === "dark"}
              onClick={() => setMode("dark")}
              className={optionClass(mode === "dark")}
            >
              <div className="flex size-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                <Moon className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">{t("settings.appearance.mode.dark")}</p>
                <p className="text-xs text-muted-foreground">{t("settings.appearance.mode.darkDescription")}</p>
              </div>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Color Palettes */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-base font-semibold">
              {t("settings.appearance.palettes.title", { count: paletteCount })}
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">{t("settings.appearance.palettes.description")}</p>
          </div>
          <Badge variant="secondary">{t("settings.appearance.palettes.count", { count: paletteCount })}</Badge>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 pt-2">
            {PALETTES.map((p) => {
              const isSelected = palette === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectPalette(p.id)}
                  className={`group relative flex flex-col justify-between rounded-xl border p-3.5 text-start transition-all ${
                    isSelected
                      ? "border-primary bg-primary/5 ring-2 ring-primary shadow-sm"
                      : "border-border/70 hover:border-primary/50 hover:bg-muted/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {/* Swatches */}
                      <span
                        className="size-5 rounded-full shadow-inner ring-1 ring-black/10"
                        style={{ backgroundColor: p.primaryColor }}
                      />
                      <span
                        className="size-4 -ms-2 rounded-full shadow-inner ring-1 ring-black/10"
                        style={{ backgroundColor: p.accentColor }}
                      />
                    </div>
                    {isSelected && (
                      <div className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="size-3 stroke-[3]" />
                      </div>
                    )}
                  </div>

                  <div className="mt-3">
                    <p className="text-xs font-bold text-foreground">
                      {t(`settings.appearance.palettes.items.${p.id}.name`)}
                    </p>
                    <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                      {t(`settings.appearance.palettes.items.${p.id}.description`)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <TypographySettings />

      {/* Live Preview Component Showcase */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">{t("settings.appearance.preview.title")}</CardTitle>
          <p className="text-xs text-muted-foreground mt-0.5">{t("settings.appearance.preview.description")}</p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-3">
            <Button>{t("settings.appearance.preview.primaryButton")}</Button>
            <Button variant="secondary">{t("settings.appearance.preview.secondaryButton")}</Button>
            <Button variant="outline">{t("settings.appearance.preview.outlineButton")}</Button>
            <Badge>{t("settings.appearance.preview.primaryBadge")}</Badge>
            <Badge variant="secondary">{t("settings.appearance.preview.secondary")}</Badge>
            <Badge variant="outline">{t("settings.appearance.preview.outline")}</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
