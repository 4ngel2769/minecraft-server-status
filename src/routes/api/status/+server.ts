import { json } from '@sveltejs/kit';
import { clientIp } from '$lib/server/rate-limit';
import { checkServer } from '$lib/server/status';
import type { RequestHandler } from './$types';

const error = (code: string, title: string, message: string, status: number) => ({
  success: false as const,
  error: { code, title, message, suggestion: 'Check the address and try again.', status }
});

export const GET: RequestHandler = () =>
  json(error('METHOD_NOT_ALLOWED', 'Method not allowed', 'Use POST to check a server.', 405), {
    status: 405,
    headers: { allow: 'POST' }
  });

export const POST: RequestHandler = async ({ request }) => {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json(error('INVALID_JSON', 'Invalid request', 'The body must be JSON.', 400), { status: 400 });
  }

  const address = typeof body.address === 'string' ? body.address : '';
  const edition = body.edition === 'bedrock' ? 'bedrock' : 'java';
  const result = await checkServer({ address, edition, ip: clientIp(request.headers), turnstileToken: body.turnstileToken });

  return json(result, {
    status: result.success ? 200 : result.error.status,
    ...(result.success === false && result.error.retryAfter
      ? { headers: { 'retry-after': String(result.error.retryAfter) } }
      : {})
  });
};
