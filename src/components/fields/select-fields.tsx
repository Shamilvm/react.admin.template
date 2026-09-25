import * as React from "react";
import { Check, ChevronsUpDown, Search, X } from "lucide-react";
import { Popover } from "@/components/ui/popover";
import { t } from "@/i18n";
import { cn } from "@/lib/utils";
import { fieldShellClasses } from "./text-fields";
import type { ChoiceOption } from "./choice-fields";

const triggerClasses = cn(
  fieldShellClasses,
  "min-h-9 h-auto cursor-pointer items-center gap-2 px-3 text-start text-base outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm",
);

/** Search box + keyboard-navigable option list shared by Combobox and MultiSelect. */
function OptionList({
  options,
  isSelected,
  onPick,
  emptyText = t("fields.components.select.noResults"),
}: {
  options: ChoiceOption[];
  isSelected: (value: string) => boolean;
  onPick: (value: string) => void;
  emptyText?: string;
}) {
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const listRef = React.useRef<HTMLDivElement>(null);
  const q = query.trim().toLowerCase();
  const visible = options.filter(
    (o) => !q || o.label.toLowerCase().includes(q) || o.description?.toLowerCase().includes(q),
  );

  React.useEffect(() => setActive(0), [query]);
  React.useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  return (
    <div>
      <div className="relative mb-1">
        <Search className="pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("fields.components.select.search")}
          aria-label={t("fields.components.select.searchOptions")}
          className="h-8 w-full rounded-sm bg-muted/60 ps-8 pe-2 text-base outline-none placeholder:text-muted-foreground sm:text-sm"
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(visible.length - 1, a + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(0, a - 1));
            } else if (e.key === "Enter") {
              e.preventDefault();
              const opt = visible[active];
              if (opt && !opt.disabled) onPick(opt.value);
            }
          }}
        />
      </div>
      <div ref={listRef} role="listbox" className="max-h-60 overflow-y-auto">
        {visible.map((opt, i) => {
          const selected = isSelected(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              role="option"
              data-index={i}
              aria-selected={selected}
              disabled={opt.disabled}
              onMouseEnter={() => setActive(i)}
              onClick={() => onPick(opt.value)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-sm px-2 py-2 text-start text-sm disabled:opacity-40 sm:py-1.5",
                i === active && "bg-accent",
              )}
            >
              {opt.icon && <span className="text-muted-foreground [&_svg]:size-4">{opt.icon}</span>}
              <span className="min-w-0 flex-1">
                <span className="block truncate">{opt.label}</span>
                {opt.description && <span className="block truncate text-xs text-muted-foreground">{opt.description}</span>}
              </span>
              <Check className={cn("size-4 shrink-0 text-primary", !selected && "invisible")} />
            </button>
          );
        })}
        {visible.length === 0 && <p className="px-2 py-4 text-center text-xs text-muted-foreground">{emptyText}</p>}
      </div>
    </div>
  );
}

// ─── Combobox (searchable single select) ─────────────────────────────

export interface ComboboxProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: ChoiceOption[];
  placeholder?: string;
  invalid?: boolean;
  disabled?: boolean;
  clearable?: boolean;
}

export function Combobox({
  id,
  value,
  onChange,
  options,
  placeholder = t("fields.components.select.placeholder"),
  invalid,
  disabled,
  clearable,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLButtonElement>(null);
  const selected = options.find((o) => o.value === value);

  return (
    <div className="relative">
      <button
        ref={ref}
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={invalid || undefined}
        className={cn(triggerClasses, invalid && "border-destructive", disabled && "cursor-not-allowed opacity-50")}
      >
        {selected?.icon && <span className="text-muted-foreground [&_svg]:size-4">{selected.icon}</span>}
        <span className={cn("flex-1 truncate", !selected && "text-muted-foreground")}>{selected?.label ?? placeholder}</span>
        {!(clearable && selected) && <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />}
      </button>
      {clearable && selected && !disabled && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
          aria-label={t("fields.components.select.clearSelection")}
        >
          <X className="size-3.5" />
        </button>
      )}
      <Popover open={open} onOpenChange={setOpen} anchorRef={ref} matchAnchorWidth className="min-w-56 p-1.5">
        <OptionList
          options={options}
          isSelected={(v) => v === value}
          onPick={(v) => {
            onChange(v);
            setOpen(false);
            ref.current?.focus();
          }}
        />
      </Popover>
    </div>
  );
}

// ─── Multi-select with chips ─────────────────────────────────────────

export interface MultiSelectProps {
  id?: string;
  value: string[];
  onChange: (value: string[]) => void;
  options: ChoiceOption[];
  placeholder?: string;
  invalid?: boolean;
  disabled?: boolean;
  maxVisible?: number;
}

