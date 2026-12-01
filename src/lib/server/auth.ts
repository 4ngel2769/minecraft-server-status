import { createHash, randomBytes, randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { Cookies } from '@sveltejs/kit';
import type { SessionUser } from '$lib/types';
import { serverConfig } from './config';
import { sessions, users, type UserDoc } from './db';

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createUser(email: string, name: string, password: string): Promise<UserDoc> {
  const collection = await users();
  const doc: UserDoc = {
    _id: randomUUID(),
    email: email.toLowerCase().trim(),
    name: name.trim(),
    passwordHash: await hashPassword(password),
    createdAt: new Date()
  };
  await collection.insertOne(doc);
  return doc;
}

export async function findUserByEmail(email: string): Promise<UserDoc | null> {
  return (await users()).findOne({ email: email.toLowerCase().trim() });
}

export async function startSession(cookies: Cookies, userId: string): Promise<void> {
  const token = randomBytes(32).toString('hex');
  const now = new Date();
  await (await sessions()).insertOne({
    _id: hashToken(token),
    userId,
    createdAt: now,
    expiresAt: new Date(now.getTime() + serverConfig.sessionTtlSeconds * 1000)
  });

  cookies.set(serverConfig.cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: serverConfig.cookieSecure,
    path: '/',
    maxAge: serverConfig.sessionTtlSeconds
  });
}

export async function endSession(cookies: Cookies): Promise<void> {
  const token = cookies.get(serverConfig.cookieName);
  if (token) await (await sessions()).deleteOne({ _id: hashToken(token) });
  cookies.delete(serverConfig.cookieName, { path: '/' });
}

export async function getUserFromCookies(cookies: Cookies): Promise<SessionUser | null> {
  const token = cookies.get(serverConfig.cookieName);
  if (!token) return null;

  try {
    const session = await (await sessions()).findOne({
      _id: hashToken(token),
      expiresAt: { $gt: new Date() }
    });
    if (!session) return null;
    const user = await (await users()).findOne({ _id: session.userId });
    if (!user) return null;
    return { id: user._id, email: user.email, name: user.name };
  } catch {
    return null;
  }
}
