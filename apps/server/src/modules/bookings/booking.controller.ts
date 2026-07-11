import type { Request, Response } from "express";
import type { z } from "zod";
import { ERROR_CODES } from "../../constants/errorCodes";
import { sendError, sendSuccess } from "../../utils/response.utils";
import type { createBookingSchema } from "./booking.schema";
import {
  cancel,
  complete,
  confirm,
  createBooking,
  detail,
  listMine,
  reject,
} from "./booking.service";

export async function list(req: Request, res: Response): Promise<void> {
  if (!req.user) return;
  const rows = await listMine(req.user.id);
  sendSuccess(res, rows, "Bookings");
}

export async function create(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const body = req.validatedBody as z.infer<typeof createBookingSchema>;
    const booking = await createBooking({
      guestId: req.user.id,
      listingId: body.listingId,
      checkInDate: body.checkInDate,
      checkOutDate: body.checkOutDate,
      guestMessage: body.guestMessage,
    });
    sendSuccess(res, booking, "Booking created", 201);
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.BOOKING_002;
    sendError(res, code, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function getOne(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const booking = await detail(req.params.id as string, req.user.id);
    sendSuccess(res, booking, "Booking detail");
  } catch (err) {
    sendError(res, ERROR_CODES.BOOKING_001, err instanceof Error ? err.message : "Not found", 404);
  }
}

export async function confirmBooking(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const booking = await confirm(req.params.id as string, req.user.id);
    sendSuccess(res, booking, "Booking confirmed");
  } catch (err) {
    sendError(res, ERROR_CODES.BOOKING_001, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function rejectBooking(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const booking = await reject(req.params.id as string, req.user.id);
    sendSuccess(res, booking, "Booking rejected");
  } catch (err) {
    sendError(res, ERROR_CODES.BOOKING_001, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function cancelBooking(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const booking = await cancel(req.params.id as string, req.user.id);
    sendSuccess(res, booking, "Booking cancelled");
  } catch (err) {
    sendError(res, ERROR_CODES.BOOKING_001, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function completeBooking(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const booking = await complete(req.params.id as string, req.user.id);
    sendSuccess(res, booking, "Booking completed");
  } catch (err) {
    sendError(res, ERROR_CODES.BOOKING_001, err instanceof Error ? err.message : "Failed", 400);
  }
}
