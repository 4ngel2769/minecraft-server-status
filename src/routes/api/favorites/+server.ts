import { error, json } from '@sveltejs/kit';
import { parseAddress } from '$lib/address';
import { favorites, type FavoriteDoc } from '$lib/server/db';
import { sanitizeString, validateAddress } from '$lib/validation';
import type { RequestHandler } from './$types';

function toFavorite(doc: FavoriteDoc) {
  return {
    id: doc._id,
    host: doc.host,
    port: doc.port,
    edition: doc.edition,
    ...(doc.alias ? { alias: doc.alias } : {}),
    createdAt: doc.createdAt.toISOString()
  };
}

export const GET: RequestHandler = async ({ locals }) => {
  if (!locals.user) throw error(401, 'Sign in to see saved servers.');
  const docs = await (await favorites()).find({ userId: locals.user.id }).sort({ createdAt: -1 }).toArray();
  return json(docs.map(toFavorite));
};

export const POST: RequestHandler = async ({ locals, request }) => {
  if (!locals.user) throw error(401, 'Sign in to save servers.');
  const body = (await request.json()) as Record<string, unknown>;
  const address = sanitizeString(typeof body.address === 'string' ? body.address : '', 253);
  const edition = body.edition === 'bedrock' ? 'bedrock' : 'java';
  const validation = validateAddress(address, edition);
  if (!validation.valid) throw error(400, validation.error ?? 'Invalid address.');

  const parsed = parseAddress(address, edition);
  const alias = sanitizeString(typeof body.alias === 'string' ? body.alias : '', 60);
  const doc: FavoriteDoc = {
    _id: crypto.randomUUID(),
    userId: locals.user.id,
    host: parsed.host,
    port: parsed.port,
    edition,
    ...(alias ? { alias } : {}),
    createdAt: new Date()
  };
  await (await favorites()).insertOne(doc);
  return json(toFavorite(doc), { status: 201 });
};

export const DELETE: RequestHandler = async ({ locals, url }) => {
  if (!locals.user) throw error(401, 'Sign in to remove saved servers.');
  const id = url.searchParams.get('id');
  if (!id) throw error(400, 'Missing server id.');
  const result = await (await favorites()).deleteOne({ _id: id, userId: locals.user.id });
  if (!result.deletedCount) throw error(404, 'Saved server not found.');
  return json({ ok: true });
};
