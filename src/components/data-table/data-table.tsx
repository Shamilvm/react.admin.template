import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  getFacetedMinMaxValues,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type Column,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnPinningState,
  type PaginationState,
  type Row,
  type RowSelectionState,
  type SortingState,
  type Updater,
  type VisibilityState,
} from "@tanstack/react-table";
import { Download, ListFilter, Search, SearchX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { useMediaQuery } from "@/hooks/use-media-query";
import { usePersistentState } from "@/hooks/use-persistent-state";
import { downloadCsv } from "@/lib/csv";
import { t } from "@/i18n";
import { cn } from "@/lib/utils";
import { DataTableColumnHeader, columnLabel } from "./column-header";
import { FILTER_FN_BY_TYPE, filterFns } from "./filters";
import { InlineColumnFilter } from "./inline-filter";
import { DataTableActiveFilters, DataTableFacetedFilter, DataTableViewOptions, type Density } from "./toolbar";
import type { Breakpoint } from "./types";

export interface DataTableEmptyState {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  getRowId?: (row: TData) => string;
  isLoading?: boolean;
  isFetching?: boolean;
  /** Persists column visibility, order, pinning, density and page size in localStorage. */
  storageKey?: string;
  searchPlaceholder?: string;
  enableRowSelection?: boolean;
  bulkActions?: (rows: TData[], clearSelection: () => void) => React.ReactNode;
  /** Extra controls rendered at the end of the end-aligned toolbar. */
  toolbarActions?: React.ReactNode;
  /** Enables the CSV export button. */
  exportFilename?: string;
  emptyState?: DataTableEmptyState;
  initialSorting?: SortingState;
  /** Filters applied on first render, e.g. from a URL param. Select filters take a string array. */
  initialColumnFilters?: ColumnFiltersState;
  pageSizeOptions?: number[];
  /** Plural noun for the result count, e.g. "users". */
  /** Full count phrase, e.g. `(n) => t("users.list.count", { count: n })`. */
  resultLabel?: (count: number) => string;
  className?: string;
}

interface TablePrefs {
  visibility: VisibilityState;
  pinning: ColumnPinningState;
  order: string[];
  density: Density;
  pageSize: number;
  showFilters: boolean;
}

const SELECT_COLUMN_ID = "select";
const ACTIONS_COLUMN_ID = "actions";
const SKELETON_ROWS = 6;

const resolve = <T,>(updater: Updater<T>, prev: T): T =>
  typeof updater === "function" ? (updater as (old: T) => T)(prev) : updater;

function IndeterminateCheckbox({
  indeterminate,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { indeterminate?: boolean }) {
  const ref = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!indeterminate && !props.checked;
  }, [indeterminate, props.checked]);
  return <Checkbox ref={ref} className="mt-0" {...props} />;
}

function useBreakpoints(): Record<Breakpoint, boolean> {
  const sm = useMediaQuery("(min-width: 640px)");
  const md = useMediaQuery("(min-width: 768px)");
  const lg = useMediaQuery("(min-width: 1024px)");
  const xl = useMediaQuery("(min-width: 1280px)");
  return { sm, md, lg, xl };
}

