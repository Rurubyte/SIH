import type { Request, Response } from "express";
import { prisma } from "../../config/db";
import { ERROR_CODES } from "../../constants/errorCodes";
import { sendError, sendSuccess } from "../../utils/response.utils";

export async function list(req: Request, res: Response): Promise<void> {
  if (!req.user) return;
  const rows = await prisma.notification.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  sendSuccess(res, rows, "Notifications");
}

export async function readOne(req: Request, res: Response): Promise<void> {
  if (!req.user) return;
  const updated = await prisma.notification.updateMany({
    where: { id: req.params.id as string, userId: req.user.id },
    data: { isRead: true, readAt: new Date() },
  });
  if (!updated.count) {
    sendError(res, ERROR_CODES.USER_001, "Notification not found", 404);
    return;
  }
  sendSuccess(res, null, "Marked read");
}

export async function readAll(req: Request, res: Response): Promise<void> {
  if (!req.user) return;
  await prisma.notification.updateMany({
    where: { userId: req.user.id },
    data: { isRead: true, readAt: new Date() },
  });
  sendSuccess(res, null, "All read");
}

export async function remove(req: Request, res: Response): Promise<void> {
  if (!req.user) return;
  await prisma.notification.deleteMany({
    where: { id: req.params.id as string, userId: req.user.id },
  });
  sendSuccess(res, null, "Deleted");
}
