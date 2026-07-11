import type { Request, Response } from "express";
import type { z } from "zod";
import { ERROR_CODES } from "../../constants/errorCodes";
import { sendError, sendSuccess } from "../../utils/response.utils";
import type { createReviewSchema, updateReviewSchema } from "./review.schema";
import {
  createReview,
  deleteReview,
  listingReviews,
  updateReview,
  userReviews,
} from "./review.service";

export async function byListing(req: Request, res: Response): Promise<void> {
  const rows = await listingReviews(req.params.listingId as string);
  sendSuccess(res, rows, "Reviews");
}

export async function byUser(req: Request, res: Response): Promise<void> {
  const rows = await userReviews(req.params.userId as string);
  sendSuccess(res, rows, "Reviews");
}

export async function create(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const body = req.validatedBody as z.infer<typeof createReviewSchema>;
    const review = await createReview({
      giverId: req.user.id,
      listingId: body.listingId,
      receiverId: body.receiverId,
      rating: body.rating,
      comment: body.comment,
      type: body.type,
    });
    sendSuccess(res, review, "Review created", 201);
  } catch (err) {
    sendError(res, ERROR_CODES.USER_001, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function patch(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const body = req.validatedBody as z.infer<typeof updateReviewSchema>;
    const review = await updateReview(req.params.id as string, req.user.id, body);
    sendSuccess(res, review, "Review updated");
  } catch (err) {
    sendError(res, ERROR_CODES.USER_001, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function remove(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    await deleteReview(req.params.id as string, req.user.id);
    sendSuccess(res, null, "Deleted");
  } catch (err) {
    sendError(res, ERROR_CODES.USER_001, err instanceof Error ? err.message : "Failed", 400);
  }
}
