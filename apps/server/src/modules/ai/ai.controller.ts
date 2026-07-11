import type { Request, Response } from "express";
import type { z } from "zod";
import { ERROR_CODES } from "../../constants/errorCodes";
import { sendError, sendSuccess } from "../../utils/response.utils";
import type {
  aiChatSchema,
  aiCompatibilitySchema,
  aiListingGenSchema,
  aiSmartSearchSchema,
  aiTargetSchema,
} from "./ai.schema";
import {
  analyzeProfile,
  explainCompatibilityPair,
  generateListingDescription,
  matchRoommates,
  onboardingAssistantReply,
  recommendListings,
  smartSearchConversion,
} from "./ai.service";

export async function matchRoommatesHandler(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const body = req.validatedBody as z.infer<typeof aiTargetSchema>;
    const data = await matchRoommates(body.targetUserId ?? req.user.id);
    sendSuccess(res, data, "Matches ready");
  } catch {
    sendError(res, ERROR_CODES.AI_001, "Unable to compute matches", 503);
  }
}

export async function recommendHandler(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const text = await recommendListings(req.user.id);
    sendSuccess(res, { text }, "Recommendations");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.AI_001;
    sendError(res, code, err instanceof Error ? err.message : "AI failure", 503);
  }
}

export async function analyzeHandler(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const text = await analyzeProfile(req.user.id);
    sendSuccess(res, { text }, "Analysis ready");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.AI_001;
    sendError(res, code, err instanceof Error ? err.message : "AI failure", 503);
  }
}

export async function explainHandler(req: Request, res: Response): Promise<void> {
  try {
    const body = req.validatedBody as z.infer<typeof aiCompatibilitySchema>;
    const text = await explainCompatibilityPair(body.userAId, body.userBId);
    sendSuccess(res, { text }, "Explanation ready");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.AI_001;
    sendError(res, code, err instanceof Error ? err.message : "AI failure", 503);
  }
}

export async function smartSearchHandler(req: Request, res: Response): Promise<void> {
  try {
    const body = req.validatedBody as z.infer<typeof aiSmartSearchSchema>;
    const text = await smartSearchConversion(body.query);
    sendSuccess(res, { text }, "Structured intent");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.AI_001;
    sendError(res, code, err instanceof Error ? err.message : "AI failure", 503);
  }
}

export async function onboardingHandler(req: Request, res: Response): Promise<void> {
  try {
    const body = req.validatedBody as z.infer<typeof aiChatSchema>;
    const text = await onboardingAssistantReply(body.message);
    sendSuccess(res, { text }, "Assistant reply");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.AI_001;
    sendError(res, code, err instanceof Error ? err.message : "AI failure", 503);
  }
}

export async function listingDescHandler(req: Request, res: Response): Promise<void> {
  try {
    const body = req.validatedBody as z.infer<typeof aiListingGenSchema>;
    const text = await generateListingDescription({
      title: body.title,
      highlights: body.highlights,
    });
    sendSuccess(res, { text }, "Description generated");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.AI_001;
    sendError(res, code, err instanceof Error ? err.message : "AI failure", 503);
  }
}
