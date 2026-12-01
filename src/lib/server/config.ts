const env = process.env;

export const serverConfig = {
  mongoUri: env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017',
  dbName: env.MONGODB_DB ?? 'blockwatch',
  sessionSecret: env.SESSION_SECRET ?? 'dev-only-change-me',
  sessionTtlSeconds: 60 * 60 * 24 * 30,
  cookieName: 'blockwatch_session',
  cookieSecure: env.NODE_ENV === 'production',
  appUrl: env.APP_URL ?? env.ORIGIN ?? 'http://localhost:5173',
  turnstile: {
    enabled: env.ENABLE_TURNSTILE === 'true' || env.PUBLIC_ENABLE_TURNSTILE === 'true',
    secret: env.TURNSTILE_SECRET_KEY ?? ''
  },
  rateLimit: {
    cooldownSeconds: Number(env.COOLDOWN_SECONDS ?? env.PUBLIC_COOLDOWN_SECONDS ?? '30'),
    perMinute: Number(env.RATE_LIMIT_REQUESTS_PER_MINUTE ?? '8'),
    perHour: Number(env.RATE_LIMIT_REQUESTS_PER_HOUR ?? '60')
  },
  queryTimeoutMs: Number(env.SERVER_QUERY_TIMEOUT ?? '10000'),
  cache: {
    enabled: env.ENABLE_SERVER_CACHE !== 'false',
    ttlSeconds: Number(env.SERVER_CACHE_DURATION ?? '60')
  }
} as const;
