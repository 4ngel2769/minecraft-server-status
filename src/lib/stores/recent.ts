import { browser } from '$app/environment';
import { writable } from 'svelte/store';
import type { RecentCheck } from '$lib/types';

const KEY = 'blockwatch:recent';

function read(): RecentCheck[] {
  if (!browser) return [];
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(value) ? (value as RecentCheck[]).slice(0, 8) : [];
  } catch {
    return [];
  }
}

export const recent = writable<RecentCheck[]>(read());

if (browser) {
  recent.subscribe((value) => localStorage.setItem(KEY, JSON.stringify(value)));
}

export function recordRecent(check: Omit<RecentCheck, 'at'>): void {
  recent.update((items) =>
    [{ ...check, at: Date.now() }, ...items.filter((item) => item.slug !== check.slug)].slice(0, 8)
  );
}

export function clearRecent(): void {
  recent.set([]);
}
