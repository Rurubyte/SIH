"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.logout = logout;
exports.refresh = refresh;
exports.forgot = forgot;
exports.reset = reset;
exports.verify = verify;
exports.resend = resend;
exports.me = me;
const errorCodes_1 = require("../../constants/errorCodes");
const auth_service_1 = require("./auth.service");
const response_utils_1 = require("../../utils/response.utils");
async function register(req, res) {
    try {
        const body = req.validatedBody;
        const result = await (0, auth_service_1.registerUser)(body);
        (0, response_utils_1.sendSuccess)(res, result, "Registered successfully", 201);
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.INTERNAL_ERROR;
        const message = err instanceof Error ? err.message : "Registration failed";
        (0, response_utils_1.sendError)(res, code, message, code === errorCodes_1.ERROR_CODES.USER_002 ? 409 : 400);
    }
}
async function login(req, res) {
    try {
        const body = req.validatedBody;
        const result = await (0, auth_service_1.loginUser)(body, res);
        (0, response_utils_1.sendSuccess)(res, result, "Logged in");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.AUTH_001;
        const status = code === errorCodes_1.ERROR_CODES.AUTH_005 ? 403 : code === errorCodes_1.ERROR_CODES.AUTH_001 ? 401 : 400;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "Login failed", status);
    }
}
async function logout(req, res) {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
    await (0, auth_service_1.logoutUser)(token, res);
    (0, response_utils_1.sendSuccess)(res, null, "Logged out");
}
async function refresh(req, res) {
    try {
        const cookies = req.cookies;
        const result = await (0, auth_service_1.refreshSession)(cookies);
        (0, auth_service_1.attachRefreshCookie)(res, result.refreshToken);
        (0, response_utils_1.sendSuccess)(res, { accessToken: result.accessToken }, "Token refreshed");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.AUTH_003;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "Refresh failed", 401);
    }
}
async function forgot(req, res) {
    const body = req.validatedBody;
    await (0, auth_service_1.forgotPassword)(body.email);
    (0, response_utils_1.sendSuccess)(res, null, "If the email exists, reset instructions were sent");
}
async function reset(req, res) {
    try {
        const body = req.validatedBody;
        await (0, auth_service_1.resetPassword)(body.token, body.password);
        (0, response_utils_1.sendSuccess)(res, null, "Password updated");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.AUTH_003;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "Reset failed", 400);
    }
}
async function verify(req, res) {
    try {
        const body = req.validatedBody;
        await (0, auth_service_1.verifyEmail)(body.token);
        (0, response_utils_1.sendSuccess)(res, null, "Email verified");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.AUTH_003;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "Verification failed", 400);
    }
}
async function resend(req, res) {
    const body = req.validatedBody;
    await (0, auth_service_1.resendVerification)(body.email);
    (0, response_utils_1.sendSuccess)(res, null, "If eligible, verification email sent");
}
async function me(req, res) {
    if (!req.user) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.AUTH_003, "Unauthorized", 401);
        return;
    }
    const { passwordHash: _p, refreshToken: _r, emailVerifyToken: _e, passwordResetToken: _pr, passwordResetExpiry: _pre, ...safe } = req.user;
    (0, response_utils_1.sendSuccess)(res, safe, "Current user");
}
//# sourceMappingURL=auth.controller.js.map