export function MultiSelect({
  id,
  value,
  onChange,
  options,
  placeholder = t("fields.components.select.placeholder"),
  invalid,
  disabled,
  maxVisible = 3,
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const selected = value.map((v) => options.find((o) => o.value === v) ?? { value: v, label: v });
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);

  return (
    <>
      <div
        ref={ref}
        id={id}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={invalid || undefined}
        aria-disabled={disabled || undefined}
        onClick={() => !disabled && setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " " || e.key === "ArrowDown")) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={cn(triggerClasses, "py-1", invalid && "border-destructive", disabled && "cursor-not-allowed opacity-50")}
      >
        <div className="flex min-w-0 flex-1 flex-wrap gap-1">
          {selected.length === 0 && <span className="py-0.5 text-muted-foreground">{placeholder}</span>}
          {selected.slice(0, maxVisible).map((opt) => (
            <span key={opt.value} className="inline-flex items-center gap-1 rounded bg-secondary py-0.5 ps-2 pe-1 text-xs font-medium">
              {opt.label}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(opt.value);
                }}
                className="rounded-sm p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
                aria-label={t("fields.components.select.remove", { label: opt.label })}
              >
                <X className="size-3" />
              </button>
            </span>
          ))}
          {selected.length > maxVisible && (
            <span className="rounded bg-secondary px-2 py-0.5 text-xs font-medium">
              {t("fields.components.select.more", { count: selected.length - maxVisible })}
            </span>
          )}
        </div>
        {selected.length > 0 && !disabled && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange([]);
            }}
            className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
            aria-label={t("common.actions.clearAll")}
          >
            <X className="size-3.5" />
          </button>
        )}
        <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
      </div>
      <Popover open={open} onOpenChange={setOpen} anchorRef={ref} matchAnchorWidth className="min-w-56 p-1.5">
        <OptionList options={options} isSelected={(v) => value.includes(v)} onPick={toggle} />
        <div className="-mx-1.5 mt-1 flex justify-between border-t px-2 pt-1.5">
          <button
            type="button"
            className="text-xs font-medium text-primary hover:underline"
            onClick={() => onChange(options.filter((o) => !o.disabled).map((o) => o.value))}
          >
            {t("common.actions.selectAll")}
          </button>
          <button
            type="button"
            className="text-xs font-medium text-muted-foreground hover:text-foreground disabled:opacity-40"
            disabled={value.length === 0}
            onClick={() => onChange([])}
          >
            {t("common.actions.clear")}
          </button>
        </div>
      </Popover>
    </>
  );
}

// ─── Tags (free text chips) ──────────────────────────────────────────

export interface TagsInputProps {
  id?: string;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  max?: number;
  invalid?: boolean;
  disabled?: boolean;
}

export function TagsInput({
  id,
  value,
  onChange,
  placeholder = t("fields.components.tags.placeholder"),
  max,
  invalid,
  disabled,
}: TagsInputProps) {
  const [draft, setDraft] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const full = max !== undefined && value.length >= max;

  const add = (raw: string) => {
    const incoming = raw
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
    if (!incoming.length) return;
    const next = Array.from(new Set([...value, ...incoming]));
    onChange(max !== undefined ? next.slice(0, max) : next);
    setDraft("");
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className={cn(triggerClasses, "cursor-text flex-wrap py-1", invalid && "border-destructive", disabled && "opacity-50")}
    >
      {value.map((tag) => (
        <span key={tag} className="inline-flex items-center gap-1 rounded bg-primary/10 py-0.5 ps-2 pe-1 text-xs font-medium text-primary">
          {tag}
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange(value.filter((other) => other !== tag))}
            className="rounded-sm p-0.5 hover:bg-primary/15"
            aria-label={t("fields.components.tags.remove", { tag })}
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        id={id}
        value={draft}
        disabled={disabled || full}
        placeholder={full ? t("fields.components.tags.max", { count: max ?? 0 }) : value.length ? "" : placeholder}
        aria-invalid={invalid || undefined}
        onChange={(e) => {
          const v = e.target.value;
          if (v.includes(",")) add(v);
          else setDraft(v);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add(draft);
          } else if (e.key === "Backspace" && !draft && value.length) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={() => add(draft)}
        onPaste={(e) => {
          const text = e.clipboardData.getData("text");
          if (text.includes(",") || text.includes("\n")) {
            e.preventDefault();
            add(text.replace(/\n/g, ","));
          }
        }}
        className="min-w-24 flex-1 bg-transparent py-0.5 outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}
