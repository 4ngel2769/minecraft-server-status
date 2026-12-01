import type { Edition } from '$lib/types';
import { clientIp } from '$lib/server/rate-limit';
import { checkServer } from '$lib/server/status';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, url, request }) => {
  const edition: Edition = url.searchParams.get('edition') === 'bedrock' ? 'bedrock' : 'java';
  const result = await checkServer({
    address: params.slug,
    edition,
    ip: clientIp(request.headers),
    skipRateLimit: true
  });
  return { slug: params.slug, edition, result };
};
