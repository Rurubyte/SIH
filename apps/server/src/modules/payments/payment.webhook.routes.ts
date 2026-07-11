import { Router } from "express";
import { webhook } from "./payment.controller";

export const paymentWebhookRouter = Router();

paymentWebhookRouter.post("/", webhook);
