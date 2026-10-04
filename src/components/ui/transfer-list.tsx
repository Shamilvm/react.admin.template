import TransferListBase, { type FetchFn, type TransferItem, type TransferListProps } from "@veeyem/react-transfer-list";
import { cn } from "@/lib/utils";
import "./transfer-list.css";

export type { TransferItem, TransferListProps, FilterConfig, FilterOption, FetchFn } from "@veeyem/react-transfer-list";
export { defaultFetchFn } from "@veeyem/react-transfer-list";

/**
 * Dual-list picker (@veeyem/react-transfer-list) restyled with the app tokens,
 * so it follows the palette, dark mode, design pack and RTL. Use it for any
 * "pick a subset" job: members, permissions, recipients, products, columns…
 *
 * `remoteUrl`, `fetchFn`, `filters` and `onChange` must keep a stable identity
 * (module constant, useMemo or useCallback): the list refetches when they
 * change. `value` is only read on mount; remount with a `key` to reset it.
 */
function TransferList({ className, ...props }: TransferListProps) {
  return <TransferListBase {...props} className={cn("app-transfer-list", className)} />;
}

/** True when a filter value (scalar or array) contains `candidate`. */
export const inValues = (value: unknown, candidate: unknown) =>
  (Array.isArray(value) ? value : [value]).map(String).includes(String(candidate));

export interface LocalFetchOptions<T> {
  toItem: (row: T) => TransferItem;
  /** Text the search box matches against. Defaults to the item text. */
  searchText?: (row: T) => string;
  /** One matcher per filter key; keys without a matcher are ignored. */
  filters?: Record<string, (row: T, value: unknown) => boolean>;
  /** Simulated latency in ms, to show the loading state. */
  delay?: number;
}

/**
 * Builds a `fetchFn` that searches and filters an in-memory array, so local
 * data gets the same search + filter panel as an API. Call it outside render
 * (or in useMemo) to keep the function stable.
 */
export function createLocalFetch<T>(rows: readonly T[], { toItem, searchText, filters = {}, delay = 0 }: LocalFetchOptions<T>): FetchFn {
  return async (_url, { search, filter = [] }) => {
    if (delay) await new Promise((r) => setTimeout(r, delay));
    const q = search?.trim().toLocaleLowerCase();
    const applied = filter.flatMap((f) => Object.entries(f)).filter(([key]) => filters[key]);
    return rows
      .filter((row) => {
        if (q && !(searchText?.(row) ?? toItem(row).text).toLocaleLowerCase().includes(q)) return false;
        return applied.every(([key, value]) => filters[key](row, value));
      })
      .map(toItem);
  };
}

export { TransferList };
