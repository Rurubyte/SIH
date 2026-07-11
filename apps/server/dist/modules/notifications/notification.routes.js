"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationsRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../middleware/auth.middleware");
const notification_controller_1 = require("./notification.controller");
exports.notificationsRouter = (0, express_1.Router)();
exports.notificationsRouter.get("/", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, notification_controller_1.list);
exports.notificationsRouter.put("/read-all", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, notification_controller_1.readAll);
exports.notificationsRouter.put("/:id/read", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, notification_controller_1.readOne);
exports.notificationsRouter.delete("/:id", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, notification_controller_1.remove);
//# sourceMappingURL=notification.routes.js.map