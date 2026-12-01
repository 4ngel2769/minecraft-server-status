import { serverConfig } from './config';

export async function verifyTurnstile(token: unknown): Promise<boolean> {
  if (!serverConfig.turnstile.enabled) return true;
  if (typeof token !== 'string' || !token) return false;
  if (!serverConfig.turnstile.secret) {
    console.warn('Turnstile is enabled but TURNSTILE_SECRET_KEY is missing');
    return false;
  }

  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: serverConfig.turnstile.secret, response: token }),
      signal: AbortSignal.timeout(6000)
    });
    if (!response.ok) return false;
    const data = (await response.json()) as { success?: boolean };
    return data.success === true;
  } catch (error) {
    console.error('Turnstile verification failed:', error);
    return false;
  }
}
