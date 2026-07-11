"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.profilesRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../middleware/auth.middleware");
const upload_middleware_1 = require("../../middleware/upload.middleware");
const validate_middleware_1 = require("../../middleware/validate.middleware");
const profile_controller_1 = require("./profile.controller");
const profile_schema_1 = require("./profile.schema");
exports.profilesRouter = (0, express_1.Router)();
exports.profilesRouter.get("/me", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, profile_controller_1.meGet);
exports.profilesRouter.put("/me", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, (0, validate_middleware_1.validateBody)(profile_schema_1.profileUpdateSchema), profile_controller_1.mePut);
exports.profilesRouter.post("/me/avatar", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, ...profile_controller_1.avatarUploadHandlers, upload_middleware_1.handleMulterError, profile_controller_1.meAvatar);
exports.profilesRouter.post("/me/verify", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, ...profile_controller_1.verifyUploadHandlers, upload_middleware_1.handleMulterError, profile_controller_1.meVerify);
exports.profilesRouter.get("/:userId", profile_controller_1.publicGet);
//# sourceMappingURL=profile.routes.js.map