import * as React from "react";
import type { Column } from "@tanstack/react-table";
import { ChevronDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverSeparator } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { t } from "@/i18n";
import { columnLabel } from "./column-header";
import { ColumnFilterEditor, describeFilter } from "./filters";
import type { NumberRange } from "./types";

const fieldClasses =
  "h-8 w-full rounded-md border border-input bg-card px-2 text-base font-normal text-foreground shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-xs";

function ClearButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute end-1 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
      aria-label={label}
    >
      <X className="size-3" />
    </button>
  );
}

/** Compact filter control rendered in the filter row under the table header. */
export function InlineColumnFilter<TData>({ column }: { column: Column<TData, unknown> }) {
  const config = column.columnDef.meta?.filter;
  if (!config) return null;
  if (config.type === "text") return <InlineTextFilter column={column} placeholder={config.placeholder} />;
  if (config.type === "number") return <InlineNumberFilter column={column} step={config.step} />;
  return <InlinePopoverFilter column={column} placeholder={config.type === "date" ? t("table.filter.anyDate") : t("table.filter.all")} />;
}

function InlineTextFilter<TData>({ column, placeholder }: { column: Column<TData, unknown>; placeholder?: string }) {
  const value = (column.getFilterValue() as string | undefined) ?? "";
  const label = columnLabel(column);
  return (
    <div className="relative min-w-28">
      <input
        type="text"
        value={value}
        onChange={(e) => column.setFilterValue(e.target.value || undefined)}
        placeholder={placeholder ?? t("table.filter.filterPlaceholder")}
        aria-label={t("table.filter.filterColumn", { column: label })}
        className={cn(fieldClasses, value && "pe-7")}
      />
      {value && <ClearButton onClick={() => column.setFilterValue(undefined)} label={t("table.filter.clearColumn", { column: label })} />}
    </div>
  );
}

function InlineNumberFilter<TData>({ column, step }: { column: Column<TData, unknown>; step?: number }) {
  const [min, max] = (column.getFilterValue() as NumberRange | undefined) ?? [undefined, undefined];
  const [facetMin, facetMax] = column.getFacetedMinMaxValues() ?? [];
  const label = columnLabel(column);
  const parse = (v: string) => (v === "" ? undefined : Number(v));

  return (
    <div className="flex min-w-36 items-center gap-1">
      <input
        type="number"
        inputMode="decimal"
        step={step ?? "any"}
        value={min ?? ""}
        onChange={(e) => column.setFilterValue([parse(e.target.value), max])}
        placeholder={facetMin !== undefined ? `${t("table.filter.min")} ${facetMin}` : t("table.filter.min")}
        aria-label={t("table.filter.minimum", { column: label })}
        className={cn(fieldClasses, "min-w-0 px-1.5")}
      />
      <span className="text-muted-foreground">–</span>
      <input
        type="number"
        inputMode="decimal"
        step={step ?? "any"}
        value={max ?? ""}
        onChange={(e) => column.setFilterValue([min, parse(e.target.value)])}
        placeholder={facetMax !== undefined ? `${t("table.filter.max")} ${facetMax}` : t("table.filter.max")}
        aria-label={t("table.filter.maximum", { column: label })}
        className={cn(fieldClasses, "min-w-0 px-1.5")}
      />
    </div>
  );
}

function InlinePopoverFilter<TData>({ column, placeholder }: { column: Column<TData, unknown>; placeholder: string }) {
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const label = columnLabel(column);
  const filtered = column.getIsFiltered();
  const summary = describeFilter(column);

  return (
    <div className="relative min-w-32">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t("table.filter.filterColumn", { column: label })}
        className={cn(fieldClasses, "flex items-center gap-1 pe-7 text-start hover:bg-accent", filtered && "border-primary/50")}
      >
        <span className={cn("flex-1 truncate capitalize", !filtered && "text-muted-foreground")}>
          {summary || placeholder}
        </span>
      </button>
      {filtered ? (
        <ClearButton onClick={() => column.setFilterValue(undefined)} label={t("table.filter.clearColumn", { column: label })} />
      ) : (
        <ChevronDown className="pointer-events-none absolute end-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
      )}

      <Popover
        open={open}
        onOpenChange={setOpen}
        anchorRef={triggerRef}
        className="w-60 p-1.5 normal-case tracking-normal"
        aria-label={t("table.filter.filterColumn", { column: label })}
      >
        <ColumnFilterEditor column={column} />
        <PopoverSeparator />
        <div className="flex justify-between gap-2 p-0.5">
          <Button variant="ghost" size="sm" disabled={!filtered} onClick={() => column.setFilterValue(undefined)}>
            {t("common.actions.clear")}
          </Button>
          <Button size="sm" onClick={() => setOpen(false)}>
            {t("common.actions.done")}
          </Button>
        </div>
      </Popover>
    </div>
  );
}
