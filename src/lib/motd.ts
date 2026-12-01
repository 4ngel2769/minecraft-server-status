/**
 * MOTD formatting utilities — pure functions, shared by the studio and tests.
 * Supports legacy §/& codes, RGB (§x§R§R§G§G§B§B and &#RRGGBB) and all style codes.
 */

export interface MottoTemplate {
  name: string;
  description: string;
  line1: string;
  line2: string;
}

export type ExportFormat = 'vanilla' | 'spigot' | 'bungeecord' | 'serverlistplus';

export const MINECRAFT_COLORS: Record<string, string> = {
  '0': '#000000', '1': '#0000AA', '2': '#00AA00', '3': '#00AAAA',
  '4': '#AA0000', '5': '#AA00AA', '6': '#FFAA00', '7': '#AAAAAA',
  '8': '#555555', '9': '#5555FF', a: '#55FF55', b: '#55FFFF',
  c: '#FF5555', d: '#FF55FF', e: '#FFFF55', f: '#FFFFFF'
};

const STYLE_CODES: Record<string, string> = {
  l: 'bold', o: 'italic', n: 'underline', m: 'strike', k: 'obfuscated'
};

const COLOR_NAMES: Record<string, string> = {
  '0': 'Black', '1': 'Dark Blue', '2': 'Dark Green', '3': 'Dark Aqua',
  '4': 'Dark Red', '5': 'Dark Purple', '6': 'Gold', '7': 'Gray',
  '8': 'Dark Gray', '9': 'Blue', a: 'Green', b: 'Aqua',
  c: 'Red', d: 'Light Purple', e: 'Yellow', f: 'White'
};

