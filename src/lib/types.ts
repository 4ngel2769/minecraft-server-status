export type Edition = 'java' | 'bedrock';

export interface SessionUser {
  id: string;
  email: string;
  name: string;
}

export interface Favorite {
  id: string;
  host: string;
  port: number;
  edition: Edition;
  alias?: string;
  createdAt: string;
}

export interface PlayerInfo {
  online: number;
  max: number;
  sample?: Array<{ name: string; id: string }>;
  list?: string[];
}

export interface MotdData {
  raw: string[];
  clean: string[];
}

export interface QueryData {
  gametype?: string;
  map?: string;
  plugins?: string[];
}

export interface ServerStatus {
  online: boolean;
  host: string;
  ip?: string;
  port: number;
  edition: Edition;
  version?: string;
  protocol?: number;
  software?: string;
  players: PlayerInfo;
  motd?: MotdData;
  ping?: number;
  icon?: string;
  query?: QueryData;
  dns: {
    hostname: string;
    ip?: string;
    srv?: { host: string; port: number };
  };
  diagnostics: {
    mojangBlocked: boolean;
    eulaBlocked: boolean;
    queryAvailable: boolean;
    fetchedAt: string;
    cached: boolean;
    source: string;
  };
}

export interface StatusError {
  code: string;
  title: string;
  message: string;
  suggestion: string;
  status: number;
  retryAfter?: number;
}

export type StatusResponse =
  | { success: true; server: ServerStatus; cached?: boolean }
  | { success: false; error: StatusError };

export interface RecentCheck {
  slug: string;
  host: string;
  port: number;
  edition: Edition;
  at: number;
}
