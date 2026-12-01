import { publicConfig } from './config';

const KEY = 'blockwatch:cooldowns';

function read(): Record<string, number> {
  if (typeof localStorage === 'undefined') return {};
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function write(values: Record<string, number>): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(KEY, JSON.stringify(values));
}

/** Seconds left before the same host can be checked again. */
export function remainingCooldown(host: string): number {
  const until = read()[host.toLowerCase()];
  if (!until) return 0;
  return Math.max(0, Math.ceil((until - Date.now()) / 1000));
}

export function recordCheck(host: string, seconds = publicConfig.cooldownSeconds): void {
  const values = read();
  values[host.toLowerCase()] = Date.now() + seconds * 1000;
  write(values);
}

export function clearCooldowns(): void {
  write({});
}
