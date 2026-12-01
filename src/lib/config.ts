/** Browser-safe configuration. Server-only secrets live in $server/config. */
export const publicConfig = {
  turnstile: {
    siteKey: import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? '',
    enabled: import.meta.env.PUBLIC_ENABLE_TURNSTILE === 'true'
  },
  cooldownSeconds: Number(import.meta.env.PUBLIC_COOLDOWN_SECONDS ?? '30'),
  appName: 'Blockwatch'
} as const;
