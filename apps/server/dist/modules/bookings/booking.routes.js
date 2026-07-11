"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bookingsRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../middleware/auth.middleware");
const validate_middleware_1 = require("../../middleware/validate.middleware");
const booking_controller_1 = require("./booking.controller");
const booking_schema_1 = require("./booking.schema");
exports.bookingsRouter = (0, express_1.Router)();
exports.bookingsRouter.get("/", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, booking_controller_1.list);
exports.bookingsRouter.post("/", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, (0, validate_middleware_1.validateBody)(booking_schema_1.createBookingSchema), booking_controller_1.create);
exports.bookingsRouter.get("/:id", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, booking_controller_1.getOne);
exports.bookingsRouter.put("/:id/confirm", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, booking_controller_1.confirmBooking);
exports.bookingsRouter.put("/:id/reject", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, booking_controller_1.rejectBooking);
exports.bookingsRouter.put("/:id/cancel", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, booking_controller_1.cancelBooking);
exports.bookingsRouter.put("/:id/complete", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, booking_controller_1.completeBooking);
//# sourceMappingURL=booking.routes.js.map