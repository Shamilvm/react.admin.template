import type { FilterFn, RowData } from "@tanstack/react-table";

export type Breakpoint = "sm" | "md" | "lg" | "xl";

export interface FilterOption {
  label: string;
  value: string;
}

export type ColumnFilterConfig =
  | { type: "text"; placeholder?: string }
  /** `toolbar: true` also shows a quick-filter button in the table toolbar. */
  | { type: "select"; options?: FilterOption[]; toolbar?: boolean }
  | { type: "number"; format?: (value: number) => string; step?: number }
  | { type: "date" };

export type NumberRange = [number | undefined, number | undefined];
export type DateRange = [string | undefined, string | undefined];

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    label?: string;
    filter?: ColumnFilterConfig;
    /** Column starts hidden below this breakpoint (users can still show it). */
    hideBelow?: Breakpoint;
    defaultHidden?: boolean;
    align?: "left" | "right";
    headerClassName?: string;
    cellClassName?: string;
    exportValue?: (row: TData) => unknown;
  }

  interface FilterFns {
    text: FilterFn<unknown>;
    multiSelect: FilterFn<unknown>;
    numberRange: FilterFn<unknown>;
    dateRange: FilterFn<unknown>;
  }
}
