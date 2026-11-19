import { Redis } from '@upstash/redis';

// Auto-detect Vercel KV or Upstash Redis environment credentials
const url =
  process.env.STORAGE_REST_API_URL ||
  process.env.STORAGE_URL ||
  process.env.UPSTASH_REDIS_REST_URL ||
  process.env.KV_REST_API_URL ||
  process.env.REDIS_URL;

const token =
  process.env.STORAGE_REST_API_TOKEN ||
  process.env.STORAGE_TOKEN ||
  process.env.UPSTASH_REDIS_REST_TOKEN ||
  process.env.KV_REST_API_TOKEN ||
  process.env.REDIS_TOKEN;

const isValidRestUrl = (u: unknown): u is string =>
  typeof u === 'string' && u.startsWith('https://');

const isValidToken = (t: unknown): t is string =>
  typeof t === 'string' && t.length > 0 && t !== '[SENSITIVE]';

export const redis =
  isValidRestUrl(url) && isValidToken(token) ? new Redis({ url, token }) : null;

export const isRedisConfigured = !!redis;
