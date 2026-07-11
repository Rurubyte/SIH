"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.maintenanceRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../middleware/auth.middleware");
const validate_middleware_1 = require("../../middleware/validate.middleware");
const maintenance_controller_1 = require("./maintenance.controller");
const maintenance_schema_1 = require("./maintenance.schema");
exports.maintenanceRouter = (0, express_1.Router)();
exports.maintenanceRouter.get("/", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, maintenance_controller_1.list);
exports.maintenanceRouter.post("/", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, (0, validate_middleware_1.validateBody)(maintenance_schema_1.maintenanceCreateSchema), maintenance_controller_1.create);
exports.maintenanceRouter.get("/:id", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, maintenance_controller_1.getOne);
exports.maintenanceRouter.put("/:id", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, (0, validate_middleware_1.validateBody)(maintenance_schema_1.maintenanceUpdateSchema), maintenance_controller_1.patch);
exports.maintenanceRouter.delete("/:id", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, maintenance_controller_1.destroy);
//# sourceMappingURL=maintenance.routes.js.map