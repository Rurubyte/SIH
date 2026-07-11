"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.history = history;
exports.detailPayment = detailPayment;
exports.createOrder = createOrder;
exports.verifyPayment = verifyPayment;
exports.refundPayment = refundPayment;
const node_crypto_1 = __importDefault(require("node:crypto"));
const client_1 = require("@prisma/client");
const db_1 = require("../../config/db");
const env_1 = require("../../config/env");
const razorpay_1 = require("../../config/razorpay");
const errorCodes_1 = require("../../constants/errorCodes");
const email_utils_1 = require("../../utils/email.utils");
const logger_1 = require("../../utils/logger");
async function history(userId) {
    return db_1.prisma.payment.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        include: { booking: true },
    });
}
async function detailPayment(id, userId, role) {
    const payment = await db_1.prisma.payment.findUnique({ where: { id }, include: { booking: true } });
    if (!payment || (payment.userId !== userId && role !== "ADMIN")) {
        const err = new Error("Payment not found");
        err.code = errorCodes_1.ERROR_CODES.PAYMENT_001;
        throw err;
    }
    return payment;
}
async function createOrder(input) {
    const rz = (0, razorpay_1.getRazorpay)();
    if (!rz) {
        const err = new Error("Payments unavailable");
        err.code = errorCodes_1.ERROR_CODES.PAYMENT_003;
        throw err;
    }
    try {
        const order = await rz.orders.create({
            amount: input.amountPaise,
            currency: input.currency,
            receipt: `${input.userId.slice(0, 8)}_${Date.now()}`,
            notes: { bookingId: input.bookingId ?? "" },
        });
        const payment = await db_1.prisma.payment.create({
            data: {
                userId: input.userId,
                bookingId: input.bookingId,
                amount: input.amountPaise,
                currency: input.currency,
                status: client_1.PaymentStatus.PENDING,
                type: input.type,
                razorpayOrderId: order.id,
            },
        });
        return { orderId: order.id, paymentId: payment.id };
    }
    catch (err) {
        logger_1.logger.error({ err }, "Razorpay order failed");
        const e = new Error("Order creation failed");
        e.code = errorCodes_1.ERROR_CODES.PAYMENT_003;
        throw e;
    }
}
async function verifyPayment(input) {
    if (!env_1.env.RAZORPAY_KEY_SECRET) {
        const err = new Error("Payments unavailable");
        err.code = errorCodes_1.ERROR_CODES.PAYMENT_003;
        throw err;
    }
    const body = `${input.razorpay_order_id}|${input.razorpay_payment_id}`;
    const expected = node_crypto_1.default
        .createHmac("sha256", env_1.env.RAZORPAY_KEY_SECRET)
        .update(body)
        .digest("hex");
    if (expected !== input.razorpay_signature) {
        const err = new Error("Invalid signature");
        err.code = errorCodes_1.ERROR_CODES.PAYMENT_002;
        throw err;
    }
    const payment = await db_1.prisma.payment.findFirst({
        where: { razorpayOrderId: input.razorpay_order_id, userId: input.userId },
        include: { booking: true },
    });
    if (!payment) {
        const err = new Error("Payment not found");
        err.code = errorCodes_1.ERROR_CODES.PAYMENT_001;
        throw err;
    }
    const updated = await db_1.prisma.payment.update({
        where: { id: payment.id },
        data: {
            status: client_1.PaymentStatus.SUCCESS,
            razorpayPaymentId: input.razorpay_payment_id,
            razorpaySignature: input.razorpay_signature,
        },
    });
    if (payment.bookingId) {
        await db_1.prisma.booking.update({
            where: { id: payment.bookingId },
            data: { status: client_1.BookingStatus.CONFIRMED },
        });
    }
    await db_1.prisma.notification.create({
        data: {
            userId: payment.userId,
            type: client_1.NotificationType.PAYMENT_SUCCESS,
            title: "Payment successful",
            body: `Payment ${payment.type} completed`,
            data: { paymentId: payment.id },
        },
    });
    await (0, email_utils_1.sendMail)({
        to: (await db_1.prisma.user.findUnique({ where: { id: payment.userId } }))?.email ?? "",
        subject: "Payment receipt — RoomVaasi",
        html: `<p>Payment recorded for order ${input.razorpay_order_id}</p>`,
    }).catch(() => undefined);
    return updated;
}
async function refundPayment(id) {
    const rz = (0, razorpay_1.getRazorpay)();
    if (!rz) {
        const err = new Error("Payments unavailable");
        err.code = errorCodes_1.ERROR_CODES.PAYMENT_003;
        throw err;
    }
    const payment = await db_1.prisma.payment.findUnique({ where: { id } });
    if (!payment?.razorpayPaymentId) {
        const err = new Error("Payment not found");
        err.code = errorCodes_1.ERROR_CODES.PAYMENT_001;
        throw err;
    }
    await rz.payments.refund(payment.razorpayPaymentId, {
        amount: payment.amount,
        speed: "optimum",
    });
    return db_1.prisma.payment.update({
        where: { id },
        data: { status: client_1.PaymentStatus.REFUNDED },
    });
}
//# sourceMappingURL=payment.service.js.map