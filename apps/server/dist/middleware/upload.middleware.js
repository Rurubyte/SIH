"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleMulterError = exports.uploadDocument = exports.uploadImage = void 0;
const multer_1 = __importDefault(require("multer"));
const errorCodes_1 = require("../constants/errorCodes");
const response_utils_1 = require("../utils/response.utils");
const storage = multer_1.default.memoryStorage();
exports.uploadImage = (0, multer_1.default)({
    storage,
    limits: { fileSize: 8 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        const ok = ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
        cb(null, ok);
    },
});
exports.uploadDocument = (0, multer_1.default)({
    storage,
    limits: { fileSize: 12 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        const ok = file.mimetype === "application/pdf" ||
            ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
        cb(null, ok);
    },
});
const handleMulterError = (err, req, res, next) => {
    if (err instanceof multer_1.default.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.UPLOAD_001, "File too large", 413);
            return;
        }
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.UPLOAD_002, err.message, 400);
        return;
    }
    next(err);
};
exports.handleMulterError = handleMulterError;
//# sourceMappingURL=upload.middleware.js.map