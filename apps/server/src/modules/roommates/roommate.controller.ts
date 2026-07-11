import type { Request, Response } from "express";
import type { z } from "zod";
import { ERROR_CODES } from "../../constants/errorCodes";
import { sendError, sendSuccess } from "../../utils/response.utils";
import {
  compatibility,
  findMatches,
  listRequests,
  publicRoommate,
  respondRequest,
  sendRequest,
} from "./roommate.service";
import type { roommateRequestSchema, roommateRespondSchema } from "./roommate.schema";

export async function matches(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const data = await findMatches(req.user.id);
    sendSuccess(res, data, "Matches computed");
  } catch (err) {
    sendError(res, ERROR_CODES.USER_001, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function profile(req: Request, res: Response): Promise<void> {
  try {
    const profile = await publicRoommate(req.params.userId as string);
    sendSuccess(res, profile, "Roommate profile");
  } catch (err) {
    sendError(res, ERROR_CODES.USER_001, err instanceof Error ? err.message : "Not found", 404);
  }
}

export async function compat(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const score = await compatibility(req.user.id, req.params.userId as string);
    sendSuccess(res, score, "Compatibility score");
  } catch (err) {
    sendError(res, ERROR_CODES.USER_001, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function requestUser(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const body = req.validatedBody as z.infer<typeof roommateRequestSchema>;
    const record = await sendRequest(req.user.id, req.params.userId as string, body.message);
    sendSuccess(res, record, "Request sent", 201);
  } catch (err) {
    sendError(res, ERROR_CODES.USER_001, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function respond(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const body = req.validatedBody as z.infer<typeof roommateRespondSchema>;
    const record = await respondRequest(req.user.id, req.params.requestId as string, body.status);
    sendSuccess(res, record, "Request updated");
  } catch (err) {
    sendError(res, ERROR_CODES.USER_001, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function requests(req: Request, res: Response): Promise<void> {
  if (!req.user) return;
  const data = await listRequests(req.user.id);
  sendSuccess(res, data, "Requests");
}

export async function aiMatches(req: Request, res: Response): Promise<void> {
  await matches(req, res);
}
