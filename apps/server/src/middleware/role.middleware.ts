import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "@prisma/client";
import { ERROR_CODES } from "../constants/errorCodes";
import { sendError } from "../utils/response.utils";

export function requireRole(roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, ERROR_CODES.AUTH_003, "Unauthorized", 401);
      return;
    }
    if (!roles.includes(req.user.role)) {
      sendError(res, ERROR_CODES.AUTH_006, "Insufficient permissions", 403);
      return;
    }
    next();
  };
}
