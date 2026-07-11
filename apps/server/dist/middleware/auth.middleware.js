"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateToken = authenticateToken;
exports.loadUser = loadUser;
exports.checkBan = checkBan;
exports.requireVerifiedEmail = requireVerifiedEmail;
exports.optionalAuthenticate = optionalAuthenticate;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const errorCodes_1 = require("../constants/errorCodes");
const db_1 = require("../config/db");
const redis_1 = require("../config/redis");
const jwt_utils_1 = require("../utils/jwt.utils");
const response_utils_1 = require("../utils/response.utils");
async function authenticateToken(req, res, next) {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
    if (!token) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.AUTH_003, "Missing authorization token", 401);
        return;
    }
    try {
        const payload = (0, jwt_utils_1.verifyAccessToken)(token);
        if (await (0, redis_1.isJtiBlacklisted)(payload.jti)) {
            (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.AUTH_003, "Token invalidated", 401);
            return;
        }
        req.auth = {
            sub: payload.sub,
            role: payload.role,
            jti: payload.jti,
        };
        next();
    }
    catch (err) {
        if (err instanceof jsonwebtoken_1.default.TokenExpiredError) {
            (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.AUTH_002, "Access token expired", 401);
            return;
        }
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.AUTH_003, "Invalid access token", 401);
    }
}
async function loadUser(req, res, next) {
    if (!req.auth) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.AUTH_003, "Unauthorized", 401);
        return;
    }
    try {
        const user = await db_1.prisma.user.findUnique({
            where: { id: req.auth.sub },
            include: { profile: true },
        });
        if (!user) {
            (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, "User not found", 404);
            return;
        }
        req.user = user;
        next();
    }
    catch {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.INTERNAL_ERROR, "Failed to load user", 500);
    }
}
function checkBan(req, res, next) {
    if (!req.user) {
        next();
        return;
    }
    if (req.user.isBanned) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.AUTH_005, "Account banned", 403);
        return;
    }
    next();
}
function requireVerifiedEmail(req, res, next) {
    if (!req.user?.isEmailVerified) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.AUTH_004, "Email not verified", 403);
        return;
    }
    next();
}
async function optionalAuthenticate(req, res, next) {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
    if (!token) {
        next();
        return;
    }
    try {
        const payload = (0, jwt_utils_1.verifyAccessToken)(token);
        if (await (0, redis_1.isJtiBlacklisted)(payload.jti)) {
            next();
            return;
        }
        req.auth = {
            sub: payload.sub,
            role: payload.role,
            jti: payload.jti,
        };
        const user = await db_1.prisma.user.findUnique({
            where: { id: payload.sub },
            include: { profile: true },
        });
        if (user && !user.isBanned) {
            req.user = user;
        }
        next();
    }
    catch {
        next();
    }
}
//# sourceMappingURL=auth.middleware.js.map