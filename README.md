# Blockwatch

Minecraft server status checker and MOTD studio, built with SvelteKit, Svelte 5, Tailwind 4 and Bun.

## Run locally

```bash
bun install
cp .env.example .env
bun run dev
```

Open `http://localhost:5173`. MongoDB is optional for anonymous status checks and the MOTD studio; it is required for accounts and saved servers. Start it with `docker compose up -d mongodb` or point `MONGODB_URI` at an existing instance.

## Commands

| Command | What it does |
| --- | --- |
| `bun run dev` | Dev server on 0.0.0.0:5173 |
| `bun run build` | Production build via adapter-node |
| `bun run start` | Serve the build with Bun (`bun build/index.js`) |
| `bun run check` | SvelteKit sync and svelte-check |
| `bun run test` | Vitest unit tests |

## What's inside

- **Status** — Java and Bedrock checks through `api.mcstatus.io` with a fallback to `api.mcsrvstat.us`. The result page is shareable and server-rendered.
- **Caching** — 60-second in-memory cache with in-flight deduplication. Cached checks do not consume rate limit budget.
- **Rate limits** — per-IP cooldown per host, plus minute and hour ceilings. `Retry-After` is returned on 429 responses.
- **MOTD studio** — legacy `§` codes, RGB gradients, six templates, live preview and export for Vanilla, Spigot, BungeeCord and ServerListPlus. Share links carry the MOTD in the URL.
- **Accounts** — bcrypt password hashes, opaque httpOnly session tokens in MongoDB, saved server list.
- **API** — `POST /api/status`. See `/docs/api` in the running app for the full reference.

## Configuration

All settings come from the environment; see [.env.example](.env.example) for the full list. The important ones:

- `SESSION_SECRET` — long random string; required in production.
- `MONGODB_URI` / `MONGODB_DB` — database connection and name.
- `PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` / `PUBLIC_ENABLE_TURNSTILE` — bot protection.
- `COOLDOWN_SECONDS`, `RATE_LIMIT_REQUESTS_PER_MINUTE`, `RATE_LIMIT_REQUESTS_PER_HOUR` — limits.
- `SERVER_QUERY_TIMEOUT`, `SERVER_CACHE_DURATION`, `ENABLE_SERVER_CACHE` — provider timeout and cache.

## Docker

```bash
docker compose up --build
```

The image uses `oven/bun:1.3-alpine` for both build and runtime. The app listens on port 3000 inside the container.

## Deploy notes

`bun run build` emits an adapter-node server in `build/`. Run it with `bun build/index.js` behind a reverse proxy that terminates TLS. Set `APP_URL` to the public origin and `SESSION_SECRET` to a real secret.

## Licence

MIT. See [LICENSE](LICENSE).
