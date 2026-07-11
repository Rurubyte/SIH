import type { Request, Response } from "express";
import type { z } from "zod";
import { ERROR_CODES } from "../../constants/errorCodes";
import { uploadLimiter } from "../../middleware/rateLimiter.middleware";
import { uploadDocument, uploadImage } from "../../middleware/upload.middleware";
import { sendError, sendSuccess } from "../../utils/response.utils";
import type { profileUpdateSchema } from "./profile.schema";
import {
  getMyProfile,
  publicProfile,
  updateMyProfile,
  uploadAvatar,
  uploadVerificationDoc,
} from "./profile.service";

export async function meGet(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const profile = await getMyProfile(req.user.id);
    sendSuccess(res, profile, "Profile fetched");
  } catch (err) {
    sendError(res, ERROR_CODES.USER_001, err instanceof Error ? err.message : "Error", 404);
  }
}

export async function mePut(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const body = req.validatedBody as z.infer<typeof profileUpdateSchema>;
    const updated = await updateMyProfile(req.user.id, body);
    sendSuccess(res, updated, "Profile updated");
  } catch (err) {
    sendError(res, ERROR_CODES.USER_001, err instanceof Error ? err.message : "Error", 400);
  }
}

export async function meAvatar(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const file = req.file;
    if (!file) {
      sendError(res, ERROR_CODES.UPLOAD_002, "File required", 400);
      return;
    }
    const updated = await uploadAvatar(req.user.id, file.buffer);
    sendSuccess(res, updated, "Avatar uploaded");
  } catch (err) {
    sendError(res, ERROR_CODES.UPLOAD_002, err instanceof Error ? err.message : "Upload failed", 400);
  }
}

export async function meVerify(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const file = req.file;
    if (!file) {
      sendError(res, ERROR_CODES.UPLOAD_002, "File required", 400);
      return;
    }
    const updated = await uploadVerificationDoc(req.user.id, file.buffer, file.mimetype);
    sendSuccess(res, updated, "Document uploaded");
  } catch (err) {
    sendError(res, ERROR_CODES.UPLOAD_002, err instanceof Error ? err.message : "Upload failed", 400);
  }
}

export async function publicGet(req: Request, res: Response): Promise<void> {
  try {
    const profile = await publicProfile(req.params.userId as string);
    sendSuccess(res, profile, "Public profile");
  } catch (err) {
    sendError(res, ERROR_CODES.USER_001, err instanceof Error ? err.message : "Not found", 404);
  }
}

export const avatarUploadHandlers = [uploadLimiter, uploadImage.single("file")] as const;
export const verifyUploadHandlers = [uploadLimiter, uploadDocument.single("file")] as const;
