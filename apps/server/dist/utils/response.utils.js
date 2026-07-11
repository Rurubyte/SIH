"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSuccess = sendSuccess;
exports.sendError = sendError;
exports.sendValidationError = sendValidationError;
const errorCodes_1 = require("../constants/errorCodes");
function sendSuccess(res, data, message = "Operation successful", status = 200, meta) {
    res.status(status).json({
        success: true,
        data,
        message,
        ...(meta ? { meta } : {}),
    });
}
function sendError(res, code, message, status = 400, details) {
    res.status(status).json({
        success: false,
        error: {
            code,
            message,
            ...(details !== undefined ? { details } : {}),
        },
    });
}
function sendValidationError(res, message, details) {
    sendError(res, errorCodes_1.ERROR_CODES.VALIDATION_ERROR, message, 422, details);
}
//# sourceMappingURL=response.utils.js.map