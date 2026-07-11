"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findMatches = findMatches;
exports.publicRoommate = publicRoommate;
exports.compatibility = compatibility;
exports.sendRequest = sendRequest;
exports.respondRequest = respondRequest;
exports.listRequests = listRequests;
const db_1 = require("../../config/db");
const errorCodes_1 = require("../../constants/errorCodes");
const matching_engine_1 = require("./matching.engine");
async function findMatches(userId) {
    const me = await db_1.prisma.profile.findUnique({ where: { userId } });
    if (!me) {
        const err = new Error("Profile required");
        err.code = errorCodes_1.ERROR_CODES.USER_001;
        throw err;
    }
    const cached = await (0, matching_engine_1.getCachedMatches)(userId);
    if (cached) {
        return JSON.parse(cached);
    }
    const candidates = await db_1.prisma.profile.findMany({
        where: { userId: { not: userId } },
        take: 120,
        include: { user: { select: { id: true, role: true, isBanned: true } } },
    });
    const ranked = [];
    for (const c of candidates) {
        if (c.user.isBanned)
            continue;
        const score = await (0, matching_engine_1.buildMatchScore)(me, c);
        ranked.push({
            userId: c.userId,
            profile: c,
            score,
        });
    }
    ranked.sort((a, b) => b.score.total - a.score.total);
    await (0, matching_engine_1.setCachedMatches)(userId, JSON.stringify(ranked.slice(0, 50)));
    return ranked.slice(0, 50);
}
async function publicRoommate(userId) {
    const profile = await db_1.prisma.profile.findUnique({
        where: { userId },
        include: { user: { select: { id: true, role: true, createdAt: true } } },
    });
    if (!profile) {
        const err = new Error("Not found");
        err.code = errorCodes_1.ERROR_CODES.USER_001;
        throw err;
    }
    return profile;
}
async function compatibility(userId, targetId) {
    const [a, b] = await Promise.all([
        db_1.prisma.profile.findUnique({ where: { userId } }),
        db_1.prisma.profile.findUnique({ where: { userId: targetId } }),
    ]);
    if (!a || !b) {
        const err = new Error("Profiles missing");
        err.code = errorCodes_1.ERROR_CODES.USER_001;
        throw err;
    }
    return (0, matching_engine_1.buildMatchScore)(a, b);
}
async function sendRequest(senderId, receiverId, message) {
    const score = await compatibility(senderId, receiverId);
    return db_1.prisma.roommateRequest.upsert({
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
async function respondRequest(userId, requestId, status) {
    const req = await db_1.prisma.roommateRequest.findUnique({ where: { id: requestId } });
    if (!req || req.receiverId !== userId) {
        const err = new Error("Request not found");
        err.code = errorCodes_1.ERROR_CODES.USER_001;
        throw err;
    }
    return db_1.prisma.roommateRequest.update({
        where: { id: requestId },
        data: { status },
    });
}
async function listRequests(userId) {
    const [sent, received] = await Promise.all([
        db_1.prisma.roommateRequest.findMany({ where: { senderId: userId } }),
        db_1.prisma.roommateRequest.findMany({ where: { receiverId: userId } }),
    ]);
    return { sent, received };
}
//# sourceMappingURL=roommate.service.js.map