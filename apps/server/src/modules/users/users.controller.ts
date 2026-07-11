import type { Request, Response } from "express";
import type { z } from "zod";
import { ERROR_CODES } from "../../constants/errorCodes";
import { sendError, sendSuccess } from "../../utils/response.utils";
import type { updateUserSchema } from "./users.schema";
import { banUser, deleteUserRecord, getUserPublic, listUsers, updateUserRecord } from "./users.service";

export async function list(req: Request, res: Response): Promise<void> {
  const result = await listUsers(req.query as { page?: string; limit?: string });
  sendSuccess(res, result.rows, "Users listed", 200, result.meta);
}

export async function getOne(req: Request, res: Response): Promise<void> {
  try {
    const user = await getUserPublic(req.params.id as string);
    sendSuccess(res, user, "User fetched");
  } catch (err) {
    sendError(
      res,
      ERROR_CODES.USER_001,
      err instanceof Error ? err.message : "Not found",
      404,
    );
  }
}

export async function patch(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const body = req.validatedBody as z.infer<typeof updateUserSchema>;
    const updated = await updateUserRecord(
      req.params.id as string,
      body,
      req.user.id,
      req.user.role,
    );
    sendSuccess(res, updated, "User updated");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.INTERNAL_ERROR;
    sendError(res, code, err instanceof Error ? err.message : "Update failed", 400);
  }
}

export async function remove(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    await deleteUserRecord(req.params.id as string, req.user.id, req.user.role);
    sendSuccess(res, null, "User deleted");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.INTERNAL_ERROR;
    sendError(res, code, err instanceof Error ? err.message : "Delete failed", 400);
  }
}

export async function ban(req: Request, res: Response): Promise<void> {
  if (!req.user) return;
  await banUser(req.params.id as string, req.user.id, true);
  sendSuccess(res, null, "User banned");
}

export async function unban(req: Request, res: Response): Promise<void> {
  if (!req.user) return;
  await banUser(req.params.id as string, req.user.id, false);
  sendSuccess(res, null, "User unbanned");
}
