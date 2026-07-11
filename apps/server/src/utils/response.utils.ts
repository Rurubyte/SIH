import type { Response } from "express";
import { ERROR_CODES } from "../constants/errorCodes";

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = "Operation successful",
  status = 200,
  meta?: PaginationMeta,
): void {
  res.status(status).json({
    success: true,
    data,
    message,
    ...(meta ? { meta } : {}),
  });
}

export function sendError(
  res: Response,
  code: string,
  message: string,
  status = 400,
  details?: unknown,
): void {
  res.status(status).json({
    success: false,
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
  });
}

export function sendValidationError(
  res: Response,
  message: string,
  details?: unknown,
): void {
  sendError(res, ERROR_CODES.VALIDATION_ERROR, message, 422, details);
}
