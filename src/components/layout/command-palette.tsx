import * as React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CornerDownLeft, Plus, Search } from "lucide-react";
import { useUIStore } from "@/store/ui.store";
import { cn } from "@/lib/utils";
import { translate, useI18n, type TFunction } from "@/i18n";
import { NAV_SECTIONS, QUICK_ACTIONS } from "./nav-config";

interface PaletteEntry {
  id: string;
  label: string;
  group: string;
  to: string;
  icon: React.ReactNode;
  haystack: string;
}

/** English labels stay searchable in every locale. */
function buildEntries(t: TFunction): PaletteEntry[] {
  const words = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(" ").toLowerCase();
  return [
    ...QUICK_ACTIONS.map((a) => ({
      id: `action:${a.to}`,
      label: t(a.labelKey),
      group: t("layout.quickActions.title"),
      to: a.to,
      icon: <Plus />,
      haystack: words(t(a.labelKey), translate("en", a.labelKey), ...(a.keywords ?? [])),
    })),
    ...NAV_SECTIONS.flatMap((section) =>
      section.items.map((item) => ({
        id: `nav:${item.to}`,
        label: t(item.labelKey),
        group: t(section.labelKey),
        to: item.to,
        icon: <item.icon />,
        haystack: words(
          t(item.labelKey),
          t(section.labelKey),
          translate("en", item.labelKey),
          ...(item.keywords ?? []),
        ),
      })),
    ),
  ];
}

export function CommandPalette() {
  const { commandPaletteOpen: open, setCommandPaletteOpen: setOpen } = useUIStore();
  const { t } = useI18n();
  const entries = React.useMemo(() => buildEntries(t), [t]);
  const navigate = useNavigate();
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!useUIStore.getState().commandPaletteOpen);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [setOpen]);

  React.useEffect(() => {
    if (!open) return;
    setQuery("");
    setActiveIndex(0);
    document.body.style.overflow = "hidden";
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      cancelAnimationFrame(id);
      document.body.style.overflow = "";
    };
  }, [open]);

  const results = React.useMemo(() => {
    const q = query.trim();
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return entries;
    const matches = entries.filter((e) => terms.every((term) => e.haystack.includes(term)));
    // Always offer a full-text search across records as the last option.
    const searchAll: PaletteEntry = {
      id: "search:all",
      label: t("pages.search.paletteAll", { query: q }),
      group: t("pages.search.title"),
      to: `/search?q=${encodeURIComponent(q)}`,
      icon: <Search />,
      haystack: "",
    };
    return [...matches, searchAll];
  }, [query, entries, t]);

  React.useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  if (!open) return null;

  const select = (entry: PaletteEntry | undefined) => {
    if (!entry) return;
    setOpen(false);
    navigate(entry.to);
  };

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      select(results[activeIndex]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  let lastGroup = "";

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center p-2 pt-[10vh] sm:p-4 sm:pt-[15vh]">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("layout.commandPalette.label")}
        className="relative w-full max-w-xl overflow-hidden rounded-xl border bg-popover shadow-overlay animate-fade-in"
      >
        <div className="flex items-center gap-2 border-b px-4">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onInputKey}
            placeholder={t("layout.commandPalette.placeholder")}
            className="h-12 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-sm"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-palette-list"
            aria-activedescendant={results[activeIndex]?.id}
          />
          <kbd className="hidden rounded border bg-muted px-1.5 font-mono text-[10px] sm:inline">ESC</kbd>
        </div>

        <ul
          id="command-palette-list"
          ref={listRef}
          role="listbox"
          className="scrollbar-slim max-h-[min(60vh,420px)] overflow-y-auto p-2"
        >
          {results.length === 0 && (
            <li className="px-3 py-10 text-center text-sm text-muted-foreground">
              {t("layout.commandPalette.noResults", { query })}
            </li>
          )}
          {results.map((entry, index) => {
            const showGroup = entry.group !== lastGroup;
            lastGroup = entry.group;
            return (
              <React.Fragment key={entry.id}>
                {showGroup && (
                  <li className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    {entry.group}
                  </li>
                )}
                <li
                  id={entry.id}
                  role="option"
                  aria-selected={index === activeIndex}
                  data-index={index}
                  onMouseMove={() => setActiveIndex(index)}
                  onClick={() => select(entry)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-sm",
                    index === activeIndex ? "bg-accent text-accent-foreground" : "text-foreground",
                  )}
                >
                  <span className="text-muted-foreground [&_svg]:size-4">{entry.icon}</span>
                  <span className="flex-1 truncate">{entry.label}</span>
                  {index === activeIndex && (
                    <ArrowRight className="size-3.5 text-muted-foreground" />
                  )}
                </li>
              </React.Fragment>
            );
          })}
        </ul>

        <div className="hidden items-center gap-4 border-t px-4 py-2 text-[11px] text-muted-foreground sm:flex">
          <span className="flex items-center gap-1">
            <kbd className="rounded border bg-muted px-1 font-mono">↑</kbd>
            <kbd className="rounded border bg-muted px-1 font-mono">↓</kbd>
            {t("layout.commandPalette.navigate")}
          </span>
          <span className="flex items-center gap-1">
            <CornerDownLeft className="size-3" /> {t("layout.commandPalette.open")}
          </span>
        </div>
      </div>
    </div>
  );
}
