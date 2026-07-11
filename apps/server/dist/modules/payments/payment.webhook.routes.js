"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paymentWebhookRouter = void 0;
const express_1 = require("express");
const payment_controller_1 = require("./payment.controller");
exports.paymentWebhookRouter = (0, express_1.Router)();
exports.paymentWebhookRouter.post("/", payment_controller_1.webhook);
//# sourceMappingURL=payment.webhook.routes.js.map