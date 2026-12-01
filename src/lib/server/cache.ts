interface Entry<T> {
  value: T;
  expires: number;
}

type Store = Map<string, Entry<unknown>>;
type Pending = Map<string, Promise<unknown>>;

const globals = globalThis as unknown as { blockwatchCache?: Store; blockwatchPending?: Pending };
const store: Store = (globals.blockwatchCache ??= new Map());
const pending: Pending = (globals.blockwatchPending ??= new Map());

export function getCached<T>(key: string): T | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (entry.expires <= Date.now()) {
    store.delete(key);
    return null;
  }
  return entry.value as T;
}

export function setCached<T>(key: string, value: T, ttlMs: number): void {
  store.set(key, { value, expires: Date.now() + ttlMs });
  if (store.size > 500) {
    for (const [storedKey, entry] of store) {
      if (entry.expires <= Date.now()) store.delete(storedKey);
    }
  }
}

/** Collapse simultaneous identical requests into a single upstream call. */
export function dedupe<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const existing = pending.get(key);
  if (existing) return existing as Promise<T>;

  const promise = fn().finally(() => pending.delete(key));
  pending.set(key, promise);
  return promise;
}

export function cacheStats() {
  return { entries: store.size, pending: pending.size };
}
