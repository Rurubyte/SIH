"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const zod_1 = require("zod");
const errorCodes_1 = require("../constants/errorCodes");
const logger_1 = require("../utils/logger");
const response_utils_1 = require("../utils/response.utils");
const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        next(err);
        return;
    }
    if (err instanceof zod_1.ZodError) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.VALIDATION_ERROR, "Validation failed", 422, err.flatten());
        return;
    }
    logger_1.logger.error({ err, path: req.path }, "Unhandled error");
    (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.INTERNAL_ERROR, process.env.NODE_ENV === "production" ? "Internal server error" : err.message, 500);
};
exports.errorHandler = errorHandler;
//# sourceMappingURL=errorHandler.middleware.js.map