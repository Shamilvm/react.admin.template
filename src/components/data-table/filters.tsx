import * as React from "react";
import type { Column, FilterFn } from "@tanstack/react-table";
import { Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn, formatDate } from "@/lib/utils";
import { t } from "@/i18n";
import type { ColumnFilterConfig, DateRange, FilterOption, NumberRange } from "./types";

const text: FilterFn<unknown> = (row, id, value: string) =>
  String(row.getValue(id) ?? "").toLowerCase().includes(String(value).toLowerCase());
text.autoRemove = (v) => !v;

const multiSelect: FilterFn<unknown> = (row, id, value: string[]) =>
  !value?.length || value.includes(String(row.getValue(id)));
multiSelect.autoRemove = (v: string[] | undefined) => !v?.length;

const numberRange: FilterFn<unknown> = (row, id, [min, max]: NumberRange) => {
  const v = Number(row.getValue(id));
  return (min === undefined || v >= min) && (max === undefined || v <= max);
};
numberRange.autoRemove = (v: NumberRange | undefined) => !v || (v[0] === undefined && v[1] === undefined);

const dateRange: FilterFn<unknown> = (row, id, [from, to]: DateRange) => {
  const v = String(row.getValue(id) ?? "").slice(0, 10);
  return (!from || v >= from) && (!to || v <= to);
};
dateRange.autoRemove = (v: DateRange | undefined) => !v || (!v[0] && !v[1]);

export const filterFns = { text, multiSelect, numberRange, dateRange };

export const FILTER_FN_BY_TYPE = {
  text: "text",
  select: "multiSelect",
  number: "numberRange",
  date: "dateRange",
} as const satisfies Record<ColumnFilterConfig["type"], keyof typeof filterFns>;

export function getFilterOptions<TData>(column: Column<TData, unknown>): FilterOption[] {
  const config = column.columnDef.meta?.filter;
  if (config?.type === "select" && config.options) return config.options;
  return Array.from(column.getFacetedUniqueValues().keys())
    .map(String)
    .sort((a, b) => a.localeCompare(b))
    .map((v) => ({ label: v, value: v }));
}

const formatDateValue = (v: string) => formatDate(`${v}T00:00:00`, { month: "short", day: "numeric", year: "numeric" });

/** Short human-readable summary of a column's active filter, for chips and badges. */
export function describeFilter<TData>(column: Column<TData, unknown>): string {
  const config = column.columnDef.meta?.filter;
  const value = column.getFilterValue();
  if (!config || value === undefined) return "";

  switch (config.type) {
    case "text":
      return `“${String(value)}”`;
    case "select": {
      const options = getFilterOptions(column);
      const labels = (value as string[]).map((v) => options.find((o) => o.value === v)?.label ?? v);
      return labels.length > 2 ? `${labels.slice(0, 2).join(", ")} +${labels.length - 2}` : labels.join(", ");
    }
    case "number": {
      const [min, max] = value as NumberRange;
      const fmt = config.format ?? String;
      if (min !== undefined && max !== undefined) return `${fmt(min)} – ${fmt(max)}`;
      return min !== undefined ? `≥ ${fmt(min)}` : `≤ ${fmt(max as number)}`;
    }
    case "date": {
      const [from, to] = value as DateRange;
      if (from && to) return `${formatDateValue(from)} – ${formatDateValue(to)}`;
      return from
        ? t("table.filter.fromDate", { date: formatDateValue(from) })
        : t("table.filter.untilDate", { date: formatDateValue(to as string) });
    }
  }
}

export function ColumnFilterEditor<TData>({ column }: { column: Column<TData, unknown> }) {
  const config = column.columnDef.meta?.filter;
  if (!config) return null;

  switch (config.type) {
    case "text":
      return <TextFilter column={column} placeholder={config.placeholder} />;
    case "select":
      return <SelectFilter column={column} />;
    case "number":
      return <NumberFilter column={column} step={config.step} />;
    case "date":
      return <DateFilter column={column} />;
  }
}

