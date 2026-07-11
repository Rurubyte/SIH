import { z } from "zod";

export const createOrderSchema = z.object({
  bookingId: z.string().optional(),
  amountPaise: z.number().positive(),
  currency: z.string().default("INR"),
  type: z.enum(["rent", "deposit", "subscription"]),
});

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string(),
  razorpay_payment_id: z.string(),
  razorpay_signature: z.string(),
});
