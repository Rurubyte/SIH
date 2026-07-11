import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env";
import { generalLimiter } from "./middleware/rateLimiter.middleware";
import { errorHandler } from "./middleware/errorHandler.middleware";
import { adminRouter } from "./modules/admin/admin.routes";
import { aiRouter } from "./modules/ai/ai.routes";
import { authRouter } from "./modules/auth/auth.routes";
import { bookingsRouter } from "./modules/bookings/booking.routes";
import { listingsRouter } from "./modules/listings/listing.routes";
import { maintenanceRouter } from "./modules/maintenance/maintenance.routes";
import { messagesRouter } from "./modules/messages/message.routes";
import { notificationsRouter } from "./modules/notifications/notification.routes";
import { paymentsRouter } from "./modules/payments/payment.routes";
import { paymentWebhookRouter } from "./modules/payments/payment.webhook.routes";
import { profilesRouter } from "./modules/profiles/profile.routes";
import { reviewsRouter } from "./modules/reviews/review.routes";
import { roommatesRouter } from "./modules/roommates/roommate.routes";
import { usersRouter } from "./modules/users/users.routes";

export function createApp(): express.Express {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
    }),
  );
  app.use("/api/v1/payments/webhook", express.raw({ type: "application/json" }), paymentWebhookRouter);
  app.use(express.json({ limit: "10mb" }));
  app.use(cookieParser());
  app.use(compression());
  app.use(generalLimiter);

  app.get("/health", (_req, res) => {
    res.status(200).json({ success: true, message: "RoomVaasi API healthy" });
  });

  const api = express.Router();
  api.use("/auth", authRouter);
  api.use("/users", usersRouter);
  api.use("/profiles", profilesRouter);
  api.use("/listings", listingsRouter);
  api.use("/roommates", roommatesRouter);
  api.use("/bookings", bookingsRouter);
  api.use("/payments", paymentsRouter);
  api.use("/messages", messagesRouter);
  api.use("/notifications", notificationsRouter);
  api.use("/reviews", reviewsRouter);
  api.use("/ai", aiRouter);
  api.use("/admin", adminRouter);
  api.use("/maintenance", maintenanceRouter);

  app.use("/api/v1", api);

  app.use(errorHandler);
  return app;
}
