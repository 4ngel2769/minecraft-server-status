import type { Edition } from './types';

export interface ParsedAddress {
  host: string;
  port: number;
  edition: Edition;
}

const DEFAULT_PORTS: Record<Edition, number> = { java: 25565, bedrock: 19132 };

/**
 * Parse a user-entered Minecraft address. Handles host, host:port, IPv4 and
 * bracketed IPv6. Never throws — callers use `validateAddress` on the result.
 */
export function parseAddress(input: string, edition: Edition = 'java'): ParsedAddress {
  let value = input.trim();
  value = value.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '').replace(/\/+$/, '');

  let host = value;
  let port: number | undefined;

  const v6 = value.match(/^\[([^\]]+)\](?::(\d+))?$/);
  if (v6) {
    host = v6[1];
    port = v6[2] ? Number(v6[2]) : undefined;
  } else {
    const lastColon = value.lastIndexOf(':');
    if (lastColon > -1 && /^\d+$/.test(value.slice(lastColon + 1))) {
      host = value.slice(0, lastColon);
      port = Number(value.slice(lastColon + 1));
    }
  }

  return { host, port: port ?? DEFAULT_PORTS[edition], edition };
}

/** Address used in URLs and storage. */
export function addressToSlug(address: ParsedAddress): string {
  return `${address.host}:${address.port}`;
}

export function slugToAddress(slug: string, edition: Edition = 'java'): ParsedAddress {
  return parseAddress(slug, edition);
}

/** Canonical display form, hiding the port when it is the default for the edition. */
export function displayAddress(address: ParsedAddress): string {
  return address.port === DEFAULT_PORTS[address.edition]
    ? address.host
    : `${address.host}:${address.port}`;
}

export function defaultPort(edition: Edition): number {
  return DEFAULT_PORTS[edition];
}
