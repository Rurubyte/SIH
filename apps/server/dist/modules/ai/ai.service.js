"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.matchRoommates = matchRoommates;
exports.recommendListings = recommendListings;
exports.analyzeProfile = analyzeProfile;
exports.explainCompatibilityPair = explainCompatibilityPair;
exports.smartSearchConversion = smartSearchConversion;
exports.onboardingAssistantReply = onboardingAssistantReply;
exports.generateListingDescription = generateListingDescription;
const node_crypto_1 = require("node:crypto");
const db_1 = require("../../config/db");
const openai_1 = require("../../config/openai");
const redis_1 = require("../../config/redis");
const errorCodes_1 = require("../../constants/errorCodes");
const logger_1 = require("../../utils/logger");
const roommate_service_1 = require("../roommates/roommate.service");
async function cachedAi(key, factory) {
    const cached = await (0, redis_1.redisGet)(key);
    if (cached)
        return cached;
    const value = await factory();
    await (0, redis_1.redisSet)(key, value, 600);
    return value;
}
async function chat(system, user) {
    const client = (0, openai_1.getOpenAI)();
    if (!client) {
        throw aiUnavailable();
    }
    const completion = await client.chat.completions.create({
        model: "gpt-4o",
        messages: [
            { role: "system", content: system },
            { role: "user", content: user },
        ],
        temperature: 0.35,
    });
    const text = completion.choices[0]?.message?.content?.trim();
    if (!text)
        throw aiUnavailable();
    return text;
}
function aiUnavailable() {
    const err = new Error("AI service unavailable");
    err.code = errorCodes_1.ERROR_CODES.AI_001;
    return err;
}
function cacheKey(prefix, payload) {
    const digest = (0, node_crypto_1.createHash)("sha256").update(payload).digest("hex").slice(0, 32);
    return `ai:${prefix}:${digest}`;
}
async function matchRoommates(userId) {
    try {
        return await (0, roommate_service_1.findMatches)(userId);
    }
    catch (err) {
        logger_1.logger.warn({ err }, "matchRoommates fallback");
        return [];
    }
}
async function recommendListings(userId) {
    const profile = await db_1.prisma.profile.findUnique({ where: { userId } });
    const payload = JSON.stringify(profile ?? {});
    const key = cacheKey("rec_listings", payload);
    return cachedAi(key, async () => chat("RoomVaasi recommends PG/co-living listings for Indian students. Respond with concise bullet list titles.", `Profile JSON: ${payload}`));
}
async function analyzeProfile(userId) {
    const profile = await db_1.prisma.profile.findUnique({ where: { userId } });
    const payload = JSON.stringify(profile ?? {});
    const key = cacheKey("analyze_profile", payload);
    return cachedAi(key, async () => chat("Analyze roommate readiness for RoomVaasi students in India. Give actionable bullets.", payload));
}
async function explainCompatibilityPair(userAId, userBId) {
    const [a, b] = await Promise.all([
        db_1.prisma.profile.findUnique({ where: { userId: userAId } }),
        db_1.prisma.profile.findUnique({ where: { userId: userBId } }),
    ]);
    const payload = JSON.stringify({ a, b });
    const key = cacheKey("explain_compat", payload);
    return cachedAi(key, async () => chat("Explain compatibility for potential roommates in 2-3 sentences.", payload));
}
async function smartSearchConversion(query) {
    const key = cacheKey("smart_search", query);
    return cachedAi(key, async () => chat("Convert natural language housing search into JSON filters {city,type,rentMin,rentMax,amenities[]}. Return JSON only.", query));
}
async function onboardingAssistantReply(message) {
    return chat("Help onboard RoomVaasi students — respond succinctly with next onboarding steps.", message);
}
async function generateListingDescription(input) {
    const payload = JSON.stringify(input);
    const key = cacheKey("listing_desc", payload);
    return cachedAi(key, async () => chat("Generate engaging listing description for Indian student renters on RoomVaasi.", payload));
}
//# sourceMappingURL=ai.service.js.map