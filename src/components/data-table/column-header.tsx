import * as React from "react";
import type { Column, Table } from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowLeft,
  ArrowLeftToLine,
  ArrowRight,
  ArrowRightToLine,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  EllipsisVertical,
  EyeOff,
  FilterX,
  ListFilter,
  PinOff,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverItem, PopoverLabel, PopoverSeparator } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { t } from "@/i18n";
import { ColumnFilterEditor } from "./filters";

interface DataTableColumnHeaderProps<TData> {
  column: Column<TData, unknown>;
  table: Table<TData>;
}

export function columnLabel<TData>(column: Column<TData, unknown>) {
  return column.columnDef.meta?.label ?? (typeof column.columnDef.header === "string" ? column.columnDef.header : column.id);
}

function moveColumn<TData>(table: Table<TData>, column: Column<TData, unknown>, direction: -1 | 1) {
  const pinned = column.getIsPinned();
  const siblings = table
    .getVisibleLeafColumns()
    .filter((c) => c.getIsPinned() === pinned)
    .map((c) => c.id);
  const index = siblings.indexOf(column.id);
  const target = siblings[index + direction];
  if (!target) return;

  const order = table.getAllLeafColumns().map((c) => c.id);
  const from = order.indexOf(column.id);
  const to = order.indexOf(target);
  order.splice(from, 1);
  order.splice(to, 0, column.id);
  table.setColumnOrder(order);
}

function canMove<TData>(table: Table<TData>, column: Column<TData, unknown>, direction: -1 | 1) {
  const pinned = column.getIsPinned();
  const siblings = table.getVisibleLeafColumns().filter((c) => c.getIsPinned() === pinned);
  const index = siblings.findIndex((c) => c.id === column.id);
  return index + direction >= 0 && index + direction < siblings.length;
}

