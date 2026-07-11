import { Router } from "express";
import {
  authenticateToken,
  checkBan,
  loadUser,
} from "../../middleware/auth.middleware";
import { aiLimiter } from "../../middleware/rateLimiter.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import {
  aiMatches,
  compat,
  matches,
  profile,
  requestUser,
  requests,
  respond,
} from "./roommate.controller";
import { roommateRequestSchema, roommateRespondSchema } from "./roommate.schema";

export const roommatesRouter = Router();

roommatesRouter.get("/", authenticateToken, loadUser, checkBan, matches);
roommatesRouter.get("/ai-matches", authenticateToken, loadUser, checkBan, aiLimiter, aiMatches);
roommatesRouter.get("/requests", authenticateToken, loadUser, checkBan, requests);
roommatesRouter.get("/compatibility/:userId", authenticateToken, loadUser, checkBan, compat);
roommatesRouter.get("/:userId", profile);
roommatesRouter.post(
  "/request/:userId",
  authenticateToken,
  loadUser,
  checkBan,
  validateBody(roommateRequestSchema),
  requestUser,
);
roommatesRouter.put(
  "/request/:requestId",
  authenticateToken,
  loadUser,
  checkBan,
  validateBody(roommateRespondSchema),
  respond,
);