export function DataTable<TData>({
  columns,
  data,
  getRowId,
  isLoading,
  isFetching,
  storageKey,
  searchPlaceholder = t("table.search"),
  enableRowSelection,
  bulkActions,
  toolbarActions,
  exportFilename,
  emptyState,
  initialSorting = [],
  initialColumnFilters,
  pageSizeOptions = [10, 20, 50, 100],
  resultLabel = (count) => t("table.results", { count }),
  className,
}: DataTableProps<TData>) {
  const tableColumns = React.useMemo<ColumnDef<TData>[]>(() => {
    const mapped = columns.map((col) => {
      const filter = col.meta?.filter;
      return filter && !col.filterFn ? { ...col, filterFn: FILTER_FN_BY_TYPE[filter.type] } : col;
    });
    if (!enableRowSelection) return mapped;
    const select: ColumnDef<TData> = {
      id: SELECT_COLUMN_ID,
      meta: { label: t("common.actions.selectAll"), headerClassName: "w-10 pe-0", cellClassName: "w-10 pe-0" },
      enableSorting: false,
      enableHiding: false,
      enablePinning: false,
      enableGlobalFilter: false,
      header: ({ table }) => (
        <IndeterminateCheckbox
          checked={table.getIsAllPageRowsSelected()}
          indeterminate={table.getIsSomePageRowsSelected()}
          onChange={(e) => table.toggleAllPageRowsSelected(e.target.checked)}
          aria-label={t("table.selectAllOnPage")}
        />
      ),
      cell: ({ row }) => (
        <IndeterminateCheckbox
          checked={row.getIsSelected()}
          disabled={!row.getCanSelect()}
          onChange={row.getToggleSelectedHandler()}
          aria-label={t("table.selectRow")}
        />
      ),
    };
    return [select, ...mapped];
  }, [columns, enableRowSelection]);

  const hasActions = columns.some((c) => c.id === ACTIONS_COLUMN_ID);
  const defaultPrefs = React.useMemo<TablePrefs>(
    () => ({
      visibility: {},
      pinning: {
        left: enableRowSelection ? [SELECT_COLUMN_ID] : [],
        right: hasActions ? [ACTIONS_COLUMN_ID] : [],
      },
      order: [],
      density: "comfortable",
      pageSize: pageSizeOptions[0] ?? 10,
      showFilters: false,
    }),
    [enableRowSelection, hasActions, pageSizeOptions],
  );
  const [prefs, setPrefs] = usePersistentState<TablePrefs>(storageKey && `table:${storageKey}`, defaultPrefs);
  const updatePrefs = React.useCallback(
    (patch: Partial<TablePrefs>) => setPrefs((p) => ({ ...p, ...patch })),
    [setPrefs],
  );

  // Columns flagged with `hideBelow` / `defaultHidden` follow the viewport until the user overrides them.
  const breakpoints = useBreakpoints();
  const autoVisibility = React.useMemo(() => {
    const vis: VisibilityState = {};
    for (const col of tableColumns) {
      const id = col.id ?? ("accessorKey" in col ? String(col.accessorKey) : undefined);
      if (!id) continue;
      if (col.meta?.defaultHidden) vis[id] = false;
      else if (col.meta?.hideBelow) vis[id] = breakpoints[col.meta.hideBelow];
    }
    return vis;
  }, [tableColumns, breakpoints]);
  const columnVisibility = React.useMemo(
    () => ({ ...autoVisibility, ...prefs.visibility }),
    [autoVisibility, prefs.visibility],
  );

  const [sorting, setSorting] = React.useState<SortingState>(initialSorting);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(initialColumnFilters ?? []);
  const [globalFilter, setGlobalFilter] = React.useState("");
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [pageIndex, setPageIndex] = React.useState(0);
  const pagination: PaginationState = { pageIndex, pageSize: prefs.pageSize };

  const table = useReactTable({
    data,
    columns: tableColumns,
    getRowId,
    filterFns,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      rowSelection,
      pagination,
      columnVisibility,
      columnPinning: prefs.pinning,
      columnOrder: prefs.order,
    },
    enableRowSelection: !!enableRowSelection,
    autoResetPageIndex: false,
    globalFilterFn: "includesString",
    onSortingChange: (u) => {
      setSorting(u);
      setPageIndex(0);
    },
    onColumnFiltersChange: (u) => {
      setColumnFilters(u);
      setPageIndex(0);
    },
    onGlobalFilterChange: (u) => {
      setGlobalFilter(u);
      setPageIndex(0);
    },
    onRowSelectionChange: setRowSelection,
    onPaginationChange: (u) => {
      const next = resolve(u, pagination);
      setPageIndex(next.pageIndex);
      if (next.pageSize !== prefs.pageSize) updatePrefs({ pageSize: next.pageSize });
    },
    onColumnVisibilityChange: (u) => {
      const next = resolve(u, columnVisibility);
      const overrides: VisibilityState = {};
      for (const [id, visible] of Object.entries(next)) {
        if (visible !== (autoVisibility[id] ?? true)) overrides[id] = visible;
      }
      updatePrefs({ visibility: overrides });
    },
    onColumnPinningChange: (u) => updatePrefs({ pinning: resolve(u, prefs.pinning) }),
    onColumnOrderChange: (u) => updatePrefs({ order: resolve(u, prefs.order) }),
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues(),
  });

  const pageCount = table.getPageCount();
  React.useEffect(() => {
    if (pageCount > 0 && pageIndex > pageCount - 1) setPageIndex(pageCount - 1);
  }, [pageCount, pageIndex]);

  // ----- Sticky pinned columns -----
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const tableRef = React.useRef<HTMLTableElement>(null);
  const headerCells = React.useRef(new Map<string, HTMLTableCellElement>());
  const [offsets, setOffsets] = React.useState<Record<string, number>>({});
  const [edges, setEdges] = React.useState({ left: false, right: false });

  const leftHeaders = table.getLeftHeaderGroups()[0]?.headers ?? [];
  const centerHeaders = table.getCenterHeaderGroups()[0]?.headers ?? [];
  const rightHeaders = table.getRightHeaderGroups()[0]?.headers ?? [];
  const pinnedKey = [...leftHeaders.map((h) => h.id), "|", ...rightHeaders.map((h) => h.id)].join(",");

  const measure = React.useCallback(() => {
    const next: Record<string, number> = {};
    let acc = 0;
    for (const id of table.getState().columnPinning.left ?? []) {
      next[id] = acc;
      acc += headerCells.current.get(id)?.offsetWidth ?? 0;
    }
    acc = 0;
    for (const id of [...(table.getState().columnPinning.right ?? [])].reverse()) {
      next[id] = acc;
      acc += headerCells.current.get(id)?.offsetWidth ?? 0;
    }
    setOffsets((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));

    const el = scrollRef.current;
    if (el) {
      // scrollLeft is negative when scrolling in RTL, so measure distance from the start edge.
      const fromStart = Math.abs(el.scrollLeft);
      const left = fromStart > 0;
      const right = fromStart + el.clientWidth < el.scrollWidth - 1;
      setEdges((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
    }
  }, [table]);

  React.useLayoutEffect(() => {
    measure();
  }, [measure, pinnedKey, columnVisibility, prefs.density, prefs.showFilters, data]);
  React.useEffect(() => {
    const el = scrollRef.current;
    const tableEl = tableRef.current;
    if (!el || !tableEl) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(tableEl);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [measure]);

  const pinnedCellProps = (column: Column<TData, unknown>) => {
    const pinned = column.getIsPinned();
    if (!pinned) return { className: "", style: undefined };
    const isEdge =
      pinned === "left" ? column.getIsLastColumn("left") && edges.left : column.getIsFirstColumn("right") && edges.right;
    return {
      style:
        pinned === "left"
          ? { insetInlineStart: offsets[column.id] ?? 0 }
          : { insetInlineEnd: offsets[column.id] ?? 0 },
      className: cn(
        "sticky z-10 bg-card before:pointer-events-none before:absolute before:inset-0 before:-z-10",
        isEdge &&
          (pinned === "left"
            ? "after:pointer-events-none after:absolute after:inset-y-0 after:-end-3 after:w-3 after:border-s after:bg-gradient-to-r rtl:after:bg-gradient-to-l after:from-foreground/[0.06] after:to-transparent"
            : "after:pointer-events-none after:absolute after:inset-y-0 after:-start-3 after:w-3 after:border-e after:bg-gradient-to-l rtl:after:bg-gradient-to-r after:from-foreground/[0.06] after:to-transparent"),
      ),
    };
  };

  // ----- Derived UI state -----
  const compact = prefs.density === "compact";
  const headers = [...leftHeaders, ...centerHeaders, ...rightHeaders];
  const visibleColumnCount = headers.length || 1;
  const filteredRows = table.getFilteredRowModel().rows;
  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const isFiltered = columnFilters.length > 0 || globalFilter.length > 0;
  const hasColumnFilters = columns.some((c) => c.meta?.filter);
  const toolbarFilters = table
    .getAllLeafColumns()
    .filter((c) => c.columnDef.meta?.filter?.type === "select" && c.columnDef.meta.filter.toolbar);

  const clearSelection = () => setRowSelection({});
  const resetFilters = () => {
    setColumnFilters([]);
    setGlobalFilter("");
    setPageIndex(0);
  };
  const resetView = () => {
    setPrefs(defaultPrefs);
    setSorting(initialSorting);
  };

  const handleExport = () => {
    if (!exportFilename) return;
    const rows: Row<TData>[] = selectedRows.length ? selectedRows : table.getPrePaginationRowModel().rows;
    const exportColumns = table
      .getVisibleLeafColumns()
      .filter((c) => c.id !== SELECT_COLUMN_ID && c.id !== ACTIONS_COLUMN_ID)
      .filter((c) => c.accessorFn || c.columnDef.meta?.exportValue)
      .map((c) => ({
        header: columnLabel(c),
        value: (row: Row<TData>) => {
          const exportValue = c.columnDef.meta?.exportValue;
          return exportValue ? exportValue(row.original) : row.getValue(c.id);
        },
      }));
    downloadCsv(`${exportFilename}-${new Date().toISOString().slice(0, 10)}`, rows, exportColumns);
  };

  return (
    <Card className={cn("overflow-hidden", className)}>
      {/* Toolbar: context on the left, search / filters / view controls on the right. */}
      <div className="flex flex-col gap-2 border-b p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4">
        <div className="order-last flex min-h-9 shrink-0 items-center gap-2 sm:order-none">
          {selectedRows.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-primary/10 px-2 py-1 text-xs font-semibold text-primary tabular-nums">
                {t("table.selected", { count: selectedRows.length })}
              </span>
              <Button variant="ghost" size="sm" onClick={clearSelection}>
                {t("common.actions.clear")}
              </Button>
              {bulkActions?.(
                selectedRows.map((r) => r.original),
                clearSelection,
              )}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground" aria-live="polite">
              {isLoading ? (
                <Skeleton className="h-4 w-24" />
              ) : (
                <>
                  <span className="font-semibold text-foreground tabular-nums">{resultLabel(filteredRows.length)}</span>
                  {isFiltered && <span className="tabular-nums"> {t("table.ofTotal", { total: data.length })}</span>}
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">
          <div className="w-full sm:w-56 lg:w-64">
            <Input
              type="search"
              startIcon={<Search />}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              value={globalFilter}
              onChange={(e) => table.setGlobalFilter(e.target.value)}
              className="h-9"
            />
          </div>
          {toolbarFilters.map((column) => (
            <DataTableFacetedFilter key={column.id} column={column} />
          ))}
          {isFiltered && (
            <Button variant="ghost" size="sm" className="h-9 px-2.5" onClick={resetFilters}>
              {t("table.reset")}
              <X className="size-3.5" />
            </Button>
          )}
          <div className="ms-auto flex items-center gap-2 sm:ms-0">
            {hasColumnFilters && (
              <Button
                variant="outline"
                size="sm"
                className={cn("h-9 px-2.5", prefs.showFilters && "border-primary/50 bg-primary/5 text-primary")}
                onClick={() => updatePrefs({ showFilters: !prefs.showFilters })}
                aria-pressed={prefs.showFilters}
                aria-label={prefs.showFilters ? t("table.hideFilters") : t("table.showFilters")}
              >
                <ListFilter className="size-3.5" />
                <span className="hidden sm:inline">{t("table.filters")}</span>
                {columnFilters.length > 0 && (
                  <span className="rounded bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground tabular-nums">
                    {columnFilters.length}
                  </span>
                )}
              </Button>
            )}
            <DataTableViewOptions
              table={table}
              density={prefs.density}
              onDensityChange={(density) => updatePrefs({ density })}
              onReset={resetView}
            />
            {exportFilename && (
              <Button
                variant="outline"
                size="sm"
                className="h-9 px-2.5"
                onClick={handleExport}
                disabled={isLoading || filteredRows.length === 0}
                aria-label={selectedRows.length ? t("table.exportSelectedRows") : t("table.exportRows")}
              >
                <Download className="size-3.5" />
                <span className="hidden sm:inline">{selectedRows.length ? t("table.exportSelected") : t("table.export")}</span>
              </Button>
            )}
            {toolbarActions}
          </div>
        </div>
      </div>

      <DataTableActiveFilters table={table} onClearAll={() => setColumnFilters([])} />

      <div ref={scrollRef} className="scrollbar-slim relative w-full overflow-x-auto overscroll-x-contain">
        <table ref={tableRef} className="w-full caption-bottom text-sm">
          <thead className="border-b">
            <tr>
              {headers.map((header) => {
                const meta = header.column.columnDef.meta;
                const pin = pinnedCellProps(header.column);
                const def = header.column.columnDef.header;
                return (
                  <th
                    key={header.id}
                    ref={(el) => {
                      if (el) headerCells.current.set(header.column.id, el);
                      else headerCells.current.delete(header.column.id);
                    }}
                    colSpan={header.colSpan}
                    style={pin.style}
                    aria-sort={
                      header.column.getIsSorted() === "asc"
                        ? "ascending"
                        : header.column.getIsSorted() === "desc"
                          ? "descending"
                          : undefined
                    }
                    className={cn(
                      "group/th whitespace-nowrap px-3 text-start align-middle text-xs font-semibold text-muted-foreground",
                      compact ? "h-9" : "h-10",
                      meta?.align === "right" && "text-end",
                      pin.className,
                      meta?.headerClassName,
                    )}
                  >
                    {header.isPlaceholder ? null : typeof def === "function" ? (
                      flexRender(def, header.getContext())
                    ) : (
                      <DataTableColumnHeader column={header.column} table={table} />
                    )}
                  </th>
                );
              })}
            </tr>
            {prefs.showFilters && (
              <tr className="border-t bg-muted/30">
                {headers.map((header) => {
                  const pin = pinnedCellProps(header.column);
                  return (
                    <th
                      key={header.id}
                      style={pin.style}
                      className={cn(
                        "px-2 py-2 text-start align-middle font-normal",
                        pin.className,
                        pin.className && "before:bg-muted/30",
                      )}
                    >
                      {header.column.getCanFilter() && <InlineColumnFilter column={header.column} />}
                    </th>
                  );
                })}
              </tr>
            )}
          </thead>
          <tbody className={cn("transition-opacity [&_tr:last-child]:border-0", isFetching && !isLoading && "opacity-60")}>
            {isLoading ? (
              Array.from({ length: SKELETON_ROWS }).map((_, i) => (
                <tr key={i} className="border-b">
                  {headers.map((header) => (
                    <td key={header.id} className={cn("px-3", compact ? "py-2" : "py-3.5")}>
                      <Skeleton className={cn("h-4", header.column.id === SELECT_COLUMN_ID ? "w-4" : "w-full max-w-32")} />
                    </td>
                  ))}
                </tr>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={visibleColumnCount}>
                  {data.length === 0 && emptyState ? (
                    <EmptyState {...emptyState} className="py-14" />
                  ) : (
                    <EmptyState
                      icon={<SearchX />}
                      title={t("table.noMatchTitle")}
                      description={t("table.noMatchBody")}
                      action={
                        isFiltered && (
                          <Button variant="outline" size="sm" onClick={resetFilters}>
                            {t("table.clearFilters")}
                          </Button>
                        )
                      }
                      className="py-14"
                    />
                  )}
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  data-selected={row.getIsSelected()}
                  className="group/row border-b transition-colors hover:bg-muted/50 data-[selected=true]:bg-accent"
                >
                  {[...row.getLeftVisibleCells(), ...row.getCenterVisibleCells(), ...row.getRightVisibleCells()].map(
                    (cell) => {
                      const meta = cell.column.columnDef.meta;
                      const pin = pinnedCellProps(cell.column);
                      return (
                        <td
                          key={cell.id}
                          style={pin.style}
                          className={cn(
                            "px-3 align-middle",
                            compact ? "py-1.5" : "py-2.5",
                            meta?.align === "right" && "text-end",
                            pin.className,
                            pin.className &&
                              "group-hover/row:before:bg-muted/50 group-data-[selected=true]/row:before:bg-accent",
                            meta?.cellClassName,
                          )}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      );
                    },
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!isLoading && filteredRows.length > 0 && (
        <Pagination
          page={pageIndex + 1}
          pageSize={prefs.pageSize}
          total={filteredRows.length}
          onPageChange={(p) => table.setPageIndex(p - 1)}
          onPageSizeChange={(size) => {
            updatePrefs({ pageSize: size });
            setPageIndex(0);
          }}
          pageSizeOptions={pageSizeOptions}
        />
      )}
    </Card>
  );
}
