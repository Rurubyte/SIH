import type { Request, Response } from "express";
import type { z } from "zod";
import { ERROR_CODES } from "../../constants/errorCodes";
import { sendError, sendSuccess } from "../../utils/response.utils";
import type { maintenanceCreateSchema, maintenanceUpdateSchema } from "./maintenance.schema";
import {
  createRequest,
  detail,
  listForUser,
  remove,
  updateRequest,
} from "./maintenance.service";

export async function list(req: Request, res: Response): Promise<void> {
  if (!req.user) return;
  const rows = await listForUser(req.user.id, [req.user.role]);
  sendSuccess(res, rows, "Maintenance requests");
}

export async function create(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const body = req.validatedBody as z.infer<typeof maintenanceCreateSchema>;
    const row = await createRequest({
      userId: req.user.id,
      roles: [req.user.role],
      listingId: body.listingId,
      title: body.title,
      description: body.description,
      priority: body.priority,
      imageUrls: body.imageUrls,
    });
    sendSuccess(res, row, "Created", 201);
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.LISTING_001;
    sendError(res, code, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function getOne(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const row = await detail(req.params.id as string, req.user.id, [req.user.role]);
    sendSuccess(res, row, "Detail");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.LISTING_001;
    sendError(res, code, err instanceof Error ? err.message : "Failed", 404);
  }
}

export async function patch(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const body = req.validatedBody as z.infer<typeof maintenanceUpdateSchema>;
    const row = await updateRequest(req.params.id as string, req.user.id, [req.user.role], body);
    sendSuccess(res, row, "Updated");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.AUTH_006;
    sendError(res, code, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function destroy(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    await remove(req.params.id as string, req.user.id, [req.user.role]);
    sendSuccess(res, null, "Deleted");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.AUTH_006;
    sendError(res, code, err instanceof Error ? err.message : "Failed", 400);
  }
}
