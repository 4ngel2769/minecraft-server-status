import { describe, expect, it } from 'vitest';
import {
  centerText, convertToFormat, decodeFromURL, encodeForURL,
  generateGradient, getVisibleLength, parseMinecraftColors, stripMinecraftCodes,
  validateMOTD
} from '../src/lib/motd';

describe('MOTD formatting', () => {
  it('renders colours and escapes user text', () => {
    const html = parseMinecraftColors('§aHi <script>');
    expect(html).toContain('color: #55FF55');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
  });

  it('strips legacy and hex codes for visible length', () => {
    expect(stripMinecraftCodes('§cRed §lBold')).toBe('Red Bold');
    expect(getVisibleLength('&#FF0000Hello')).toBe(5);
    expect(getVisibleLength(generateGradient('ABC', '#000000', '#FFFFFF'))).toBe(3);
  });

  it('converts between platform syntaxes', () => {
    expect(convertToFormat('§aHi', 'bungeecord')).toBe('&aHi');
    expect(convertToFormat('§aHi', 'spigot')).toBe('\\u00A7aHi');
    expect(convertToFormat('§aHi', 'serverlistplus')).toBe('&aHi');
  });

  it('centres lines and validates length', () => {
    expect(centerText('Hi', 10)).toBe('    Hi');
    expect(validateMOTD('one line').valid).toBe(true);
    expect(validateMOTD('a\nb\nc').valid).toBe(false);
  });

  it('round-trips share URLs', () => {
    const text = '§6Welcome\n§aGood luck';
    expect(decodeFromURL(encodeForURL(text))).toBe(text);
  });
});
