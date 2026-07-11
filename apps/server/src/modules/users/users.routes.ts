import { Router } from "express";
import {
  authenticateToken,
  checkBan,
  loadUser,
} from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { ban, getOne, list, patch, remove, unban } from "./users.controller";
import { updateUserSchema } from "./users.schema";

export const usersRouter = Router();

usersRouter.get(
  "/",
  authenticateToken,
  loadUser,
  checkBan,
  requireRole(["ADMIN"]),
  list,
);
usersRouter.get("/:id", getOne);
usersRouter.patch(
  "/:id",
  authenticateToken,
  loadUser,
  checkBan,
  validateBody(updateUserSchema),
  patch,
);
usersRouter.delete(
  "/:id",
  authenticateToken,
  loadUser,
  checkBan,
  remove,
);
usersRouter.post(
  "/:id/ban",
  authenticateToken,
  loadUser,
  checkBan,
  requireRole(["ADMIN"]),
  ban,
);
usersRouter.post(
  "/:id/unban",
  authenticateToken,
  loadUser,
  checkBan,
  requireRole(["ADMIN"]),
  unban,
);
