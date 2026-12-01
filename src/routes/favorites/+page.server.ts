import { redirect } from '@sveltejs/kit';
import { favorites } from '$lib/server/db';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  if (!locals.user) redirect(303, '/auth/signin?redirectTo=/favorites');

  const docs = await (await favorites())
    .find({ userId: locals.user.id })
    .sort({ createdAt: -1 })
    .toArray();

  return {
    favorites: docs.map((doc) => ({
      id: doc._id,
      host: doc.host,
      port: doc.port,
      edition: doc.edition,
      alias: doc.alias ?? '',
      createdAt: doc.createdAt.toISOString()
    }))
  };
};
