import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ERROR_CODES } from "../constants/errorCodes";
import type { UserRole } from "@prisma/client";
import { prisma } from "../config/db";
import { isJtiBlacklisted } from "../config/redis";
import { verifyAccessToken } from "../utils/jwt.utils";
import { sendError } from "../utils/response.utils";

export async function authenticateToken(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  if (!token) {
    sendError(res, ERROR_CODES.AUTH_003, "Missing authorization token", 401);
    return;
  }
  try {
    const payload = verifyAccessToken(token);
    if (await isJtiBlacklisted(payload.jti)) {
      sendError(res, ERROR_CODES.AUTH_003, "Token invalidated", 401);
      return;
    }
    req.auth = {
      sub: payload.sub,
      role: payload.role as UserRole,
      jti: payload.jti,
    };
    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      sendError(res, ERROR_CODES.AUTH_002, "Access token expired", 401);
      return;
    }
    sendError(res, ERROR_CODES.AUTH_003, "Invalid access token", 401);
  }
}

export async function loadUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (!req.auth) {
    sendError(res, ERROR_CODES.AUTH_003, "Unauthorized", 401);
    return;
  }
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.auth.sub },
      include: { profile: true },
    });
    if (!user) {
      sendError(res, ERROR_CODES.USER_001, "User not found", 404);
      return;
    }
    req.user = user;
    next();
  } catch {
    sendError(res, ERROR_CODES.INTERNAL_ERROR, "Failed to load user", 500);
  }
}

export function checkBan(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    next();
    return;
  }
  if (req.user.isBanned) {
    sendError(res, ERROR_CODES.AUTH_005, "Account banned", 403);
    return;
  }
  next();
}

export function requireVerifiedEmail(req: Request, res: Response, next: NextFunction): void {
  if (!req.user?.isEmailVerified) {
    sendError(res, ERROR_CODES.AUTH_004, "Email not verified", 403);
    return;
  }
  next();
}

export async function optionalAuthenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  if (!token) {
    next();
    return;
  }
  try {
    const payload = verifyAccessToken(token);
    if (await isJtiBlacklisted(payload.jti)) {
      next();
      return;
    }
    req.auth = {
      sub: payload.sub,
      role: payload.role as UserRole,
      jti: payload.jti,
    };
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { profile: true },
    });
    if (user && !user.isBanned) {
      req.user = user;
    }
    next();
  } catch {
    next();
  }
}
