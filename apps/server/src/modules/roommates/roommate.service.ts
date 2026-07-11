import { prisma } from "../../config/db";
import { ERROR_CODES } from "../../constants/errorCodes";
import {
  buildMatchScore,
  getCachedMatches,
  setCachedMatches,
} from "./matching.engine";

export async function findMatches(userId: string) {
  const me = await prisma.profile.findUnique({ where: { userId } });
  if (!me) {
    const err = new Error("Profile required");
    (err as Error & { code: string }).code = ERROR_CODES.USER_001;
    throw err;
  }
  const cached = await getCachedMatches(userId);
  if (cached) {
    return JSON.parse(cached) as unknown;
  }
  const candidates = await prisma.profile.findMany({
    where: { userId: { not: userId } },
    take: 120,
    include: { user: { select: { id: true, role: true, isBanned: true } } },
  });
  const ranked = [];
  for (const c of candidates) {
    if (c.user.isBanned) continue;
    const score = await buildMatchScore(me, c);
    ranked.push({
      userId: c.userId,
      profile: c,
      score,
    });
  }
  ranked.sort((a, b) => b.score.total - a.score.total);
  await setCachedMatches(userId, JSON.stringify(ranked.slice(0, 50)));
  return ranked.slice(0, 50);
}

export async function publicRoommate(userId: string) {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    include: { user: { select: { id: true, role: true, createdAt: true } } },
  });
  if (!profile) {
    const err = new Error("Not found");
    (err as Error & { code: string }).code = ERROR_CODES.USER_001;
    throw err;
  }
  return profile;
}

export async function compatibility(userId: string, targetId: string) {
  const [a, b] = await Promise.all([
    prisma.profile.findUnique({ where: { userId } }),
    prisma.profile.findUnique({ where: { userId: targetId } }),
  ]);
  if (!a || !b) {
    const err = new Error("Profiles missing");
    (err as Error & { code: string }).code = ERROR_CODES.USER_001;
    throw err;
  }
  return buildMatchScore(a, b);
}

export async function sendRequest(senderId: string, receiverId: string, message?: string) {
  const score = await compatibility(senderId, receiverId);
  return prisma.roommateRequest.upsert({
    where: {
      senderId_receiverId: { senderId, receiverId },
    },
    update: {
      status: "pending",
      message,
      compatibilityScore: score.total,
      compatibilityReason: score.explanation,
    },
    create: {
      senderId,
      receiverId,
      message,
      compatibilityScore: score.total,
      compatibilityReason: score.explanation,
    },
  });
}

export async function respondRequest(
  userId: string,
  requestId: string,
  status: "accepted" | "rejected",
) {
  const req = await prisma.roommateRequest.findUnique({ where: { id: requestId } });
  if (!req || req.receiverId !== userId) {
    const err = new Error("Request not found");
    (err as Error & { code: string }).code = ERROR_CODES.USER_001;
    throw err;
  }
  return prisma.roommateRequest.update({
    where: { id: requestId },
    data: { status },
  });
}

export async function listRequests(userId: string) {
  const [sent, received] = await Promise.all([
    prisma.roommateRequest.findMany({ where: { senderId: userId } }),
    prisma.roommateRequest.findMany({ where: { receiverId: userId } }),
  ]);
  return { sent, received };
}
