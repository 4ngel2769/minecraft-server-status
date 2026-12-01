import { serverConfig } from './config';

type Bucket = Map<string, number[]>;
const globalForLimit = globalThis as unknown as { blockwatchLimit?: Bucket };
const buckets = (globalForLimit.blockwatchLimit ??= new Map<string, number[]>());

interface LimitResult {
  allowed: boolean;
  remainingSeconds: number;
  reason?: 'cooldown' | 'minute' | 'hour';
}

function hit(key: string, windowMs: number, max: number): LimitResult {
  const now = Date.now();
  const stored = (buckets.get(key) ?? []).filter((time) => now - time < windowMs);

  if (stored.length >= max) {
    const retryAfter = Math.ceil((stored[0] + windowMs - now) / 1000);
    buckets.set(key, stored);
    return { allowed: false, remainingSeconds: Math.max(retryAfter, 1) };
  }

  stored.push(now);
  buckets.set(key, stored);
  return { allowed: true, remainingSeconds: 0 };
}

/** Cooldown per IP+host, plus minute and hour ceilings per IP. */
export function checkRateLimit(ip: string, host: string): LimitResult {
  const { cooldownSeconds, perMinute, perHour } = serverConfig.rateLimit;

  const cooldown = hit(`cooldown:${ip}:${host.toLowerCase()}`, cooldownSeconds * 1000, 1);
  if (!cooldown.allowed) return { ...cooldown, reason: 'cooldown' };

  const minute = hit(`minute:${ip}`, 60_000, perMinute);
  if (!minute.allowed) return { ...minute, reason: 'minute' };

  const hour = hit(`hour:${ip}`, 3_600_000, perHour);
  if (!hour.allowed) return { ...hour, reason: 'hour' };

  return { allowed: true, remainingSeconds: 0 };
}

export function clientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return headers.get('x-real-ip')?.trim() || 'local';
}
