"use client";

import * as React from "react";

export interface SortState {
  key: string;
  dir: "asc" | "desc";
}

interface Options<T> {
  data: T[];
  /** Concatenated searchable text for a row. */
  searchText: (item: T) => string;
  /** Optional predicate applied before search (status/tag filters etc). */
  filter?: (item: T) => boolean;
  /** Comparators keyed by sort key. */
  sorters?: Record<string, (a: T, b: T) => number>;
  initialSort?: SortState;
  initialPageSize?: number;
}

/**
 * Generic client-side table engine: search → filter → sort → paginate, plus
 * row selection. Reused across every list view in the app.
 */
export function useDataTable<T extends { id: string }>({
  data,
  searchText,
  filter,
  sorters,
  initialSort,
  initialPageSize = 10,
}: Options<T>) {
  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState<SortState | null>(initialSort ?? null);
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(initialPageSize);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());

  // Reset to first page whenever the result set changes shape.
  // biome-ignore lint/correctness/useExhaustiveDependencies: these are the intended reset triggers
  React.useEffect(() => {
    setPage(1);
  }, [query, pageSize, data.length]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter((item) => {
      if (filter && !filter(item)) return false;
      if (q && !searchText(item).toLowerCase().includes(q)) return false;
      return true;
    });
  }, [data, query, filter, searchText]);

  const sorted = React.useMemo(() => {
    if (!sort || !sorters?.[sort.key]) return filtered;
    const cmp = sorters[sort.key];
    const arr = [...filtered].sort(cmp);
    return sort.dir === "desc" ? arr.reverse() : arr;
  }, [filtered, sort, sorters]);

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const rows = React.useMemo(
    () => sorted.slice((safePage - 1) * pageSize, safePage * pageSize),
    [sorted, safePage, pageSize],
  );

  const toggleSort = (key: string) => {
    setSort((prev) => {
      if (prev?.key !== key) return { key, dir: "asc" };
      if (prev.dir === "asc") return { key, dir: "desc" };
      return null; // third click clears
    });
  };
  const sortDirFor = (key: string): "asc" | "desc" | false =>
    sort?.key === key ? sort.dir : false;

  // Selection helpers operate over the currently-filtered set.
  const pageIds = rows.map((r) => r.id);
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selected.has(id));
  const somePageSelected = pageIds.some((id) => selected.has(id));

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleAllOnPage = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      for (const id of pageIds) {
        if (allPageSelected) next.delete(id);
        else next.add(id);
      }
      return next;
    });
  const clearSelection = () => setSelected(new Set());

  return {
    query,
    setQuery,
    sort,
    toggleSort,
    sortDirFor,
    page: safePage,
    setPage,
    pageSize,
    setPageSize,
    total,
    totalPages,
    rows,
    filtered: sorted,
    selected,
    selectedIds: [...selected],
    isSelected: (id: string) => selected.has(id),
    toggle,
    toggleAllOnPage,
    allPageSelected,
    somePageSelected,
    clearSelection,
  };
}
