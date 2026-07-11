import { z } from "zod";

export const createReviewSchema = z.object({
  listingId: z.string().optional(),
  receiverId: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
  type: z.enum(["listing", "roommate", "host"]),
});

export const updateReviewSchema = createReviewSchema.partial();
