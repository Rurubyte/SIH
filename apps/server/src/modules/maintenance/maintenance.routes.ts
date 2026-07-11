import { Router } from "express";
import {
  authenticateToken,
  checkBan,
  loadUser,
} from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { create, destroy, getOne, list, patch } from "./maintenance.controller";
import { maintenanceCreateSchema, maintenanceUpdateSchema } from "./maintenance.schema";

export const maintenanceRouter = Router();

maintenanceRouter.get("/", authenticateToken, loadUser, checkBan, list);
maintenanceRouter.post(
  "/",
  authenticateToken,
  loadUser,
  checkBan,
  validateBody(maintenanceCreateSchema),
  create,
);
maintenanceRouter.get("/:id", authenticateToken, loadUser, checkBan, getOne);
maintenanceRouter.put(
  "/:id",
  authenticateToken,
  loadUser,
  checkBan,
  validateBody(maintenanceUpdateSchema),
  patch,
);
maintenanceRouter.delete("/:id", authenticateToken, loadUser, checkBan, destroy);
