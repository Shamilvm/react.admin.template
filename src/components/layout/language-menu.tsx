import * as React from "react";
import { useNavigate } from "react-router-dom";
import { Check, ChevronDown, Settings2 } from "lucide-react";
import { Popover } from "@/components/ui/popover";
import { LOCALES, useI18n, type Locale } from "@/i18n";
import { cn } from "@/lib/utils";

function Glyph({ code, active, className }: { code: Locale; active?: boolean; className?: string }) {
  return (
    <span
      lang={code}
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-md font-semibold leading-none transition-colors",
        active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
        className,
      )}
    >
      {LOCALES[code].glyph}
    </span>
  );
}

/** Navbar language picker: native names, localised language names and layout direction. */
export function LanguageMenu() {
  const { locale, setLocale, t } = useI18n();
  const navigate = useNavigate();
  const [open, setOpen] = React.useState(false);
  const anchorRef = React.useRef<HTMLButtonElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);

  const names = React.useMemo(() => new Intl.DisplayNames([LOCALES[locale].intl], { type: "language" }), [locale]);
  const codes = Object.keys(LOCALES) as Locale[];

  React.useEffect(() => {
    if (open) listRef.current?.querySelector<HTMLButtonElement>("[aria-checked='true']")?.focus();
  }, [open]);

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [...(listRef.current?.querySelectorAll<HTMLButtonElement>("[role='menuitemradio']") ?? [])];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  };

  const choose = (code: Locale) => {
    setOpen(false);
    if (code !== locale) setLocale(code);
  };

  return (
    <>
      <button
        ref={anchorRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("common.language.change")}
        className={cn(
          "flex h-9 items-center gap-1.5 rounded-md px-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-8",
          open && "bg-accent text-foreground",
        )}
      >
        <Glyph code={locale} active className="size-6 text-[11px] sm:size-5 sm:text-[10px]" />
        <span lang={locale} className="hidden xl:inline">
          {LOCALES[locale].nativeLabel}
        </span>
        <ChevronDown className={cn("hidden size-3.5 transition-transform sm:block", open && "rotate-180")} />
      </button>

      <Popover
        open={open}
        onOpenChange={setOpen}
        anchorRef={anchorRef}
        align="end"
        className="w-72 p-1.5"
        aria-label={t("common.language.label")}
      >
        <div className="px-2.5 pb-2 pt-1.5">
          <p className="text-sm font-semibold">{t("common.language.label")}</p>
          <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{t("settings.appearance.language.description")}</p>
        </div>

        <div ref={listRef} role="menu" onKeyDown={onListKey} className="space-y-0.5">
          {codes.map((code) => {
            const info = LOCALES[code];
            const active = code === locale;
            return (
              <button
                key={code}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => choose(code)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active ? "bg-primary/[0.07]" : "hover:bg-accent",
                )}
              >
                <Glyph code={code} active={active} className="size-9 text-sm" />
                <span className="min-w-0 flex-1">
                  <span className={cn("block truncate text-sm font-medium", active && "text-primary")}>
                    <bdi lang={code} dir={info.dir}>
                      {info.nativeLabel}
                    </bdi>
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {names.of(code) ?? info.label} · {t(`settings.appearance.language.${info.dir}`)}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                    active ? "border-primary bg-primary text-primary-foreground" : "border-input",
                  )}
                >
                  {active && <Check className="size-3 stroke-[3]" />}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-1.5 border-t pt-1.5">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate("/settings/appearance");
            }}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <Settings2 className="size-3.5" />
            {t("layout.navbar.appearanceSettings")}
          </button>
        </div>
      </Popover>
    </>
  );
}
