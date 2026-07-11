"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const compression_1 = __importDefault(require("compression"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const env_1 = require("./config/env");
const rateLimiter_middleware_1 = require("./middleware/rateLimiter.middleware");
const errorHandler_middleware_1 = require("./middleware/errorHandler.middleware");
const admin_routes_1 = require("./modules/admin/admin.routes");
const ai_routes_1 = require("./modules/ai/ai.routes");
const auth_routes_1 = require("./modules/auth/auth.routes");
const booking_routes_1 = require("./modules/bookings/booking.routes");
const listing_routes_1 = require("./modules/listings/listing.routes");
const maintenance_routes_1 = require("./modules/maintenance/maintenance.routes");
const message_routes_1 = require("./modules/messages/message.routes");
const notification_routes_1 = require("./modules/notifications/notification.routes");
const payment_routes_1 = require("./modules/payments/payment.routes");
const payment_webhook_routes_1 = require("./modules/payments/payment.webhook.routes");
const profile_routes_1 = require("./modules/profiles/profile.routes");
const review_routes_1 = require("./modules/reviews/review.routes");
const roommate_routes_1 = require("./modules/roommates/roommate.routes");
const users_routes_1 = require("./modules/users/users.routes");
function createApp() {
    const app = (0, express_1.default)();
    app.use((0, helmet_1.default)());
    app.use((0, cors_1.default)({
        origin: env_1.env.CLIENT_URL,
        credentials: true,
    }));
    app.use("/api/v1/payments/webhook", express_1.default.raw({ type: "application/json" }), payment_webhook_routes_1.paymentWebhookRouter);
    app.use(express_1.default.json({ limit: "10mb" }));
    app.use((0, cookie_parser_1.default)());
    app.use((0, compression_1.default)());
    app.use(rateLimiter_middleware_1.generalLimiter);
    app.get("/health", (_req, res) => {
        res.status(200).json({ success: true, message: "RoomVaasi API healthy" });
    });
    const api = express_1.default.Router();
    api.use("/auth", auth_routes_1.authRouter);
    api.use("/users", users_routes_1.usersRouter);
    api.use("/profiles", profile_routes_1.profilesRouter);
    api.use("/listings", listing_routes_1.listingsRouter);
    api.use("/roommates", roommate_routes_1.roommatesRouter);
    api.use("/bookings", booking_routes_1.bookingsRouter);
    api.use("/payments", payment_routes_1.paymentsRouter);
    api.use("/messages", message_routes_1.messagesRouter);
    api.use("/notifications", notification_routes_1.notificationsRouter);
    api.use("/reviews", review_routes_1.reviewsRouter);
    api.use("/ai", ai_routes_1.aiRouter);
    api.use("/admin", admin_routes_1.adminRouter);
    api.use("/maintenance", maintenance_routes_1.maintenanceRouter);
    app.use("/api/v1", api);
    app.use(errorHandler_middleware_1.errorHandler);
    return app;
}
//# sourceMappingURL=app.js.map