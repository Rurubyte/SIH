import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { ERROR_CODES } from "../constants/errorCodes";
import { logger } from "../utils/logger";
import { sendError } from "../utils/response.utils";

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  if (err instanceof ZodError) {
    sendError(
      res,
      ERROR_CODES.VALIDATION_ERROR,
      "Validation failed",
      422,
      err.flatten(),
    );
    return;
  }
  logger.error({ err, path: req.path }, "Unhandled error");
  sendError(
    res,
    ERROR_CODES.INTERNAL_ERROR,
    process.env.NODE_ENV === "production" ? "Internal server error" : err.message,
    500,
  );
};
