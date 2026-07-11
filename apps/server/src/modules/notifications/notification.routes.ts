import { Router } from "express";
import {
  authenticateToken,
  checkBan,
  loadUser,
} from "../../middleware/auth.middleware";
import { list, readAll, readOne, remove } from "./notification.controller";

export const notificationsRouter = Router();

notificationsRouter.get("/", authenticateToken, loadUser, checkBan, list);
notificationsRouter.put("/read-all", authenticateToken, loadUser, checkBan, readAll);
notificationsRouter.put("/:id/read", authenticateToken, loadUser, checkBan, readOne);
notificationsRouter.delete("/:id", authenticateToken, loadUser, checkBan, remove);
