import crypto from "node:crypto";
import {
  BookingStatus,
  NotificationType,
  PaymentStatus,
} from "@prisma/client";
import { prisma } from "../../config/db";
import { env } from "../../config/env";
import { getRazorpay } from "../../config/razorpay";
import { ERROR_CODES } from "../../constants/errorCodes";
import { sendMail } from "../../utils/email.utils";
import { logger } from "../../utils/logger";

export async function history(userId: string) {
  return prisma.payment.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { booking: true },
  });
}

export async function detailPayment(id: string, userId: string, role: string) {
  const payment = await prisma.payment.findUnique({ where: { id }, include: { booking: true } });
  if (!payment || (payment.userId !== userId && role !== "ADMIN")) {
    const err = new Error("Payment not found");
    (err as Error & { code: string }).code = ERROR_CODES.PAYMENT_001;
    throw err;
  }
  return payment;
}

export async function createOrder(input: {
  userId: string;
  bookingId?: string;
  amountPaise: number;
  currency: string;
  type: string;
}) {
  const rz = getRazorpay();
  if (!rz) {
    const err = new Error("Payments unavailable");
    (err as Error & { code: string }).code = ERROR_CODES.PAYMENT_003;
    throw err;
  }
  try {
    const order = await rz.orders.create({
      amount: input.amountPaise,
      currency: input.currency,
      receipt: `${input.userId.slice(0, 8)}_${Date.now()}`,
      notes: { bookingId: input.bookingId ?? "" },
    });
    const payment = await prisma.payment.create({
      data: {
        userId: input.userId,
        bookingId: input.bookingId,
        amount: input.amountPaise,
        currency: input.currency,
        status: PaymentStatus.PENDING,
        type: input.type,
        razorpayOrderId: order.id,
      },
    });
    return { orderId: order.id, paymentId: payment.id };
  } catch (err) {
    logger.error({ err }, "Razorpay order failed");
    const e = new Error("Order creation failed");
    (e as Error & { code: string }).code = ERROR_CODES.PAYMENT_003;
    throw e;
  }
}

export async function verifyPayment(input: {
  userId: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}) {
  if (!env.RAZORPAY_KEY_SECRET) {
    const err = new Error("Payments unavailable");
    (err as Error & { code: string }).code = ERROR_CODES.PAYMENT_003;
    throw err;
  }
  const body = `${input.razorpay_order_id}|${input.razorpay_payment_id}`;
  const expected = crypto
    .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest("hex");
  if (expected !== input.razorpay_signature) {
    const err = new Error("Invalid signature");
    (err as Error & { code: string }).code = ERROR_CODES.PAYMENT_002;
    throw err;
  }
  const payment = await prisma.payment.findFirst({
    where: { razorpayOrderId: input.razorpay_order_id, userId: input.userId },
    include: { booking: true },
  });
  if (!payment) {
    const err = new Error("Payment not found");
    (err as Error & { code: string }).code = ERROR_CODES.PAYMENT_001;
    throw err;
  }
  const updated = await prisma.payment.update({
    where: { id: payment.id },
    data: {
      status: PaymentStatus.SUCCESS,
      razorpayPaymentId: input.razorpay_payment_id,
      razorpaySignature: input.razorpay_signature,
    },
  });
  if (payment.bookingId) {
    await prisma.booking.update({
      where: { id: payment.bookingId },
      data: { status: BookingStatus.CONFIRMED },
    });
  }
  await prisma.notification.create({
    data: {
      userId: payment.userId,
      type: NotificationType.PAYMENT_SUCCESS,
      title: "Payment successful",
      body: `Payment ${payment.type} completed`,
      data: { paymentId: payment.id },
    },
  });
  await sendMail({
    to: (await prisma.user.findUnique({ where: { id: payment.userId } }))?.email ?? "",
    subject: "Payment receipt — RoomVaasi",
    html: `<p>Payment recorded for order ${input.razorpay_order_id}</p>`,
  }).catch(() => undefined);
  return updated;
}

export async function refundPayment(id: string) {
  const rz = getRazorpay();
  if (!rz) {
    const err = new Error("Payments unavailable");
    (err as Error & { code: string }).code = ERROR_CODES.PAYMENT_003;
    throw err;
  }
  const payment = await prisma.payment.findUnique({ where: { id } });
  if (!payment?.razorpayPaymentId) {
    const err = new Error("Payment not found");
    (err as Error & { code: string }).code = ERROR_CODES.PAYMENT_001;
    throw err;
  }
  await rz.payments.refund(payment.razorpayPaymentId, {
    amount: payment.amount,
    speed: "optimum",
  });
  return prisma.payment.update({
    where: { id },
    data: { status: PaymentStatus.REFUNDED },
  });
}
