"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyUploadHandlers = exports.avatarUploadHandlers = void 0;
exports.meGet = meGet;
exports.mePut = mePut;
exports.meAvatar = meAvatar;
exports.meVerify = meVerify;
exports.publicGet = publicGet;
const errorCodes_1 = require("../../constants/errorCodes");
const rateLimiter_middleware_1 = require("../../middleware/rateLimiter.middleware");
const upload_middleware_1 = require("../../middleware/upload.middleware");
const response_utils_1 = require("../../utils/response.utils");
const profile_service_1 = require("./profile.service");
async function meGet(req, res) {
    try {
        if (!req.user)
            return;
        const profile = await (0, profile_service_1.getMyProfile)(req.user.id);
        (0, response_utils_1.sendSuccess)(res, profile, "Profile fetched");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, err instanceof Error ? err.message : "Error", 404);
    }
}
async function mePut(req, res) {
    try {
        if (!req.user)
            return;
        const body = req.validatedBody;
        const updated = await (0, profile_service_1.updateMyProfile)(req.user.id, body);
        (0, response_utils_1.sendSuccess)(res, updated, "Profile updated");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, err instanceof Error ? err.message : "Error", 400);
    }
}
async function meAvatar(req, res) {
    try {
        if (!req.user)
            return;
        const file = req.file;
        if (!file) {
            (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.UPLOAD_002, "File required", 400);
            return;
        }
        const updated = await (0, profile_service_1.uploadAvatar)(req.user.id, file.buffer);
        (0, response_utils_1.sendSuccess)(res, updated, "Avatar uploaded");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.UPLOAD_002, err instanceof Error ? err.message : "Upload failed", 400);
    }
}
async function meVerify(req, res) {
    try {
        if (!req.user)
            return;
        const file = req.file;
        if (!file) {
            (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.UPLOAD_002, "File required", 400);
            return;
        }
        const updated = await (0, profile_service_1.uploadVerificationDoc)(req.user.id, file.buffer, file.mimetype);
        (0, response_utils_1.sendSuccess)(res, updated, "Document uploaded");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.UPLOAD_002, err instanceof Error ? err.message : "Upload failed", 400);
    }
}
async function publicGet(req, res) {
    try {
        const profile = await (0, profile_service_1.publicProfile)(req.params.userId);
        (0, response_utils_1.sendSuccess)(res, profile, "Public profile");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, err instanceof Error ? err.message : "Not found", 404);
    }
}
exports.avatarUploadHandlers = [rateLimiter_middleware_1.uploadLimiter, upload_middleware_1.uploadImage.single("file")];
exports.verifyUploadHandlers = [rateLimiter_middleware_1.uploadLimiter, upload_middleware_1.uploadDocument.single("file")];
//# sourceMappingURL=profile.controller.js.map