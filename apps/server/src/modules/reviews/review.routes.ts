import { Router } from "express";
import {
  authenticateToken,
  checkBan,
  loadUser,
} from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { byListing, byUser, create, patch, remove } from "./review.controller";
import { createReviewSchema, updateReviewSchema } from "./review.schema";

export const reviewsRouter = Router();

reviewsRouter.get("/listings/:listingId", byListing);
reviewsRouter.get("/users/:userId", byUser);
reviewsRouter.post(
  "/",
  authenticateToken,
  loadUser,
  checkBan,
  validateBody(createReviewSchema),
  create,
);
reviewsRouter.put(
  "/:id",
  authenticateToken,
  loadUser,
  checkBan,
  validateBody(updateReviewSchema),
  patch,
);
reviewsRouter.delete("/:id", authenticateToken, loadUser, checkBan, remove);
