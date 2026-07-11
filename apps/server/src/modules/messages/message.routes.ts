import { Router } from "express";
import {
  authenticateToken,
  checkBan,
  loadUser,
} from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import {
  conversationMessages,
  conversations,
  postMessage,
  read,
  removeMessage,
  start,
} from "./message.controller";
import { sendMessageSchema, startConversationSchema } from "./message.schema";

export const messagesRouter = Router();

messagesRouter.get("/conversations", authenticateToken, loadUser, checkBan, conversations);
messagesRouter.post(
  "/conversations",
  authenticateToken,
  loadUser,
  checkBan,
  validateBody(startConversationSchema),
  start,
);
messagesRouter.get(
  "/conversations/:id",
  authenticateToken,
  loadUser,
  checkBan,
  conversationMessages,
);
messagesRouter.post(
  "/conversations/:id",
  authenticateToken,
  loadUser,
  checkBan,
  validateBody(sendMessageSchema),
  postMessage,
);
messagesRouter.delete(
  "/conversations/:id/messages/:msgId",
  authenticateToken,
  loadUser,
  checkBan,
  removeMessage,
);
messagesRouter.put(
  "/conversations/:id/read",
  authenticateToken,
  loadUser,
  checkBan,
  read,
);
