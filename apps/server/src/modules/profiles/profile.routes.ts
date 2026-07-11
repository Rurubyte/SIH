import { Router } from "express";
import {
  authenticateToken,
  checkBan,
  loadUser,
} from "../../middleware/auth.middleware";
import { handleMulterError } from "../../middleware/upload.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import {
  avatarUploadHandlers,
  meAvatar,
  meGet,
  mePut,
  meVerify,
  publicGet,
  verifyUploadHandlers,
} from "./profile.controller";
import { profileUpdateSchema } from "./profile.schema";

export const profilesRouter = Router();

profilesRouter.get(
  "/me",
  authenticateToken,
  loadUser,
  checkBan,
  meGet,
);
profilesRouter.put(
  "/me",
  authenticateToken,
  loadUser,
  checkBan,
  validateBody(profileUpdateSchema),
  mePut,
);
profilesRouter.post(
  "/me/avatar",
  authenticateToken,
  loadUser,
  checkBan,
  ...avatarUploadHandlers,
  handleMulterError,
  meAvatar,
);
profilesRouter.post(
  "/me/verify",
  authenticateToken,
  loadUser,
  checkBan,
  ...verifyUploadHandlers,
  handleMulterError,
  meVerify,
);
profilesRouter.get("/:userId", publicGet);
