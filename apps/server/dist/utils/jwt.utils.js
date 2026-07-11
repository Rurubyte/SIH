"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signAccessToken = signAccessToken;
exports.signRefreshToken = signRefreshToken;
exports.verifyAccessToken = verifyAccessToken;
exports.verifyRefreshToken = verifyRefreshToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
function signAccessToken(userId, role, jti) {
    const options = { expiresIn: env_1.env.JWT_ACCESS_EXPIRY };
    return jsonwebtoken_1.default.sign({ sub: userId, role, jti, type: "access" }, env_1.env.JWT_ACCESS_SECRET, options);
}
function signRefreshToken(userId, jti) {
    const options = { expiresIn: env_1.env.JWT_REFRESH_EXPIRY };
    return jsonwebtoken_1.default.sign({ sub: userId, jti, type: "refresh" }, env_1.env.JWT_REFRESH_SECRET, options);
}
function verifyAccessToken(token) {
    const decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_ACCESS_SECRET);
    if (typeof decoded !== "object" ||
        decoded === null ||
        decoded.type !== "access") {
        throw new Error("Invalid access token");
    }
    return decoded;
}
function verifyRefreshToken(token) {
    const decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_REFRESH_SECRET);
    if (typeof decoded !== "object" ||
        decoded === null ||
        decoded.type !== "refresh") {
        throw new Error("Invalid refresh token");
    }
    return decoded;
}
//# sourceMappingURL=jwt.utils.js.map