import { describe, expect, it } from 'vitest';
import { sanitizeString, validateAddress, validateEmail, validatePassword } from '../src/lib/validation';

describe('validation', () => {
  it('accepts valid server addresses and rejects malformed ones', () => {
    expect(validateAddress('mc.hypixel.net').valid).toBe(true);
    expect(validateAddress('10.0.0.5:25565').valid).toBe(true);
    expect(validateAddress('[::1]:25565').valid).toBe(true);
    expect(validateAddress('host with spaces').valid).toBe(false);
    expect(validateAddress('example.com:99999').valid).toBe(false);
    expect(validateAddress('').valid).toBe(false);
  });

  it('validates account fields', () => {
    expect(validateEmail('player@example.com').valid).toBe(true);
    expect(validateEmail('not-an-email').valid).toBe(false);
    expect(validatePassword('minecraft1').valid).toBe(true);
    expect(validatePassword('short').valid).toBe(false);
    expect(validatePassword('letters only').valid).toBe(false);
  });

  it('sanitizes control characters and caps length', () => {
    expect(sanitizeString('  hello\u0000 world  ', 20)).toBe('hello world');
    expect(sanitizeString('a'.repeat(100), 10)).toHaveLength(10);
  });
});
