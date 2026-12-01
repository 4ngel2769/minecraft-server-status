import { serverConfig } from './config';
import { stripMinecraftCodes } from '$lib/motd';
import type { ParsedAddress } from '$lib/address';
import type { Edition, MotdData, PlayerInfo, QueryData, ServerStatus } from '$lib/types';

type Json = Record<string, unknown>;

function obj(value: unknown): Json {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Json) : {};
}

function arr(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function str(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function num(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function strings(value: unknown): string[] {
  return arr(value)
    .map((item) => (typeof item === 'string' ? item : str(obj(item).name)))
    .filter((item): item is string => Boolean(item));
}

function safeIcon(value: unknown): string | undefined {
  const icon = str(value);
  if (!icon || icon.length > 200_000) return undefined;
  return /^(data:image\/(png|jpeg|gif|webp);base64,|https:\/\/)/i.test(icon) ? icon : undefined;
}

function normalizeMotd(value: unknown): MotdData | undefined {
  const rawValue = obj(value).raw;
  const raw = Array.isArray(rawValue) ? strings(rawValue) : str(rawValue) ? [str(rawValue) as string] : [];
  if (!raw.length) return undefined;
  return { raw, clean: raw.map(stripMinecraftCodes) };
}

function normalizePlayers(value: unknown): PlayerInfo {
  const source = obj(value);
  const sample = arr(source.sample)
    .map((item) => {
      const player = obj(item);
      return { name: str(player.name) ?? '', id: str(player.id) ?? '' };
    })
    .filter((player) => player.name);
  const list = strings(source.list);
  return {
    online: num(source.online) ?? 0,
    max: num(source.max) ?? 0,
    ...(sample.length ? { sample } : {}),
    ...(list.length ? { list } : {})
  };
}

function normalizeQuery(value: Json): QueryData | undefined {
  const plugins = strings(value.plugins);
  const gametype = str(value.gamemode) ?? str(value.gametype);
  const map = str(value.map);
  if (!gametype && !map && !plugins.length) return undefined;
  return { ...(gametype ? { gametype } : {}), ...(map ? { map } : {}), ...(plugins.length ? { plugins } : {}) };
}

function versionName(value: Json): string | undefined {
  const version = obj(value.version);
  return str(version.name_clean) ?? str(version.name_raw) ?? str(version.name) ?? str(value.version);
}

/** Coerce either provider's payload into one shape; all untrusted fields are checked. */
export function normalizeStatus(data: Json, address: ParsedAddress, source: string, fetchedAt: string): ServerStatus {
  const protocol = num(obj(data.version).protocol) ?? num(data.protocol);
  const ip = str(data.ip_address) ?? str(data.ip);
  const srv = obj(data.srv_record);
  const srvHost = str(srv.host);
  const srvPort = num(srv.port);
  const query = normalizeQuery(data);

  return {
    online: data.online === true,
    host: address.host,
    port: num(data.port) ?? address.port,
    edition: address.edition,
    ...(ip ? { ip } : {}),
    ...(versionName(data) ? { version: versionName(data) as string } : {}),
    ...(protocol ? { protocol } : {}),
    ...(str(data.software) ? { software: str(data.software) as string } : {}),
    players: normalizePlayers(data.players),
    ...(normalizeMotd(data.motd) ? { motd: normalizeMotd(data.motd) as MotdData } : {}),
    ...(safeIcon(data.icon) ? { icon: safeIcon(data.icon) as string } : {}),
    ...(query ? { query } : {}),
    dns: {
      hostname: address.host,
      ...(ip ? { ip } : {}),
      ...(srvHost && srvPort ? { srv: { host: srvHost, port: srvPort } } : {})
    },
    diagnostics: {
      // The status APIs do not expose Mojang's block list. Never guess.
      mojangBlocked: false,
      eulaBlocked: data.eula_blocked === true,
      queryAvailable: Boolean(query),
      fetchedAt,
      cached: false,
      source
    }
  };
}

async function fetchJson(url: string): Promise<Json> {
  const response = await fetch(url, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(serverConfig.queryTimeoutMs)
  });
  if (!response.ok) throw new Error(`Upstream returned ${response.status}`);
  return (await response.json()) as Json;
}

/** Primary provider first, fallback once. Throws only when both fail. */
export async function fetchStatus(address: ParsedAddress): Promise<ServerStatus> {
  const started = Date.now();
  const fetchedAt = new Date().toISOString();
  const target = `${encodeURIComponent(address.host)}:${address.port}`;
  const edition: Edition = address.edition;

  try {
    const data = await fetchJson(`https://api.mcstatus.io/v2/status/${edition}/${target}`);
    const status = normalizeStatus(data, address, 'mcstatus.io', fetchedAt);
    status.ping = Date.now() - started;
    return status;
  } catch {
    try {
      const path = edition === 'bedrock' ? 'bedrock/3' : '3';
      const data = await fetchJson(`https://api.mcsrvstat.us/${path}/${target}`);
      const status = normalizeStatus(data, address, 'mcsrvstat.us', fetchedAt);
      status.ping = Date.now() - started;
      return status;
    } catch {
      throw new Error(`Status providers are unreachable for ${address.host}:${address.port}`);
    }
  }
}