export const COLOR_SWATCHES = Object.entries(MINECRAFT_COLORS).map(([code, hex]) => ({
  code,
  hex,
  name: COLOR_NAMES[code]
}));

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalize(text: string): string {
  return text.replace(/&([0-9a-fk-orx#])/gi, '§$1');
}

/** Strip every formatting code, including long-form hex, from a string. */
export function stripMinecraftCodes(text: string): string {
  return normalize(text)
    .replace(/§x(?:§[0-9a-f]){6}/gi, '')
    .replace(/§#[0-9a-f]{6}/gi, '')
    .replace(/§[0-9a-fk-or]/gi, '')
    .replace(/&#[0-9a-f]{6}/gi, '')
    .trim();
}

/** Strip all formatting codes to get the human-visible length. */
export function getVisibleLength(text: string): number {
  return stripMinecraftCodes(text).length;
}

/** Render formatted Minecraft text as safe HTML with inline styles. */
export function parseMinecraftColors(text: string): string {
  if (!text) return '';
  const source = normalize(text);

  let html = '';
  let buffer = '';
  let color = '#FFFFFF';
  const styles = new Set<string>();
  let decorations: string[] = [];

  const flush = () => {
    if (!buffer) return;
    const declarations = [`color: ${color}`];
    if (styles.has('bold')) declarations.push('font-weight: 700');
    if (styles.has('italic')) declarations.push('font-style: italic');
    if (styles.has('obfuscated')) declarations.push('animation: mc-obfuscate 0.18s steps(2) infinite');
    if (decorations.length) declarations.push(`text-decoration: ${decorations.join(' ')}`);
    html += `<span style="${declarations.join('; ')}">${escapeHtml(buffer)}</span>`;
    buffer = '';
  };

  let i = 0;
  while (i < source.length) {
    if (source[i] !== '§' || i + 1 >= source.length) {
      buffer += source[i];
      i += 1;
      continue;
    }

    const code = source[i + 1].toLowerCase();

    // §x§R§R§G§G§B§B
    if (code === 'x') {
      let cursor = i + 2;
      const digits: string[] = [];
      for (let n = 0; n < 6; n += 1) {
        if (source[cursor] === '§' && /^[0-9a-f]$/i.test(source[cursor + 1] ?? '')) {
          digits.push(source[cursor + 1]);
          cursor += 2;
        } else break;
      }
      if (digits.length === 6) {
        flush();
        color = `#${digits.join('')}`;
        i = cursor;
        continue;
      }
    }

    // §#RRGGBB (long-form hex)
    if (code === '#' && /^#[0-9a-f]{6}/i.test(source.slice(i + 1, i + 8))) {
      flush();
      color = source.slice(i + 1, i + 8).toUpperCase();
      i += 8;
      continue;
    }

    if (MINECRAFT_COLORS[code]) {
      flush();
      color = MINECRAFT_COLORS[code];
      i += 2;
      continue;
    }

    if (code === 'r') {
      flush();
      color = '#FFFFFF';
      styles.clear();
      decorations = [];
      i += 2;
      continue;
    }

    if (STYLE_CODES[code]) {
      flush();
      const style = STYLE_CODES[code];
      if (style === 'underline' || style === 'strike') {
        if (!decorations.includes(style)) decorations.push(style);
      } else {
        styles.add(style);
      }
      i += 2;
      continue;
    }

    // Unknown code: treat the section sign as literal text.
    buffer += '§';
    i += 1;
  }

  flush();
  return html;
}

/** Convert formatted text to the syntax used by a specific server platform. */
export function convertToFormat(text: string, format: ExportFormat): string {
  if (!text) return '';
  const source = normalize(text);
  let result = '';
  let i = 0;

  const writeHex = (hex: string) => {
    const upper = hex.toUpperCase();
    if (format === 'vanilla') result += convertHexToLegacy(hex);
    else if (format === 'spigot') result += `\\u00A7x${upper.split('').map((c) => `\\u00A7${c}`).join('')}`;
    else if (format === 'bungeecord') result += `&x${upper.split('').map((c) => `&${c}`).join('')}`;
    else result += `&#${upper}`;
  };

  while (i < source.length) {
    if (source[i] !== '§' || i + 1 >= source.length) {
      result += source[i];
      i += 1;
      continue;
    }

    const code = source[i + 1].toLowerCase();

    if (code === 'x') {
      let cursor = i + 2;
      const digits: string[] = [];
      for (let n = 0; n < 6; n += 1) {
        if (source[cursor] === '§' && /^[0-9a-f]$/i.test(source[cursor + 1] ?? '')) {
          digits.push(source[cursor + 1]);
          cursor += 2;
        } else break;
      }
      if (digits.length === 6) {
        writeHex(`#${digits.join('')}`);
        i = cursor;
        continue;
      }
    }

    if (code === '#' && /^#[0-9a-f]{6}/i.test(source.slice(i + 1, i + 8))) {
      writeHex(source.slice(i + 1, i + 8));
      i += 8;
      continue;
    }

    if (MINECRAFT_COLORS[code] || STYLE_CODES[code] || code === 'r') {
      if (format === 'vanilla' || format === 'spigot') result += `\\u00A7${code}`;
      else result += `&${code}`;
      i += 2;
      continue;
    }

    result += '§';
    i += 1;
  }

  return result;
}

/** Map an RGB colour to the nearest of Minecraft's 16 legacy colours. */
export function convertHexToLegacy(hex: string): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  let best = 'f';
  let bestDistance = Infinity;

  for (const [code, value] of Object.entries(MINECRAFT_COLORS)) {
    const cr = parseInt(value.slice(1, 3), 16);
    const cg = parseInt(value.slice(3, 5), 16);
    const cb = parseInt(value.slice(5, 7), 16);
    const distance = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = code;
    }
  }
  return `§${best}`;
}

function parseHex(value: string): [number, number, number] {
  const clean = value.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16)
  ];
}

/** Build a per-character RGB gradient using Minecraft's §x encoding. */
export function generateGradient(text: string, startHex: string, endHex: string): string {
  if (!text) return '';
  const plain = getVisibleLength(text) === text.length ? text : text.replace(/§x(?:§[0-9a-f]){6}/gi, '').replace(/§[0-9a-fk-or]/gi, '');
  const chars = Array.from(plain);
  const [r1, g1, b1] = parseHex(startHex);
  const [r2, g2, b2] = parseHex(endHex);
  const steps = Math.max(chars.length - 1, 1);

  return chars
    .map((char, index) => {
      const t = index / steps;
      const hex = [r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t]
        .map((channel) => Math.round(channel).toString(16).padStart(2, '0').toUpperCase())
        .join('');
      return `§x${hex.split('').map((c) => `§${c}`).join('')}${char}`;
    })
    .join('');
}

/** Pad each line to a target visible width (Minecraft's server-list centering trick). */
export function centerText(text: string, width = 60): string {
  return text
    .split('\n')
    .map((line) => {
      const length = getVisibleLength(line);
      const spaces = Math.max(0, Math.floor((width - length) / 2));
      return `${' '.repeat(spaces)}${line}`;
    })
    .join('\n');
}

export function validateMOTD(text: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const lines = text.split('\n');
  if (lines.length > 2) errors.push('Keep the MOTD to two lines.');
  if (text.length > 256) errors.push(`MOTD is ${text.length}/256 characters.`);
  lines.forEach((line, index) => {
    if (getVisibleLength(line) > 60) errors.push(`Line ${index + 1} is longer than 60 visible characters.`);
  });
  return { valid: errors.length === 0, errors };
}

/** URL-safe base64 of UTF-8 text. */
export function encodeForURL(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeFromURL(value: string): string {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
}

export const MOTD_TEMPLATES: MottoTemplate[] = [
  {
    name: 'Fresh Spawn',
    description: 'Clean and classic welcome',
    line1: '§6Welcome to §bBlockwatch',
    line2: '§aGood luck have fun!'
  },
  {
    name: 'Rainbow Banner',
    description: 'Vibrant gradient headline',
    line1: generateGradient('RAINBOW SERVER', '#FF5555', '#55FFFF'),
    line2: '§7Survival §8• §bCreative §8• §aMinigames'
  },
  {
    name: 'Premium',
    description: 'Bold, high-contrast branding',
    line1: '§8[§6§lPREMIUM§8] §f§lMY SERVER §8[§6§lPREMIUM§8]',
    line2: '§7Join now for §a§l$5 OFF §7your first rank!'
  },
  {
    name: 'Classic Survival',
    description: 'Old-school Minecraft style',
    line1: '§2§l-=- §a§lSurvival Server §2§l-=-',
    line2: '§7Now with §6Custom Enchants §7and §bCrates'
  },
  {
    name: 'Double XP',
    description: 'Event announcement',
    line1: '§c§l⚡ §6§lDOUBLE XP WEEKEND §c§l⚡',
    line2: '§eAll weekend §8| §aJoin now and level up!'
  },
  {
    name: 'Winter Update',
    description: 'Seasonal theme with RGB',
    line1: `${generateGradient('❄ WINTER UPDATE ❄', '#FFD700', '#55FFFF')}`,
    line2: '§fNew snow biomes §8• §bIce dungeons §8• §aSki racing'
  }
];
