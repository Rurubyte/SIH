"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listPayments = listPayments;
exports.create = create;
exports.verify = verify;
exports.detail = detail;
exports.refund = refund;
exports.webhook = webhook;
const node_crypto_1 = __importDefault(require("node:crypto"));
const errorCodes_1 = require("../../constants/errorCodes");
const env_1 = require("../../config/env");
const logger_1 = require("../../utils/logger");
const response_utils_1 = require("../../utils/response.utils");
const payment_service_1 = require("./payment.service");
async function listPayments(req, res) {
    if (!req.user)
        return;
    const rows = await (0, payment_service_1.history)(req.user.id);
    (0, response_utils_1.sendSuccess)(res, rows, "Payments");
}
async function create(req, res) {
    try {
        if (!req.user)
            return;
        const body = req.validatedBody;
        const order = await (0, payment_service_1.createOrder)({
            userId: req.user.id,
            bookingId: body.bookingId,
            amountPaise: body.amountPaise,
            currency: body.currency,
            type: body.type,
        });
        (0, response_utils_1.sendSuccess)(res, order, "Order created");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.PAYMENT_003;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function verify(req, res) {
    try {
        if (!req.user)
            return;
        const body = req.validatedBody;
        const payment = await (0, payment_service_1.verifyPayment)({ userId: req.user.id, ...body });
        (0, response_utils_1.sendSuccess)(res, payment, "Payment verified");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.PAYMENT_002;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "Verify failed", 400);
    }
}
async function detail(req, res) {
    try {
        if (!req.user)
            return;
        const payment = await (0, payment_service_1.detailPayment)(req.params.id, req.user.id, req.user.role);
        (0, response_utils_1.sendSuccess)(res, payment, "Payment detail");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.PAYMENT_001, err instanceof Error ? err.message : "Not found", 404);
    }
}
async function refund(req, res) {
    try {
        if (!req.user)
            return;
        if (req.user.role !== "ADMIN") {
            (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.AUTH_006, "Admin only", 403);
            return;
        }
        const payment = await (0, payment_service_1.refundPayment)(req.params.id);
        (0, response_utils_1.sendSuccess)(res, payment, "Refund initiated");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.PAYMENT_001, err instanceof Error ? err.message : "Refund failed", 400);
    }
}
async function webhook(req, res) {
    const signature = req.headers["x-razorpay-signature"];
    if (!env_1.env.RAZORPAY_WEBHOOK_SECRET || typeof signature !== "string") {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.PAYMENT_002, "Webhook misconfigured", 400);
        return;
    }
    const rawBody = req.body;
    const expected = node_crypto_1.default
        .createHmac("sha256", env_1.env.RAZORPAY_WEBHOOK_SECRET)
        .update(rawBody)
        .digest("hex");
    if (expected !== signature) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.PAYMENT_002, "Invalid webhook signature", 400);
        return;
    }
    try {
        const payload = JSON.parse(rawBody.toString("utf8"));
        logger_1.logger.info({ event: payload.event }, "Razorpay webhook");
        (0, response_utils_1.sendSuccess)(res, { received: true }, "Webhook processed");
    }
    catch {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.PAYMENT_001, "Invalid webhook payload", 400);
    }
}
//# sourceMappingURL=payment.controller.js.map