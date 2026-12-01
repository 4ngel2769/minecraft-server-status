import type { Handle } from '@sveltejs/kit';
import { getUserFromCookies } from '$lib/server/auth';
import { ensureIndexes } from '$lib/server/db';

// Index creation is best-effort: anonymous browsing works without MongoDB.
void ensureIndexes().catch(() => {});

export const handle: Handle = async ({ event, resolve }) => {
  event.locals.user = await getUserFromCookies(event.cookies);

  const response = await resolve(event);
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-Frame-Options', 'DENY');
  return response;
};