function TextFilter<TData>({ column, placeholder }: { column: Column<TData, unknown>; placeholder?: string }) {
  return (
    <Input
      autoFocus
      className="h-9"
      placeholder={placeholder ?? t("table.filter.contains")}
      value={(column.getFilterValue() as string | undefined) ?? ""}
      onChange={(e) => column.setFilterValue(e.target.value || undefined)}
      aria-label={t("table.filter.filterColumn", { column: column.columnDef.meta?.label ?? column.id })}
    />
  );
}

function SelectFilter<TData>({ column }: { column: Column<TData, unknown> }) {
  const options = getFilterOptions(column);
  const selected = (column.getFilterValue() as string[] | undefined) ?? [];
  const counts = column.getFacetedUniqueValues();
  const [query, setQuery] = React.useState("");
  const visible = options.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()));

  const toggle = (value: string) => {
    const next = selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value];
    column.setFilterValue(next.length ? next : undefined);
  };

  return (
    <div className="space-y-1">
      {options.length > 7 && (
        <Input
          autoFocus
          className="mb-1 h-8"
          placeholder={t("table.filter.searchOptions")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      )}
      <div role="listbox" aria-multiselectable="true" className="max-h-64 overflow-y-auto">
        {visible.map((option) => {
          const isSelected = selected.includes(option.value);
          const count = counts.get(option.value) ?? 0;
          return (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => toggle(option.value)}
              className="flex w-full items-center gap-2.5 rounded-sm px-2 py-2 text-start text-sm hover:bg-accent sm:py-1.5"
            >
              <span
                className={cn(
                  "flex size-4 shrink-0 items-center justify-center rounded border border-input",
                  isSelected && "border-primary bg-primary text-primary-foreground",
                )}
              >
                {isSelected && <Check className="size-3" strokeWidth={3} />}
              </span>
              <span className="flex-1 truncate capitalize">{option.label}</span>
              <span className="font-mono text-[11px] text-muted-foreground">{count}</span>
            </button>
          );
        })}
        {visible.length === 0 && <p className="px-2 py-3 text-center text-xs text-muted-foreground">{t("table.filter.noOptions")}</p>}
      </div>
    </div>
  );
}

function NumberFilter<TData>({ column, step }: { column: Column<TData, unknown>; step?: number }) {
  const [min, max] = (column.getFilterValue() as NumberRange | undefined) ?? [undefined, undefined];
  const [facetMin, facetMax] = column.getFacetedMinMaxValues() ?? [];
  const parse = (v: string) => (v === "" ? undefined : Number(v));

  return (
    <div className="grid grid-cols-2 gap-2">
      <label className="space-y-1">
        <span className="text-[11px] font-medium text-muted-foreground">{t("table.filter.min")}</span>
        <Input
          autoFocus
          type="number"
          inputMode="decimal"
          step={step ?? "any"}
          className="h-9"
          placeholder={facetMin !== undefined ? String(facetMin) : t("table.filter.min")}
          value={min ?? ""}
          onChange={(e) => column.setFilterValue([parse(e.target.value), max])}
        />
      </label>
      <label className="space-y-1">
        <span className="text-[11px] font-medium text-muted-foreground">{t("table.filter.max")}</span>
        <Input
          type="number"
          inputMode="decimal"
          step={step ?? "any"}
          className="h-9"
          placeholder={facetMax !== undefined ? String(facetMax) : t("table.filter.max")}
          value={max ?? ""}
          onChange={(e) => column.setFilterValue([min, parse(e.target.value)])}
        />
      </label>
    </div>
  );
}

function DateFilter<TData>({ column }: { column: Column<TData, unknown> }) {
  const [from, to] = (column.getFilterValue() as DateRange | undefined) ?? [undefined, undefined];

  return (
    <div className="grid grid-cols-1 gap-2">
      <label className="space-y-1">
        <span className="text-[11px] font-medium text-muted-foreground">{t("table.filter.from")}</span>
        <Input
          type="date"
          className="h-9"
          value={from ?? ""}
          max={to}
          onChange={(e) => column.setFilterValue([e.target.value || undefined, to])}
        />
      </label>
      <label className="space-y-1">
        <span className="text-[11px] font-medium text-muted-foreground">{t("table.filter.to")}</span>
        <Input
          type="date"
          className="h-9"
          value={to ?? ""}
          min={from}
          onChange={(e) => column.setFilterValue([from, e.target.value || undefined])}
        />
      </label>
    </div>
  );
}
