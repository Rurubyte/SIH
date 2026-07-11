"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerUser = registerUser;
exports.loginUser = loginUser;
exports.logoutUser = logoutUser;
exports.refreshSession = refreshSession;
exports.attachRefreshCookie = attachRefreshCookie;
exports.forgotPassword = forgotPassword;
exports.resetPassword = resetPassword;
exports.verifyEmail = verifyEmail;
exports.resendVerification = resendVerification;
const node_crypto_1 = require("node:crypto");
const node_crypto_2 = require("node:crypto");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = require("../../config/db");
const env_1 = require("../../config/env");
const redis_1 = require("../../config/redis");
const errorCodes_1 = require("../../constants/errorCodes");
const email_utils_1 = require("../../utils/email.utils");
const jwt_utils_1 = require("../../utils/jwt.utils");
const BCRYPT_ROUNDS = 12;
const COOKIE_REFRESH = "refreshToken";
function refreshCookieOptions() {
    const maxAge = 7 * 24 * 60 * 60 * 1000;
    return {
        httpOnly: true,
        secure: env_1.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge,
        path: "/",
    };
}
function ttlSecondsFromJwt(token) {
    const decoded = jsonwebtoken_1.default.decode(token);
    if (typeof decoded !== "object" ||
        decoded === null ||
        typeof decoded.exp !== "number") {
        return 15 * 60;
    }
    return Math.max(30, decoded.exp - Math.floor(Date.now() / 1000));
}
async function registerUser(input) {
    const existing = await db_1.prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
        const err = new Error("Email already exists");
        err.code = errorCodes_1.ERROR_CODES.USER_002;
        throw err;
    }
    if (input.phone) {
        const phoneTaken = await db_1.prisma.user.findUnique({ where: { phone: input.phone } });
        if (phoneTaken) {
            const err = new Error("Phone already exists");
            err.code = errorCodes_1.ERROR_CODES.USER_003;
            throw err;
        }
    }
    const passwordHash = await bcryptjs_1.default.hash(input.password, BCRYPT_ROUNDS);
    const emailVerifyToken = (0, node_crypto_1.randomBytes)(32).toString("hex");
    const user = await db_1.prisma.user.create({
        data: {
            email: input.email,
            passwordHash,
            phone: input.phone,
            role: input.role ?? "STUDENT",
            emailVerifyToken,
            profile: {
                create: {
                    firstName: input.firstName,
                    lastName: input.lastName,
                },
            },
        },
    });
    await (0, email_utils_1.sendMail)({
        to: user.email,
        subject: "Verify your RoomVaasi email",
        html: `<p>Your verification token is <strong>${emailVerifyToken}</strong>. Use POST /api/v1/auth/verify-email with this token.</p>`,
    }).catch(() => undefined);
    return { userId: user.id };
}
async function loginUser(input, res) {
    const user = await db_1.prisma.user.findUnique({
        where: { email: input.email },
        include: { profile: true },
    });
    if (!user) {
        const err = new Error("Invalid credentials");
        err.code = errorCodes_1.ERROR_CODES.AUTH_001;
        throw err;
    }
    const ok = await bcryptjs_1.default.compare(input.password, user.passwordHash);
    if (!ok) {
        const err = new Error("Invalid credentials");
        err.code = errorCodes_1.ERROR_CODES.AUTH_001;
        throw err;
    }
    if (user.isBanned) {
        const err = new Error("Account banned");
        err.code = errorCodes_1.ERROR_CODES.AUTH_005;
        throw err;
    }
    const accessJti = (0, node_crypto_2.randomUUID)();
    const refreshJti = (0, node_crypto_2.randomUUID)();
    const accessToken = (0, jwt_utils_1.signAccessToken)(user.id, user.role, accessJti);
    const refreshToken = (0, jwt_utils_1.signRefreshToken)(user.id, refreshJti);
    const refreshHash = await bcryptjs_1.default.hash(refreshToken, BCRYPT_ROUNDS);
    await db_1.prisma.user.update({
        where: { id: user.id },
        data: { refreshToken: refreshHash, lastLoginAt: new Date() },
    });
    res.cookie(COOKIE_REFRESH, refreshToken, refreshCookieOptions());
    const safeUser = {
        id: user.id,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        isPhoneVerified: user.isPhoneVerified,
        profile: user.profile,
        createdAt: user.createdAt,
    };
    return { accessToken, user: safeUser };
}
async function logoutUser(accessToken, res) {
    res.clearCookie(COOKIE_REFRESH, { path: "/" });
    if (!accessToken)
        return;
    const decoded = jsonwebtoken_1.default.decode(accessToken);
    if (decoded &&
        typeof decoded === "object" &&
        "jti" in decoded &&
        typeof decoded.jti === "string" &&
        "exp" in decoded &&
        typeof decoded.exp === "number") {
        const ttl = Math.max(30, decoded.exp - Math.floor(Date.now() / 1000));
        await (0, redis_1.blacklistJti)(decoded.jti, ttl);
    }
}
async function refreshSession(reqCookies, oldRefresh) {
    const refreshToken = oldRefresh ?? reqCookies[COOKIE_REFRESH];
    if (!refreshToken) {
        const err = new Error("Missing refresh token");
        err.code = errorCodes_1.ERROR_CODES.AUTH_003;
        throw err;
    }
    let payload;
    try {
        payload = (0, jwt_utils_1.verifyRefreshToken)(refreshToken);
    }
    catch {
        const err = new Error("Invalid refresh token");
        err.code = errorCodes_1.ERROR_CODES.AUTH_003;
        throw err;
    }
    if (await (0, redis_1.isJtiBlacklisted)(payload.jti)) {
        const err = new Error("Refresh token invalidated");
        err.code = errorCodes_1.ERROR_CODES.AUTH_003;
        throw err;
    }
    const user = await db_1.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user?.refreshToken) {
        const err = new Error("Invalid refresh token");
        err.code = errorCodes_1.ERROR_CODES.AUTH_003;
        throw err;
    }
    const matches = await bcryptjs_1.default.compare(refreshToken, user.refreshToken);
    if (!matches) {
        const err = new Error("Invalid refresh token");
        err.code = errorCodes_1.ERROR_CODES.AUTH_003;
        throw err;
    }
    await (0, redis_1.blacklistJti)(payload.jti, ttlSecondsFromJwt(refreshToken));
    const accessJti = (0, node_crypto_2.randomUUID)();
    const refreshJti = (0, node_crypto_2.randomUUID)();
    const newAccess = (0, jwt_utils_1.signAccessToken)(user.id, user.role, accessJti);
    const newRefresh = (0, jwt_utils_1.signRefreshToken)(user.id, refreshJti);
    const refreshHash = await bcryptjs_1.default.hash(newRefresh, BCRYPT_ROUNDS);
    await db_1.prisma.user.update({
        where: { id: user.id },
        data: { refreshToken: refreshHash },
    });
    return { accessToken: newAccess, refreshToken: newRefresh };
}
function attachRefreshCookie(res, refreshToken) {
    res.cookie(COOKIE_REFRESH, refreshToken, refreshCookieOptions());
}
async function forgotPassword(email) {
    const user = await db_1.prisma.user.findUnique({ where: { email } });
    if (!user)
        return;
    const token = (0, node_crypto_1.randomBytes)(32).toString("hex");
    const expiry = new Date(Date.now() + 60 * 60 * 1000);
    await db_1.prisma.user.update({
        where: { id: user.id },
        data: { passwordResetToken: token, passwordResetExpiry: expiry },
    });
    await (0, email_utils_1.sendMail)({
        to: user.email,
        subject: "Reset your RoomVaasi password",
        html: `<p>Use this token with POST /api/v1/auth/reset-password: <strong>${token}</strong></p>`,
    }).catch(() => undefined);
}
async function resetPassword(token, password) {
    const user = await db_1.prisma.user.findFirst({
        where: {
            passwordResetToken: token,
            passwordResetExpiry: { gt: new Date() },
        },
    });
    if (!user) {
        const err = new Error("Invalid or expired reset token");
        err.code = errorCodes_1.ERROR_CODES.AUTH_003;
        throw err;
    }
    const passwordHash = await bcryptjs_1.default.hash(password, BCRYPT_ROUNDS);
    await db_1.prisma.user.update({
        where: { id: user.id },
        data: {
            passwordHash,
            passwordResetToken: null,
            passwordResetExpiry: null,
            refreshToken: null,
        },
    });
}
async function verifyEmail(token) {
    const user = await db_1.prisma.user.findFirst({ where: { emailVerifyToken: token } });
    if (!user) {
        const err = new Error("Invalid verification token");
        err.code = errorCodes_1.ERROR_CODES.AUTH_003;
        throw err;
    }
    await db_1.prisma.user.update({
        where: { id: user.id },
        data: { isEmailVerified: true, emailVerifyToken: null },
    });
}
async function resendVerification(email) {
    const user = await db_1.prisma.user.findUnique({ where: { email } });
    if (!user || user.isEmailVerified)
        return;
    const token = (0, node_crypto_1.randomBytes)(32).toString("hex");
    await db_1.prisma.user.update({
        where: { id: user.id },
        data: { emailVerifyToken: token },
    });
    await (0, email_utils_1.sendMail)({
        to: user.email,
        subject: "Verify your RoomVaasi email",
        html: `<p>Verification token: <strong>${token}</strong></p>`,
    }).catch(() => undefined);
}
//# sourceMappingURL=auth.service.js.map