export function DataTableColumnHeader<TData>({ column, table }: DataTableColumnHeaderProps<TData>) {
  const [open, setOpen] = React.useState(false);
  const [view, setView] = React.useState<"menu" | "filter">("menu");
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  const label = columnLabel(column);
  const meta = column.columnDef.meta;
  const sorted = column.getIsSorted();
  const filtered = column.getIsFiltered();
  const pinned = column.getIsPinned();
  const canSort = column.getCanSort();
  const canFilter = column.getCanFilter() && !!meta?.filter;
  const canPin = column.getCanPin();
  const canHide = column.getCanHide();

  const openMenu = (next: "menu" | "filter") => {
    setView(next);
    setOpen(true);
  };
  const close = () => setOpen(false);
  const run = (fn: () => void) => () => {
    fn();
    close();
  };

  const SortIcon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;

  return (
    <div className={cn("flex w-full items-center gap-0.5", meta?.align === "right" && "flex-row-reverse")}>
      {canSort ? (
        <button
          type="button"
          onClick={column.getToggleSortingHandler()}
          className={cn(
            "group/sort -mx-1.5 inline-flex min-w-0 items-center gap-1 rounded px-1.5 py-1 transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            (sorted || filtered) && "text-foreground",
          )}
          aria-label={t("table.column.sortBy", { column: label })}
        >
          <span className="truncate">{label}</span>
          <SortIcon
            className={cn(
              "size-3 shrink-0 transition-opacity",
              sorted ? "opacity-100" : "opacity-0 group-hover/sort:opacity-60 group-focus-visible/sort:opacity-60",
            )}
          />
        </button>
      ) : (
        <span className={cn("truncate", filtered && "text-foreground")}>{label}</span>
      )}

      {filtered && (
        <button
          type="button"
          onClick={() => openMenu("filter")}
          className="rounded p-0.5 text-primary hover:bg-accent"
          aria-label={t("table.column.editFilter", { column: label })}
        >
          <ListFilter className="size-3" />
        </button>
      )}

      {(canSort || canFilter || canPin || canHide) && (
        <Button
          ref={triggerRef}
          variant="ghost"
          size="icon-sm"
          onClick={() => (open ? close() : openMenu("menu"))}
          className={cn(
            "size-6 shrink-0 text-muted-foreground [&_svg]:size-3.5",
            open && "bg-accent text-foreground",
            meta?.align === "right" ? "me-auto" : "ms-auto",
          )}
          aria-label={t("table.column.options", { column: label })}
          aria-haspopup="menu"
          aria-expanded={open}
        >
          <EllipsisVertical />
        </Button>
      )}

      <Popover
        open={open}
        onOpenChange={setOpen}
        anchorRef={triggerRef}
        align={meta?.align === "right" ? "end" : "start"}
        className={cn("normal-case tracking-normal", view === "filter" ? "w-64 p-2" : "w-52")}
        aria-label={t("table.column.options", { column: label })}
      >
        {view === "filter" ? (
          <div className="space-y-2">
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                className="size-7"
                onClick={() => setView("menu")}
                aria-label={t("table.column.backToMenu")}
              >
                <ChevronLeft />
              </Button>
              <p className="flex-1 truncate text-xs font-semibold text-foreground">{t("table.column.filterTitle", { column: label })}</p>
              <Button variant="ghost" size="icon-sm" className="size-7" onClick={close} aria-label={t("common.actions.close")}>
                <X />
              </Button>
            </div>
            <ColumnFilterEditor column={column} />
            <div className="flex justify-between gap-2 pt-1">
              <Button
                variant="ghost"
                size="sm"
                disabled={!filtered}
                onClick={() => column.setFilterValue(undefined)}
              >
                {t("common.actions.clear")}
              </Button>
              <Button size="sm" onClick={close}>
                {t("common.actions.done")}
              </Button>
            </div>
          </div>
        ) : (
          <div role="menu">
            <PopoverLabel>{label}</PopoverLabel>
            {canSort && (
              <>
                <PopoverItem icon={<ArrowUp />} active={sorted === "asc"} onClick={run(() => column.toggleSorting(false))}>
                  {t("table.column.sortAsc")}
                </PopoverItem>
                <PopoverItem icon={<ArrowDown />} active={sorted === "desc"} onClick={run(() => column.toggleSorting(true))}>
                  {t("table.column.sortDesc")}
                </PopoverItem>
                {sorted && (
                  <PopoverItem icon={<X />} onClick={run(() => column.clearSorting())}>
                    {t("table.column.clearSort")}
                  </PopoverItem>
                )}
              </>
            )}

            {canFilter && (
              <>
                <PopoverSeparator />
                <PopoverItem icon={<ListFilter />} active={filtered} onClick={() => setView("filter")}>
                  {t("table.column.filter")}
                </PopoverItem>
                {filtered && (
                  <PopoverItem icon={<FilterX />} onClick={run(() => column.setFilterValue(undefined))}>
                    {t("table.column.clearFilter")}
                  </PopoverItem>
                )}
              </>
            )}

            {canPin && (
              <>
                <PopoverSeparator />
                {pinned !== "left" && (
                  <PopoverItem icon={<ArrowLeftToLine />} onClick={run(() => column.pin("left"))}>
                    {t("table.column.pinLeft")}
                  </PopoverItem>
                )}
                {pinned !== "right" && (
                  <PopoverItem icon={<ArrowRightToLine />} onClick={run(() => column.pin("right"))}>
                    {t("table.column.pinRight")}
                  </PopoverItem>
                )}
                {pinned && (
                  <PopoverItem icon={<PinOff />} onClick={run(() => column.pin(false))}>
                    {t("table.column.unpin")}
                  </PopoverItem>
                )}
              </>
            )}

            <PopoverSeparator />
            <PopoverItem
              icon={<ArrowLeft />}
              disabled={!canMove(table, column, -1)}
              onClick={() => moveColumn(table, column, -1)}
            >
              {t("table.column.moveLeft")}
            </PopoverItem>
            <PopoverItem
              icon={<ArrowRight />}
              disabled={!canMove(table, column, 1)}
              onClick={() => moveColumn(table, column, 1)}
            >
              {t("table.column.moveRight")}
            </PopoverItem>

            {canHide && (
              <>
                <PopoverSeparator />
                <PopoverItem icon={<EyeOff />} onClick={run(() => column.toggleVisibility(false))}>
                  {t("table.column.hide")}
                </PopoverItem>
              </>
            )}
          </div>
        )}
      </Popover>
    </div>
  );
}
