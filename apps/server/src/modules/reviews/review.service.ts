import { prisma } from "../../config/db";
import { ERROR_CODES } from "../../constants/errorCodes";
import { sanitizeRichText } from "../../utils/sanitizeInput";

export async function listingReviews(listingId: string) {
  return prisma.review.findMany({
    where: { listingId },
    orderBy: { createdAt: "desc" },
    include: { giver: { select: { id: true, email: true, profile: true } } },
  });
}

export async function userReviews(userId: string) {
  return prisma.review.findMany({
    where: { receiverId: userId },
    orderBy: { createdAt: "desc" },
    include: { giver: { select: { id: true, email: true, profile: true } } },
  });
}

export async function createReview(input: {
  giverId: string;
  listingId?: string;
  receiverId: string;
  rating: number;
  comment?: string;
  type: string;
}) {
  return prisma.review.create({
    data: {
      giverId: input.giverId,
      listingId: input.listingId,
      receiverId: input.receiverId,
      rating: input.rating,
      comment: input.comment ? sanitizeRichText(input.comment) : undefined,
      type: input.type,
    },
  });
}

export async function updateReview(
  id: string,
  userId: string,
  patch: { rating?: number; comment?: string; type?: string },
) {
  const existing = await prisma.review.findUnique({ where: { id } });
  if (!existing || existing.giverId !== userId) {
    const err = new Error("Review not found");
    (err as Error & { code: string }).code = ERROR_CODES.USER_001;
    throw err;
  }
  return prisma.review.update({
    where: { id },
    data: {
      ...(patch.rating !== undefined ? { rating: patch.rating } : {}),
      ...(patch.comment !== undefined
        ? { comment: sanitizeRichText(patch.comment) }
        : {}),
      ...(patch.type !== undefined ? { type: patch.type } : {}),
    },
  });
}

export async function deleteReview(id: string, userId: string) {
  const existing = await prisma.review.findUnique({ where: { id } });
  if (!existing || existing.giverId !== userId) {
    const err = new Error("Review not found");
    (err as Error & { code: string }).code = ERROR_CODES.USER_001;
    throw err;
  }
  await prisma.review.delete({ where: { id } });
}
