import { Router } from "express";
import {
  authenticateToken,
  checkBan,
  loadUser,
  optionalAuthenticate,
} from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { handleMulterError } from "../../middleware/upload.middleware";
import { validateBody, validateQuery } from "../../middleware/validate.middleware";
import {
  aiRec,
  approve,
  create,
  deleteImage,
  detail,
  listingImageUpload,
  list,
  nearbyList,
  reject,
  remove,
  save,
  saved,
  update,
  uploadImageHandler,
} from "./listing.controller";
import {
  listingCreateSchema,
  listingListQuerySchema,
  listingNearbyQuerySchema,
  listingUpdateSchema,
  rejectListingSchema,
} from "./listing.schema";

export const listingsRouter = Router();

listingsRouter.get("/", optionalAuthenticate, validateQuery(listingListQuerySchema), list);
listingsRouter.get("/saved", authenticateToken, loadUser, checkBan, saved);
listingsRouter.get(
  "/nearby",
  validateQuery(listingNearbyQuerySchema),
  nearbyList,
);
listingsRouter.get("/ai-recommended", authenticateToken, loadUser, checkBan, aiRec);
listingsRouter.post(
  "/",
  authenticateToken,
  loadUser,
  checkBan,
  requireRole(["OWNER", "ADMIN", "CO_LIVING_MANAGER"]),
  validateBody(listingCreateSchema),
  create,
);
listingsRouter.get("/:id", optionalAuthenticate, detail);
listingsRouter.put(
  "/:id",
  authenticateToken,
  loadUser,
  checkBan,
  requireRole(["OWNER", "ADMIN", "CO_LIVING_MANAGER"]),
  validateBody(listingUpdateSchema),
  update,
);
listingsRouter.delete(
  "/:id",
  authenticateToken,
  loadUser,
  checkBan,
  requireRole(["OWNER", "ADMIN", "CO_LIVING_MANAGER"]),
  remove,
);
listingsRouter.post(
  "/:id/images",
  authenticateToken,
  loadUser,
  checkBan,
  requireRole(["OWNER", "ADMIN", "CO_LIVING_MANAGER"]),
  ...listingImageUpload,
  handleMulterError,
  uploadImageHandler,
);
listingsRouter.delete(
  "/:id/images/:imageId",
  authenticateToken,
  loadUser,
  checkBan,
  requireRole(["OWNER", "ADMIN", "CO_LIVING_MANAGER"]),
  deleteImage,
);
listingsRouter.post(
  "/:id/approve",
  authenticateToken,
  loadUser,
  checkBan,
  requireRole(["ADMIN"]),
  approve,
);
listingsRouter.post(
  "/:id/reject",
  authenticateToken,
  loadUser,
  checkBan,
  requireRole(["ADMIN"]),
  validateBody(rejectListingSchema),
  reject,
);
listingsRouter.post("/:id/save", authenticateToken, loadUser, checkBan, save);
