import { Router } from "express";
import {
  authenticateToken,
  checkBan,
  loadUser,
} from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validateBody, validateQuery } from "../../middleware/validate.middleware";
import {
  banUserAdmin,
  bookings,
  dash,
  deleteListing,
  feature,
  listings,
  logs,
  payments,
  reports,
  users,
} from "./admin.controller";
import {
  adminBanSchema,
  adminFeatureSchema,
  adminListingsQuerySchema,
  adminUsersQuerySchema,
} from "./admin.schema";

export const adminRouter = Router();

const guard = [authenticateToken, loadUser, checkBan, requireRole(["ADMIN"])];

adminRouter.get("/dashboard", ...guard, dash);
adminRouter.get("/users", ...guard, validateQuery(adminUsersQuerySchema), users);
adminRouter.get("/listings", ...guard, validateQuery(adminListingsQuerySchema), listings);
adminRouter.get("/bookings", ...guard, bookings);
adminRouter.get("/payments", ...guard, payments);
adminRouter.get("/reports", ...guard, reports);
adminRouter.get("/logs", ...guard, logs);
adminRouter.post("/users/:id/ban", ...guard, validateBody(adminBanSchema), banUserAdmin);
adminRouter.post("/listings/:id/feature", ...guard, validateBody(adminFeatureSchema), feature);
adminRouter.delete("/listings/:id", ...guard, deleteListing);
