"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paymentsRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../middleware/auth.middleware");
const validate_middleware_1 = require("../../middleware/validate.middleware");
const payment_controller_1 = require("./payment.controller");
const payment_schema_1 = require("./payment.schema");
exports.paymentsRouter = (0, express_1.Router)();
exports.paymentsRouter.get("/", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, payment_controller_1.listPayments);
exports.paymentsRouter.post("/create-order", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, (0, validate_middleware_1.validateBody)(payment_schema_1.createOrderSchema), payment_controller_1.create);
exports.paymentsRouter.post("/verify", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, (0, validate_middleware_1.validateBody)(payment_schema_1.verifyPaymentSchema), payment_controller_1.verify);
exports.paymentsRouter.get("/:id", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, payment_controller_1.detail);
exports.paymentsRouter.post("/:id/refund", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, payment_controller_1.refund);
//# sourceMappingURL=payment.routes.js.map