"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listingReviews = listingReviews;
exports.userReviews = userReviews;
exports.createReview = createReview;
exports.updateReview = updateReview;
exports.deleteReview = deleteReview;
const db_1 = require("../../config/db");
const errorCodes_1 = require("../../constants/errorCodes");
const sanitizeInput_1 = require("../../utils/sanitizeInput");
async function listingReviews(listingId) {
    return db_1.prisma.review.findMany({
        where: { listingId },
        orderBy: { createdAt: "desc" },
        include: { giver: { select: { id: true, email: true, profile: true } } },
    });
}
async function userReviews(userId) {
    return db_1.prisma.review.findMany({
        where: { receiverId: userId },
        orderBy: { createdAt: "desc" },
        include: { giver: { select: { id: true, email: true, profile: true } } },
    });
}
async function createReview(input) {
    return db_1.prisma.review.create({
        data: {
            giverId: input.giverId,
            listingId: input.listingId,
            receiverId: input.receiverId,
            rating: input.rating,
            comment: input.comment ? (0, sanitizeInput_1.sanitizeRichText)(input.comment) : undefined,
            type: input.type,
        },
    });
}
async function updateReview(id, userId, patch) {
    const existing = await db_1.prisma.review.findUnique({ where: { id } });
    if (!existing || existing.giverId !== userId) {
        const err = new Error("Review not found");
        err.code = errorCodes_1.ERROR_CODES.USER_001;
        throw err;
    }
    return db_1.prisma.review.update({
        where: { id },
        data: {
            ...(patch.rating !== undefined ? { rating: patch.rating } : {}),
            ...(patch.comment !== undefined
                ? { comment: (0, sanitizeInput_1.sanitizeRichText)(patch.comment) }
                : {}),
            ...(patch.type !== undefined ? { type: patch.type } : {}),
        },
    });
}
async function deleteReview(id, userId) {
    const existing = await db_1.prisma.review.findUnique({ where: { id } });
    if (!existing || existing.giverId !== userId) {
        const err = new Error("Review not found");
        err.code = errorCodes_1.ERROR_CODES.USER_001;
        throw err;
    }
    await db_1.prisma.review.delete({ where: { id } });
}
//# sourceMappingURL=review.service.js.map