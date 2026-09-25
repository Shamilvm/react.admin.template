import * as React from "react";
import type { Column, Table } from "@tanstack/react-table";
import { Check, CirclePlus, Pin, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverItem, PopoverLabel, PopoverSeparator } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { t } from "@/i18n";
import { columnLabel } from "./column-header";
import { ColumnFilterEditor, describeFilter, getFilterOptions } from "./filters";

export type Density = "comfortable" | "compact";

export function DataTableFacetedFilter<TData>({ column }: { column: Column<TData, unknown> }) {
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const label = columnLabel(column);
  const selected = (column.getFilterValue() as string[] | undefined) ?? [];
  const options = getFilterOptions(column);

  return (
    <>
      <Button
        ref={triggerRef}
        variant="outline"
        size="sm"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn("h-9 border-dashed px-2.5", selected.length > 0 && "border-solid")}
      >
        <CirclePlus className="size-3.5" />
        {label}
        {selected.length > 0 && (
          <>
            <span className="mx-0.5 h-4 w-px bg-border" />
            {selected.length > 2 ? (
              <span className="rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium">
                {t("table.filter.selectedCount", { count: selected.length })}
              </span>
            ) : (
              selected.map((v) => (
                <span key={v} className="rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium capitalize">
                  {options.find((o) => o.value === v)?.label ?? v}
                </span>
              ))
            )}
          </>
        )}
      </Button>
      <Popover open={open} onOpenChange={setOpen} anchorRef={triggerRef} align="end" className="w-60 p-1.5">
        <ColumnFilterEditor column={column} />
        {selected.length > 0 && (
          <>
            <PopoverSeparator />
            <PopoverItem className="justify-center text-center" onClick={() => column.setFilterValue(undefined)}>
              {t("table.column.clearFilter")}
            </PopoverItem>
          </>
        )}
      </Popover>
    </>
  );
}

interface ViewOptionsProps<TData> {
  table: Table<TData>;
  density: Density;
  onDensityChange: (density: Density) => void;
  onReset: () => void;
}

export function DataTableViewOptions<TData>({ table, density, onDensityChange, onReset }: ViewOptionsProps<TData>) {
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const hideable = table.getAllLeafColumns().filter((c) => c.getCanHide());
  const hiddenCount = hideable.filter((c) => !c.getIsVisible()).length;

  return (
    <>
      <Button
        ref={triggerRef}
        variant="outline"
        size="sm"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t("table.viewOptions")}
        className="h-9 px-2.5"
      >
        <SlidersHorizontal className="size-3.5" />
        <span className="hidden sm:inline">{t("table.view")}</span>
        {hiddenCount > 0 && (
          <span className="rounded bg-secondary px-1.5 text-[11px] font-medium tabular-nums">{t("table.hiddenCount", { count: hiddenCount })}</span>
        )}
      </Button>
      <Popover open={open} onOpenChange={setOpen} anchorRef={triggerRef} align="end" className="w-56">
        <PopoverLabel>{t("table.density")}</PopoverLabel>
        <div className="grid grid-cols-2 gap-1 px-1 pb-1">
          {(["comfortable", "compact"] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onDensityChange(d)}
              aria-pressed={density === d}
              className={cn(
                "rounded-sm border px-2 py-1.5 text-xs capitalize transition-colors hover:bg-accent",
                density === d ? "border-primary bg-primary/5 font-medium text-primary" : "border-transparent",
              )}
            >
              {t(`table.${d}`)}
            </button>
          ))}
        </div>
        <PopoverSeparator />
        <div className="flex items-center justify-between pe-1">
          <PopoverLabel>{t("table.columns")}</PopoverLabel>
          <button
            type="button"
            className="text-[11px] font-medium text-primary hover:underline disabled:opacity-40 disabled:no-underline"
            disabled={hiddenCount === 0}
            onClick={() => hideable.forEach((c) => c.toggleVisibility(true))}
          >
            {t("table.showAll")}
          </button>
        </div>
        {hideable.map((column) => {
          const visible = column.getIsVisible();
          return (
            <PopoverItem
              key={column.id}
              role="menuitemcheckbox"
              aria-checked={visible}
              onClick={() => column.toggleVisibility(!visible)}
              icon={
                <span
                  className={cn(
                    "flex size-4 items-center justify-center rounded border border-input",
                    visible && "border-primary bg-primary text-primary-foreground",
                  )}
                >
                  {visible && <Check className="!size-3" strokeWidth={3} />}
                </span>
              }
              trailing={column.getIsPinned() ? <Pin /> : undefined}
            >
              {columnLabel(column)}
            </PopoverItem>
          );
        })}
        <PopoverSeparator />
        <PopoverItem
          icon={<RotateCcw />}
          onClick={() => {
            onReset();
            setOpen(false);
          }}
        >
          {t("table.resetView")}
        </PopoverItem>
      </Popover>
    </>
  );
}

export function DataTableActiveFilters<TData>({ table, onClearAll }: { table: Table<TData>; onClearAll: () => void }) {
  const filtered = table.getAllLeafColumns().filter((c) => c.getIsFiltered());
  if (filtered.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5 border-b bg-muted/30 px-3 py-2 sm:px-4">
      <span className="me-auto text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{t("table.activeFilters")}</span>
      {filtered.map((column) => (
        <span
          key={column.id}
          className="inline-flex max-w-full items-center gap-1 rounded-full border bg-card py-0.5 ps-2.5 pe-1 text-xs"
        >
          <span className="text-muted-foreground">{columnLabel(column)}:</span>
          <span className="truncate font-medium capitalize">{describeFilter(column)}</span>
          <button
            type="button"
            onClick={() => column.setFilterValue(undefined)}
            className="rounded-full p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
            aria-label={t("table.removeFilter", { column: columnLabel(column) })}
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={onClearAll}>
        {t("common.actions.clearAll")}
      </Button>
    </div>
  );
}
