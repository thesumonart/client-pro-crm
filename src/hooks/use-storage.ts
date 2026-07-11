"use client";

import { useCallback, useEffect, useState } from "react";
import { ensureSeeded } from "@/lib/db";
import {
  appendItem,
  deleteItemById,
  deleteItemsByIds,
  getParsedItem,
  prependItem,
  replaceItemById,
  type StorageKey,
  setParsedItem,
  subscribe,
  toggleItemStatus,
} from "@/lib/storage";

type WithId = { id: string };

/**
 * Reactive access to a localStorage-backed collection. Returns the current
 * array plus memoized CRUD helpers. Re-renders whenever the underlying key
 * changes — including writes from other components or browser tabs.
 */
export function useCollection<T extends WithId>(key: StorageKey) {
  const [data, setData] = useState<T[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    ensureSeeded();
    const load = () => setData(getParsedItem<T[]>(key, []));
    load();
    setHydrated(true);

    const unsub = subscribe((changed) => {
      if (changed === key || changed === "*") load();
    });
    const onStorage = (e: StorageEvent) => {
      if (e.key === key || e.key === null) load();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      unsub();
      window.removeEventListener("storage", onStorage);
    };
  }, [key]);

  const create = useCallback((item: T) => prependItem(key, item), [key]);
  const append = useCallback((item: T) => appendItem(key, item), [key]);
  const update = useCallback(
    (id: string, patch: Partial<T>) => replaceItemById<T>(key, id, patch),
    [key],
  );
  const remove = useCallback((id: string) => deleteItemById<T>(key, id), [key]);
  const removeMany = useCallback(
    (ids: string[]) => deleteItemsByIds<T>(key, ids),
    [key],
  );
  const toggle = useCallback(
    (id: string, field: keyof T, values?: [T[keyof T], T[keyof T]]) =>
      toggleItemStatus<T>(key, id, field, values),
    [key],
  );
  const replaceAll = useCallback(
    (items: T[]) => setParsedItem(key, items),
    [key],
  );

  return {
    data,
    hydrated,
    create,
    append,
    update,
    remove,
    removeMany,
    toggle,
    replaceAll,
  };
}

/** Reactive access to a single JSON value (settings, profile, flags…). */
export function useLocalValue<T>(key: StorageKey, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  const [hydrated, setHydrated] = useState(false);

  // `fallback` is intentionally excluded from deps — callers often pass a fresh
  // object literal each render, which would otherwise re-run this forever.
  // biome-ignore lint/correctness/useExhaustiveDependencies: see note above
  useEffect(() => {
    ensureSeeded();
    const load = () => setValue(getParsedItem<T>(key, fallback));
    load();
    setHydrated(true);

    const unsub = subscribe((changed) => {
      if (changed === key || changed === "*") load();
    });
    const onStorage = (e: StorageEvent) => {
      if (e.key === key || e.key === null) load();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      unsub();
      window.removeEventListener("storage", onStorage);
    };
  }, [key]);

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved =
          typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        setParsedItem(key, resolved);
        return resolved;
      });
    },
    [key],
  );

  const patch = useCallback(
    (partial: Partial<T>) => {
      setValue((prev) => {
        const resolved = { ...prev, ...partial } as T;
        setParsedItem(key, resolved);
        return resolved;
      });
    },
    [key],
  );

  return [value, set, { hydrated, patch }] as const;
}

/** True once the component has mounted on the client (avoids SSR mismatch). */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
