/**
 * localStorage utility layer.
 *
 * This is the app's persistence layer — it behaves like a lightweight local
 * database. Every CRUD flow in the app routes through these helpers so data
 * survives reloads and stays in sync across components/tabs.
 *
 * All functions are SSR-safe (they no-op / return fallbacks when `window` is
 * undefined) and emit a change event so React hooks can re-render.
 */

const PREFIX = "crm";

/** Central registry of storage keys. Namespaced to avoid collisions. */
export const KEYS = {
  customers: `${PREFIX}:customers`,
  leads: `${PREFIX}:leads`,
  deals: `${PREFIX}:deals`,
  tasks: `${PREFIX}:tasks`,
  events: `${PREFIX}:events`,
  team: `${PREFIX}:team`,
  documents: `${PREFIX}:documents`,
  folders: `${PREFIX}:folders`,
  conversations: `${PREFIX}:conversations`,
  messages: `${PREFIX}:messages`,
  notifications: `${PREFIX}:notifications`,
  activities: `${PREFIX}:activities`,
  notes: `${PREFIX}:notes`,
  settings: `${PREFIX}:settings`,
  profile: `${PREFIX}:profile`,
  recentSearches: `${PREFIX}:recent-searches`,
  seeded: `${PREFIX}:seeded-v1`,
  sidebarCollapsed: `${PREFIX}:sidebar-collapsed`,
  tableDensity: `${PREFIX}:table-density`,
} as const;

export type StorageKey = (typeof KEYS)[keyof typeof KEYS] | (string & {});

const isBrowser = typeof window !== "undefined";

/* ------------------------------------------------------------------ *
 * Change notification (pub/sub) so hooks re-render on writes.
 * ------------------------------------------------------------------ */
type Listener = (key: string) => void;
const listeners = new Set<Listener>();

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emit(key: string) {
  for (const l of listeners) l(key);
  // Cross-tab sync fires the native `storage` event automatically; we also
  // dispatch a custom event so same-tab writes notify other listeners.
  if (isBrowser) {
    window.dispatchEvent(new CustomEvent("crm:storage", { detail: { key } }));
  }
}

/* ------------------------------------------------------------------ *
 * Primitive string operations
 * ------------------------------------------------------------------ */
export function getItem(key: StorageKey): string | null {
  if (!isBrowser) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function setItem(key: StorageKey, value: string): void {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(key, value);
    emit(key);
  } catch (e) {
    console.error(`[storage] setItem failed for ${key}`, e);
  }
}

export function removeItem(key: StorageKey): void {
  if (!isBrowser) return;
  try {
    window.localStorage.removeItem(key);
    emit(key);
  } catch (e) {
    console.error(`[storage] removeItem failed for ${key}`, e);
  }
}

/** Clear a single key (alias of removeItem, per the requested API surface). */
export function clearItem(key: StorageKey): void {
  removeItem(key);
}

/** Wipe every key owned by this app (keeps unrelated localStorage intact). */
export function clearAll(): void {
  if (!isBrowser) return;
  try {
    const toRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k?.startsWith(`${PREFIX}:`)) toRemove.push(k);
    }
    for (const k of toRemove) window.localStorage.removeItem(k);
    emit("*");
  } catch (e) {
    console.error("[storage] clearAll failed", e);
  }
}

/* ------------------------------------------------------------------ *
 * JSON operations
 * ------------------------------------------------------------------ */
export function getParsedItem<T>(key: StorageKey, fallback: T): T {
  const raw = getItem(key);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function setParsedItem<T>(key: StorageKey, value: T): void {
  setItem(key, JSON.stringify(value));
}

/** Read → transform → write in one step. */
export function updateItem<T>(
  key: StorageKey,
  updater: (current: T | null) => T,
): void {
  const current = getParsedItem<T | null>(key, null);
  setParsedItem(key, updater(current));
}

/** Shallow-merge a partial object into a stored object. */
export function mergeItem<T extends object>(
  key: StorageKey,
  patch: Partial<T>,
): void {
  const current = getParsedItem<T>(key, {} as T);
  setParsedItem(key, { ...current, ...patch });
}

/* ------------------------------------------------------------------ *
 * Collection (array) operations — the workhorses for CRUD
 * ------------------------------------------------------------------ */
type WithId = { id: string };

/** Append one item to the end of a stored array. */
export function appendItem<T>(key: StorageKey, item: T): T[] {
  const list = getParsedItem<T[]>(key, []);
  const next = [...list, item];
  setParsedItem(key, next);
  return next;
}

/** Prepend one item (useful for "most recent first" feeds). */
export function prependItem<T>(key: StorageKey, item: T): T[] {
  const list = getParsedItem<T[]>(key, []);
  const next = [item, ...list];
  setParsedItem(key, next);
  return next;
}

/** Replace an item matched by id with `patch` merged in. */
export function replaceItemById<T extends WithId>(
  key: StorageKey,
  id: string,
  patch: Partial<T>,
): T[] {
  const list = getParsedItem<T[]>(key, []);
  const next = list.map((it) => (it.id === id ? { ...it, ...patch } : it));
  setParsedItem(key, next);
  return next;
}

/** Remove an item matched by id. */
export function deleteItemById<T extends WithId>(
  key: StorageKey,
  id: string,
): T[] {
  const list = getParsedItem<T[]>(key, []);
  const next = list.filter((it) => it.id !== id);
  setParsedItem(key, next);
  return next;
}

/** Remove several items by id (bulk delete). */
export function deleteItemsByIds<T extends WithId>(
  key: StorageKey,
  ids: string[],
): T[] {
  const set = new Set(ids);
  const list = getParsedItem<T[]>(key, []);
  const next = list.filter((it) => !set.has(it.id));
  setParsedItem(key, next);
  return next;
}

/**
 * Toggle a boolean-ish status field on an item. Works for boolean fields
 * (flips true/false) or a two-value string field (pass `on`/`off`).
 */
export function toggleItemStatus<T extends WithId>(
  key: StorageKey,
  id: string,
  field: keyof T,
  values?: [T[keyof T], T[keyof T]],
): T[] {
  const list = getParsedItem<T[]>(key, []);
  const next = list.map((it) => {
    if (it.id !== id) return it;
    const current = it[field];
    if (values) {
      return { ...it, [field]: current === values[0] ? values[1] : values[0] };
    }
    return { ...it, [field]: !current };
  });
  setParsedItem(key, next);
  return next;
}

/** Find one item by id. */
export function findItemById<T extends WithId>(
  key: StorageKey,
  id: string,
): T | undefined {
  return getParsedItem<T[]>(key, []).find((it) => it.id === id);
}
