import { parseAddress } from '$lib/address';
import { sanitizeString, validateAddress, validateTurnstileToken } from '$lib/validation';
import type { Edition, ServerStatus, StatusError, StatusResponse } from '$lib/types';
import { getCached, setCached, dedupe } from './cache';
import { fetchStatus } from './minecraft';
import { checkRateLimit } from './rate-limit';
import { serverConfig } from './config';
import { verifyTurnstile } from './turnstile';

interface CheckInput {
  address: string;
  edition: Edition;
  ip: string;
  turnstileToken?: unknown;
  /** Detail pages load once per visit; only explicit API checks count toward limits. */
  skipRateLimit?: boolean;
}

function failure(
  code: string,
  title: string,
  message: string,
  suggestion: string,
  status: number,
  retryAfter?: number
): StatusResponse {
  const error: StatusError = { code, title, message, suggestion, status };
  if (retryAfter) error.retryAfter = retryAfter;
  return { success: false, error };
}

/** Single entry point for the API and the server detail page. Never throws. */
export async function checkServer(input: CheckInput): Promise<StatusResponse> {
  const addressText = sanitizeString(input.address ?? '', 253);
  const parsed = parseAddress(addressText, input.edition);

  const validation = validateAddress(addressText, input.edition);
  if (!validation.valid) {
    return failure('INVALID_ADDRESS', 'Invalid address', validation.error ?? 'Check the server address.', 'Use a hostname or IP, optionally with a port.', 400);
  }

  if (!input.skipRateLimit) {
    if (serverConfig.turnstile.enabled && !validateTurnstileToken(input.turnstileToken)) {
      return failure('CAPTCHA_FAILED', 'Verification failed', 'The bot check token is missing or malformed.', 'Complete the bot check and try again.', 403);
    }
    if (!(await verifyTurnstile(input.turnstileToken))) {
      return failure('CAPTCHA_FAILED', 'Verification failed', 'The bot check could not be verified.', 'Reload the page and try again.', 403);
    }
  }

  if (!input.skipRateLimit) {
    const limit = checkRateLimit(input.ip, parsed.host);
    if (!limit.allowed) {
      const messages: Record<string, string> = {
        cooldown: 'This server was checked a moment ago.',
        minute: 'Too many checks in the last minute.',
        hour: 'Too many checks in the last hour.'
      };
      return failure(
        'RATE_LIMITED',
        'Slow down',
        messages[limit.reason ?? 'minute'],
        'Wait a little before checking again. Cached results are free.',
        429,
        limit.remainingSeconds
      );
    }
  }

  const key = `${parsed.edition}:${parsed.host.toLowerCase()}:${parsed.port}`;
  const cached = getCached<ServerStatus>(key);
  if (cached) {
    return {
      success: true,
      cached: true,
      server: { ...cached, diagnostics: { ...cached.diagnostics, cached: true } }
    };
  }

  try {
    const server = await dedupe<ServerStatus>(key, () => fetchStatus(parsed));
    if (serverConfig.cache.enabled) setCached(key, server, serverConfig.cache.ttlSeconds * 1000);
    return { success: true, server };
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (/timed out|timeout/i.test(message)) {
      return failure('TIMEOUT', 'Request timed out', 'The status provider took too long to answer.', 'Try again in a moment.', 504);
    }
    return failure('UPSTREAM_ERROR', 'Status unavailable', message || 'The status providers could not be reached.', 'Try again shortly.', 503);
  }
}
