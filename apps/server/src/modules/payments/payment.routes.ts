import { Router } from "express";
import {
  authenticateToken,
  checkBan,
  loadUser,
} from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { create, detail, listPayments, refund, verify } from "./payment.controller";
import { createOrderSchema, verifyPaymentSchema } from "./payment.schema";

export const paymentsRouter = Router();

paymentsRouter.get("/", authenticateToken, loadUser, checkBan, listPayments);
paymentsRouter.post(
  "/create-order",
  authenticateToken,
  loadUser,
  checkBan,
  validateBody(createOrderSchema),
  create,
);
paymentsRouter.post(
  "/verify",
  authenticateToken,
  loadUser,
  checkBan,
  validateBody(verifyPaymentSchema),
  verify,
);
paymentsRouter.get("/:id", authenticateToken, loadUser, checkBan, detail);
paymentsRouter.post("/:id/refund", authenticateToken, loadUser, checkBan, refund);
