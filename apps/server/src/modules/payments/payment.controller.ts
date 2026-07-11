import crypto from "node:crypto";
import type { Request, Response } from "express";
import type { z } from "zod";
import { ERROR_CODES } from "../../constants/errorCodes";
import { env } from "../../config/env";
import { logger } from "../../utils/logger";
import { sendError, sendSuccess } from "../../utils/response.utils";
import type { createOrderSchema, verifyPaymentSchema } from "./payment.schema";
import {
  createOrder,
  detailPayment,
  history,
  refundPayment,
  verifyPayment,
} from "./payment.service";

export async function listPayments(req: Request, res: Response): Promise<void> {
  if (!req.user) return;
  const rows = await history(req.user.id);
  sendSuccess(res, rows, "Payments");
}

export async function create(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const body = req.validatedBody as z.infer<typeof createOrderSchema>;
    const order = await createOrder({
      userId: req.user.id,
      bookingId: body.bookingId,
      amountPaise: body.amountPaise,
      currency: body.currency,
      type: body.type,
    });
    sendSuccess(res, order, "Order created");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.PAYMENT_003;
    sendError(res, code, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function verify(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const body = req.validatedBody as z.infer<typeof verifyPaymentSchema>;
    const payment = await verifyPayment({ userId: req.user.id, ...body });
    sendSuccess(res, payment, "Payment verified");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.PAYMENT_002;
    sendError(res, code, err instanceof Error ? err.message : "Verify failed", 400);
  }
}

export async function detail(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const payment = await detailPayment(req.params.id as string, req.user.id, req.user.role);
    sendSuccess(res, payment, "Payment detail");
  } catch (err) {
    sendError(res, ERROR_CODES.PAYMENT_001, err instanceof Error ? err.message : "Not found", 404);
  }
}

export async function refund(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    if (req.user.role !== "ADMIN") {
      sendError(res, ERROR_CODES.AUTH_006, "Admin only", 403);
      return;
    }
    const payment = await refundPayment(req.params.id as string);
    sendSuccess(res, payment, "Refund initiated");
  } catch (err) {
    sendError(res, ERROR_CODES.PAYMENT_001, err instanceof Error ? err.message : "Refund failed", 400);
  }
}

export async function webhook(req: Request, res: Response): Promise<void> {
  const signature = req.headers["x-razorpay-signature"];
  if (!env.RAZORPAY_WEBHOOK_SECRET || typeof signature !== "string") {
    sendError(res, ERROR_CODES.PAYMENT_002, "Webhook misconfigured", 400);
    return;
  }
  const rawBody = req.body as Buffer;
  const expected = crypto
    .createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");
  if (expected !== signature) {
    sendError(res, ERROR_CODES.PAYMENT_002, "Invalid webhook signature", 400);
    return;
  }
  try {
    const payload = JSON.parse(rawBody.toString("utf8")) as {
      event?: string;
      payload?: { payment?: { entity?: { order_id?: string; id?: string } } };
    };
    logger.info({ event: payload.event }, "Razorpay webhook");
    sendSuccess(res, { received: true }, "Webhook processed");
  } catch {
    sendError(res, ERROR_CODES.PAYMENT_001, "Invalid webhook payload", 400);
  }
}
