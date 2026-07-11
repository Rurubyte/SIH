import multer from "multer";
import type { ErrorRequestHandler } from "express";
import { ERROR_CODES } from "../constants/errorCodes";
import { sendError } from "../utils/response.utils";

const storage = multer.memoryStorage();

export const uploadImage = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
    cb(null, ok);
  },
});

export const uploadDocument = multer({
  storage,
  limits: { fileSize: 12 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok =
      file.mimetype === "application/pdf" ||
      ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
    cb(null, ok);
  },
});

export const handleMulterError: ErrorRequestHandler = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      sendError(res, ERROR_CODES.UPLOAD_001, "File too large", 413);
      return;
    }
    sendError(res, ERROR_CODES.UPLOAD_002, err.message, 400);
    return;
  }
  next(err);
};
