"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usersRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../middleware/auth.middleware");
const role_middleware_1 = require("../../middleware/role.middleware");
const validate_middleware_1 = require("../../middleware/validate.middleware");
const users_controller_1 = require("./users.controller");
const users_schema_1 = require("./users.schema");
exports.usersRouter = (0, express_1.Router)();
exports.usersRouter.get("/", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, (0, role_middleware_1.requireRole)(["ADMIN"]), users_controller_1.list);
exports.usersRouter.get("/:id", users_controller_1.getOne);
exports.usersRouter.patch("/:id", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, (0, validate_middleware_1.validateBody)(users_schema_1.updateUserSchema), users_controller_1.patch);
exports.usersRouter.delete("/:id", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, users_controller_1.remove);
exports.usersRouter.post("/:id/ban", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, (0, role_middleware_1.requireRole)(["ADMIN"]), users_controller_1.ban);
exports.usersRouter.post("/:id/unban", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, (0, role_middleware_1.requireRole)(["ADMIN"]), users_controller_1.unban);
//# sourceMappingURL=users.routes.js.map