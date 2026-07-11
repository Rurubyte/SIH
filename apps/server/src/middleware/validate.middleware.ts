import type { RequestHandler } from "express";
import type { ZodSchema } from "zod";
import { sendValidationError } from "../utils/response.utils";

export function validateBody<T>(schema: ZodSchema<T>): RequestHandler {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      sendValidationError(res, "Invalid request body", parsed.error.flatten());
      return;
    }
    req.validatedBody = parsed.data;
    next();
  };
}

export function validateQuery<T>(schema: ZodSchema<T>): RequestHandler {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) {
      sendValidationError(res, "Invalid query parameters", parsed.error.flatten());
      return;
    }
    req.validatedQuery = parsed.data;
    next();
  };
}
