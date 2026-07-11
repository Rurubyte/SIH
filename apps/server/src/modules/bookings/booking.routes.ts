import { Router } from "express";
import {
  authenticateToken,
  checkBan,
  loadUser,
} from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import {
  cancelBooking,
  completeBooking,
  confirmBooking,
  create,
  getOne,
  list,
  rejectBooking,
} from "./booking.controller";
import { createBookingSchema } from "./booking.schema";

export const bookingsRouter = Router();

bookingsRouter.get("/", authenticateToken, loadUser, checkBan, list);
bookingsRouter.post(
  "/",
  authenticateToken,
  loadUser,
  checkBan,
  validateBody(createBookingSchema),
  create,
);
bookingsRouter.get("/:id", authenticateToken, loadUser, checkBan, getOne);
bookingsRouter.put("/:id/confirm", authenticateToken, loadUser, checkBan, confirmBooking);
bookingsRouter.put("/:id/reject", authenticateToken, loadUser, checkBan, rejectBooking);
bookingsRouter.put("/:id/cancel", authenticateToken, loadUser, checkBan, cancelBooking);
bookingsRouter.put("/:id/complete", authenticateToken, loadUser, checkBan, completeBooking);
