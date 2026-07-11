import { Router } from "express";
import {
  authenticateToken,
  checkBan,
  loadUser,
} from "../../middleware/auth.middleware";
import { aiLimiter } from "../../middleware/rateLimiter.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import {
  analyzeHandler,
  explainHandler,
  listingDescHandler,
  matchRoommatesHandler,
  onboardingHandler,
  recommendHandler,
  smartSearchHandler,
} from "./ai.controller";
import {
  aiChatSchema,
  aiCompatibilitySchema,
  aiListingGenSchema,
  aiSmartSearchSchema,
  aiTargetSchema,
} from "./ai.schema";

export const aiRouter = Router();

aiRouter.post(
  "/match-roommates",
  authenticateToken,
  loadUser,
  checkBan,
  aiLimiter,
  validateBody(aiTargetSchema),
  matchRoommatesHandler,
);
aiRouter.post(
  "/recommend-listings",
  authenticateToken,
  loadUser,
  checkBan,
  aiLimiter,
  recommendHandler,
);
aiRouter.post(
  "/analyze-profile",
  authenticateToken,
  loadUser,
  checkBan,
  aiLimiter,
  analyzeHandler,
);
aiRouter.post(
  "/explain-compatibility",
  authenticateToken,
  loadUser,
  checkBan,
  aiLimiter,
  validateBody(aiCompatibilitySchema),
  explainHandler,
);
aiRouter.post(
  "/smart-search",
  authenticateToken,
  loadUser,
  checkBan,
  aiLimiter,
  validateBody(aiSmartSearchSchema),
  smartSearchHandler,
);
aiRouter.post(
  "/onboarding-assistant",
  authenticateToken,
  loadUser,
  checkBan,
  aiLimiter,
  validateBody(aiChatSchema),
  onboardingHandler,
);
aiRouter.post(
  "/generate-listing-desc",
  authenticateToken,
  loadUser,
  checkBan,
  aiLimiter,
  validateBody(aiListingGenSchema),
  listingDescHandler,
);
