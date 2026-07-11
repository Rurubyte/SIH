"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.computeWeightedScore = computeWeightedScore;
exports.generateExplanation = generateExplanation;
exports.buildMatchScore = buildMatchScore;
exports.getCachedMatches = getCachedMatches;
exports.setCachedMatches = setCachedMatches;
exports.aiUnavailableError = aiUnavailableError;
const redis_1 = require("../../config/redis");
const openai_1 = require("../../config/openai");
const errorCodes_1 = require("../../constants/errorCodes");
const logger_1 = require("../../utils/logger");
const W = {
    budget: 0.2,
    location: 0.15,
    lifestyle: 0.15,
    schedule: 0.15,
    cleanliness: 0.15,
    food: 0.1,
    personality: 0.05,
    gender: 0.05,
};
function scoreBudget(a, b) {
    if (!a.budgetMin || !a.budgetMax || !b.budgetMin || !b.budgetMax)
        return 70;
    const overlap = Math.min(a.budgetMax, b.budgetMax) - Math.max(a.budgetMin, b.budgetMin);
    if (overlap <= 0)
        return 35;
    const span = Math.max(a.budgetMax - a.budgetMin, b.budgetMax - b.budgetMin, 1);
    return Math.min(100, Math.round((overlap / span) * 100));
}
function scoreLocation(a, b) {
    const cities = [a.city, b.city].filter(Boolean);
    if (cities.length === 2 && cities[0]?.toLowerCase() === cities[1]?.toLowerCase())
        return 95;
    const areas = new Set([...(a.preferredAreas ?? []), ...(b.preferredAreas ?? [])]);
    if (areas.size && (a.city && areas.has(a.city)) !== (b.city && areas.has(b.city))) {
        return 75;
    }
    return 55;
}
function scoreLifestyle(a, b) {
    let pts = 80;
    if (a.smokingPreference && b.smokingPreference && a.smokingPreference !== b.smokingPreference)
        pts -= 25;
    if (a.drinkingPref && b.drinkingPref && a.drinkingPref !== b.drinkingPref)
        pts -= 10;
    return Math.max(0, Math.min(100, pts));
}
function scoreSchedule(a, b) {
    if (!a.sleepSchedule || !b.sleepSchedule)
        return 70;
    return a.sleepSchedule === b.sleepSchedule ? 95 : 55;
}
function scoreCleanliness(a, b) {
    const ca = a.cleanlinessLevel ?? 3;
    const cb = b.cleanlinessLevel ?? 3;
    const diff = Math.abs(ca - cb);
    return Math.max(40, 100 - diff * 15);
}
function scoreFood(a, b) {
    if (!a.foodPreference || !b.foodPreference)
        return 75;
    return a.foodPreference === b.foodPreference || a.foodPreference === "any" || b.foodPreference === "any"
        ? 95
        : 45;
}
function scorePersonality(a, b) {
    const ah = new Set(a.hobbies ?? []);
    const bh = new Set(b.hobbies ?? []);
    let overlap = 0;
    for (const h of ah)
        if (bh.has(h))
            overlap += 1;
    const denom = Math.max(1, Math.min(ah.size + bh.size, 10));
    return Math.min(100, 55 + overlap * 10);
}
function scoreGenderPref(a, b) {
    const pref = a.preferredGender ?? "any";
    if (pref === "any")
        return 90;
    if (!b.gender)
        return 70;
    if (pref === "same" && a.gender && b.gender === a.gender)
        return 95;
    if (pref === "male" && b.gender === "MALE")
        return 95;
    if (pref === "female" && b.gender === "FEMALE")
        return 95;
    return 50;
}
function computeWeightedScore(a, b) {
    const breakdown = {
        budget: scoreBudget(a, b),
        location: scoreLocation(a, b),
        lifestyle: scoreLifestyle(a, b),
        schedule: scoreSchedule(a, b),
        cleanliness: scoreCleanliness(a, b),
        food: scoreFood(a, b),
        personality: scorePersonality(a, b),
        gender: scoreGenderPref(a, b),
    };
    const total = Math.round(breakdown.budget * W.budget +
        breakdown.location * W.location +
        breakdown.lifestyle * W.lifestyle +
        breakdown.schedule * W.schedule +
        breakdown.cleanliness * W.cleanliness +
        breakdown.food * W.food +
        breakdown.personality * W.personality +
        breakdown.gender * W.gender);
    return { total, breakdown };
}
async function generateExplanation(a, b, breakdown) {
    const client = (0, openai_1.getOpenAI)();
    if (!client) {
        return "Compatibility summary unavailable — AI offline. Weighted score uses lifestyle, budget, and habits.";
    }
    try {
        const completion = await client.chat.completions.create({
            model: "gpt-4o",
            messages: [
                {
                    role: "system",
                    content: "You are RoomVaasi, an assistant explaining roommate fit for students in India. Respond in 2-3 concise sentences. Be respectful and practical.",
                },
                {
                    role: "user",
                    content: JSON.stringify({
                        profileA: {
                            city: a.city,
                            budget: [a.budgetMin, a.budgetMax],
                            sleep: a.sleepSchedule,
                            food: a.foodPreference,
                            cleanliness: a.cleanlinessLevel,
                            hobbies: a.hobbies,
                        },
                        profileB: {
                            city: b.city,
                            budget: [b.budgetMin, b.budgetMax],
                            sleep: b.sleepSchedule,
                            food: b.foodPreference,
                            cleanliness: b.cleanlinessLevel,
                            hobbies: b.hobbies,
                        },
                        breakdown,
                    }),
                },
            ],
            temperature: 0.4,
        });
        const text = completion.choices[0]?.message?.content?.trim();
        return text && text.length > 0 ? text : "Profiles show moderate alignment across routines and preferences.";
    }
    catch (err) {
        logger_1.logger.warn({ err }, "OpenAI compatibility explanation failed");
        return "AI explanation temporarily unavailable; scores still reflect weighted preferences.";
    }
}
async function buildMatchScore(a, b) {
    const base = computeWeightedScore(a, b);
    const explanation = await generateExplanation(a, b, base.breakdown);
    return {
        total: base.total,
        breakdown: base.breakdown,
        explanation,
        isHighCompatibility: base.total >= 80,
    };
}
async function getCachedMatches(userId) {
    return (0, redis_1.redisGet)(`roommate:${userId}`);
}
async function setCachedMatches(userId, payload) {
    await (0, redis_1.redisSet)(`roommate:${userId}`, payload, 3600);
}
function aiUnavailableError() {
    const err = new Error("AI service unavailable");
    err.code = errorCodes_1.ERROR_CODES.AI_001;
    return err;
}
//# sourceMappingURL=matching.engine.js.map