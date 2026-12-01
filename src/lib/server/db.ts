import { MongoClient, type Collection, type Db } from 'mongodb';
import { serverConfig } from './config';

export interface UserDoc {
  _id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: Date;
}

export interface SessionDoc {
  _id: string; // sha256 of the session token
  userId: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface FavoriteDoc {
  _id: string;
  userId: string;
  host: string;
  port: number;
  edition: 'java' | 'bedrock';
  alias?: string;
  createdAt: Date;
}

const globalForDb = globalThis as unknown as { blockwatchClient?: Promise<MongoClient> };

function client(): Promise<MongoClient> {
  globalForDb.blockwatchClient ??= new MongoClient(serverConfig.mongoUri, {
    serverSelectionTimeoutMS: 4000,
    maxPoolSize: 10
  }).connect();
  return globalForDb.blockwatchClient;
}

export async function getDb(): Promise<Db> {
  return (await client()).db(serverConfig.dbName);
}

export async function users(): Promise<Collection<UserDoc>> {
  return (await getDb()).collection<UserDoc>('users');
}

export async function sessions(): Promise<Collection<SessionDoc>> {
  return (await getDb()).collection<SessionDoc>('sessions');
}

export async function favorites(): Promise<Collection<FavoriteDoc>> {
  return (await getDb()).collection<FavoriteDoc>('favorites');
}

export async function ensureIndexes(): Promise<void> {
  const [userCollection, sessionCollection, favoriteCollection] = await Promise.all([
    users(),
    sessions(),
    favorites()
  ]);
  await Promise.all([
    userCollection.createIndex({ email: 1 }, { unique: true }),
    sessionCollection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    favoriteCollection.createIndex({ userId: 1, host: 1, port: 1, edition: 1 }, { unique: true })
  ]);
}
