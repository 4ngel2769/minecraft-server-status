import { writable } from 'svelte/store';

export type ToastKind = 'info' | 'success' | 'error';

export interface Toast {
  id: number;
  title: string;
  message?: string;
  kind: ToastKind;
}

let nextId = 0;

export const toasts = writable<Toast[]>([]);

export function toast(title: string, message?: string, kind: ToastKind = 'info'): void {
  const id = ++nextId;
  toasts.update((items) => [...items, { id, title, message, kind }].slice(-4));
  if (typeof window !== 'undefined') {
    window.setTimeout(() => dismiss(id), 4500);
  }
}

export function dismiss(id: number): void {
  toasts.update((items) => items.filter((item) => item.id !== id));
}
