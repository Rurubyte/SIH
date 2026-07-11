"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRedis = getRedis;
exports.redisGet = redisGet;
exports.redisSet = redisSet;
exports.redisDel = redisDel;
exports.blacklistJti = blacklistJti;
exports.isJtiBlacklisted = isJtiBlacklisted;
const ioredis_1 = __importDefault(require("ioredis"));
const env_1 = require("./env");
const logger_1 = require("../utils/logger");
let redis = null;
function getRedis() {
    if (!env_1.env.REDIS_URL) {
        return null;
    }
    if (!redis) {
        redis = new ioredis_1.default(env_1.env.REDIS_URL, {
            maxRetriesPerRequest: 2,
        });
        redis.on("error", (err) => {
            logger_1.logger.warn({ err: err.message }, "Redis connection issue");
        });
    }
    return redis;
}
async function redisGet(key) {
    const client = getRedis();
    if (!client)
        return null;
    try {
        return await client.get(key);
    }
    catch {
        return null;
    }
}
async function redisSet(key, value, ttlSeconds) {
    const client = getRedis();
    if (!client)
        return;
    try {
        await client.set(key, value, "EX", ttlSeconds);
    }
    catch {
        /* degrade */
    }
}
async function redisDel(key) {
    const client = getRedis();
    if (!client)
        return;
    try {
        await client.del(key);
    }
    catch {
        /* degrade */
    }
}
const BLACKLIST_PREFIX = "jwt_blacklist:";
async function blacklistJti(jti, ttlSeconds) {
    await redisSet(`${BLACKLIST_PREFIX}${jti}`, "1", ttlSeconds);
}
async function isJtiBlacklisted(jti) {
    const v = await redisGet(`${BLACKLIST_PREFIX}${jti}`);
    return v !== null;
}
//# sourceMappingURL=redis.js.map