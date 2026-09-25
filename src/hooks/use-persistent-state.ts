import * as React from "react";

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * useState backed by localStorage. Plain-object values are shallow-merged over
 * `initial`, so newly added keys get their defaults. Pass `undefined` as the key
 * to disable persistence.
 */
export function usePersistentState<T>(key: string | undefined, initial: T) {
  const [state, setState] = React.useState<T>(() => {
    if (!key) return initial;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return initial;
      const parsed = JSON.parse(raw) as T;
      return isPlainObject(initial) && isPlainObject(parsed) ? ({ ...initial, ...parsed } as T) : parsed;
    } catch {
      return initial;
    }
  });

  React.useEffect(() => {
    if (!key) return;
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Storage may be full or unavailable (private mode); persistence is best-effort.
    }
  }, [key, state]);

  return [state, setState] as const;
}
