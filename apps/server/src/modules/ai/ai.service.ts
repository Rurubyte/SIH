import { createHash } from "node:crypto";
import { prisma } from "../../config/db";
import { getOpenAI } from "../../config/openai";
import { redisGet, redisSet } from "../../config/redis";
import { ERROR_CODES } from "../../constants/errorCodes";
import { logger } from "../../utils/logger";
import { findMatches } from "../roommates/roommate.service";

async function cachedAi(key: string, factory: () => Promise<string>): Promise<string> {
  const cached = await redisGet(key);
  if (cached) return cached;
  const value = await factory();
  await redisSet(key, value, 600);
  return value;
}

async function chat(system: string, user: string): Promise<string> {
  const client = getOpenAI();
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
  if (!text) throw aiUnavailable();
  return text;
}

function aiUnavailable(): Error {
  const err = new Error("AI service unavailable");
  (err as Error & { code: string }).code = ERROR_CODES.AI_001;
  return err;
}

function cacheKey(prefix: string, payload: string): string {
  const digest = createHash("sha256").update(payload).digest("hex").slice(0, 32);
  return `ai:${prefix}:${digest}`;
}

export async function matchRoommates(userId: string): Promise<unknown> {
  try {
    return await findMatches(userId);
  } catch (err) {
    logger.warn({ err }, "matchRoommates fallback");
    return [];
  }
}

export async function recommendListings(userId: string): Promise<string> {
  const profile = await prisma.profile.findUnique({ where: { userId } });
  const payload = JSON.stringify(profile ?? {});
  const key = cacheKey("rec_listings", payload);
  return cachedAi(key, async () =>
    chat(
      "RoomVaasi recommends PG/co-living listings for Indian students. Respond with concise bullet list titles.",
      `Profile JSON: ${payload}`,
    ),
  );
}

export async function analyzeProfile(userId: string): Promise<string> {
  const profile = await prisma.profile.findUnique({ where: { userId } });
  const payload = JSON.stringify(profile ?? {});
  const key = cacheKey("analyze_profile", payload);
  return cachedAi(key, async () =>
    chat(
      "Analyze roommate readiness for RoomVaasi students in India. Give actionable bullets.",
      payload,
    ),
  );
}

export async function explainCompatibilityPair(userAId: string, userBId: string): Promise<string> {
  const [a, b] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: userAId } }),
    prisma.profile.findUnique({ where: { userId: userBId } }),
  ]);
  const payload = JSON.stringify({ a, b });
  const key = cacheKey("explain_compat", payload);
  return cachedAi(key, async () =>
    chat(
      "Explain compatibility for potential roommates in 2-3 sentences.",
      payload,
    ),
  );
}

export async function smartSearchConversion(query: string): Promise<string> {
  const key = cacheKey("smart_search", query);
  return cachedAi(key, async () =>
    chat(
      "Convert natural language housing search into JSON filters {city,type,rentMin,rentMax,amenities[]}. Return JSON only.",
      query,
    ),
  );
}

export async function onboardingAssistantReply(message: string): Promise<string> {
  return chat(
    "Help onboard RoomVaasi students — respond succinctly with next onboarding steps.",
    message,
  );
}

export async function generateListingDescription(input: {
  title: string;
  highlights: string[];
}): Promise<string> {
  const payload = JSON.stringify(input);
  const key = cacheKey("listing_desc", payload);
  return cachedAi(key, async () =>
    chat(
      "Generate engaging listing description for Indian student renters on RoomVaasi.",
      payload,
    ),
  );
}
