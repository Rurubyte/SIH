import Redis from "ioredis";
import { env } from "./env";
import { logger } from "../utils/logger";

let redis: Redis | null = null;

export function getRedis(): Redis | null {
  if (!env.REDIS_URL) {
    return null;
  }
  if (!redis) {
    redis = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: 2,
    });
    redis.on("error", (err: Error) => {
      logger.warn({ err: err.message }, "Redis connection issue");
    });
  }
  return redis;
}

export async function redisGet(key: string): Promise<string | null> {
  const client = getRedis();
  if (!client) return null;
  try {
    return await client.get(key);
  } catch {
    return null;
  }
}

export async function redisSet(
  key: string,
  value: string,
  ttlSeconds: number,
): Promise<void> {
  const client = getRedis();
  if (!client) return;
  try {
    await client.set(key, value, "EX", ttlSeconds);
  } catch {
    /* degrade */
  }
}

export async function redisDel(key: string): Promise<void> {
  const client = getRedis();
  if (!client) return;
  try {
    await client.del(key);
  } catch {
    /* degrade */
  }
}

const BLACKLIST_PREFIX = "jwt_blacklist:";

export async function blacklistJti(jti: string, ttlSeconds: number): Promise<void> {
  await redisSet(`${BLACKLIST_PREFIX}${jti}`, "1", ttlSeconds);
}

export async function isJtiBlacklisted(jti: string): Promise<boolean> {
  const v = await redisGet(`${BLACKLIST_PREFIX}${jti}`);
  return v !== null;
}
