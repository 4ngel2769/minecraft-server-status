import { parseAddress } from './address';
import type { Edition } from './types';

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

const HOST_LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
const IPV4 = /^(?:\d{1,3}\.){3}\d{1,3}$/;

export function validateHostname(value: string): ValidationResult {
  const host = value.trim();
  if (!host) return { valid: false, error: 'Enter a server address.' };
  if (host.length > 253) return { valid: false, error: 'Address is too long (253 characters max).' };
  if (host.includes(' ')) return { valid: false, error: 'Address cannot contain spaces.' };

  if (host === 'localhost') return { valid: true };

  if (IPV4.test(host)) {
    const parts = host.split('.').map(Number);
    if (parts.every((part) => part >= 0 && part <= 255)) return { valid: true };
    return { valid: false, error: 'That IP address is not valid.' };
  }

  if (host.includes(':')) {
    // Bracketed IPv6 (bare IPv6 is handled by parseAddress before this point)
    if (/^[0-9a-f:]+$/i.test(host) && host.includes(':')) return { valid: true };
    return { valid: false, error: 'Enter IPv6 addresses inside brackets, e.g. [::1].' };
  }

  const labels = host.split('.');
  if (labels.length < 2 && !host.includes('.')) {
    // Single-label hostnames are valid within a LAN but useless publicly.
    return { valid: true };
  }
  if (!labels.every((label) => HOST_LABEL.test(label))) {
    return { valid: false, error: 'Use letters, numbers and hyphens in a domain name.' };
  }
  return { valid: true };
}

export function validatePort(port: number): ValidationResult {
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return { valid: false, error: 'Port must be a number between 1 and 65535.' };
  }
  return { valid: true };
}

export function validateAddress(input: string, edition: Edition = 'java'): ValidationResult {
  const parsed = parseAddress(input, edition);
  const hostResult = validateHostname(parsed.host);
  if (!hostResult.valid) return hostResult;
  return validatePort(parsed.port);
}

export function sanitizeString(input: string, maxLength = 253): string {
  return input
    .trim()
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .slice(0, maxLength);
}

export function validateEmail(email: string): ValidationResult {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { valid: false, error: 'Enter a valid email address.' };
  }
  return { valid: true };
}

export function validatePassword(password: string): ValidationResult {
  if (password.length < 8 || password.length > 128) {
    return { valid: false, error: 'Password must be 8–128 characters.' };
  }
  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
    return { valid: false, error: 'Password must contain at least one letter and one number.' };
  }
  return { valid: true };
}

export function validateTurnstileToken(token: unknown): token is string {
  return typeof token === 'string' && /^[a-zA-Z0-9_-]{100,3000}$/.test(token);
}
