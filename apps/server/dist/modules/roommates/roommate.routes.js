"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roommatesRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../middleware/auth.middleware");
const rateLimiter_middleware_1 = require("../../middleware/rateLimiter.middleware");
const validate_middleware_1 = require("../../middleware/validate.middleware");
const roommate_controller_1 = require("./roommate.controller");
const roommate_schema_1 = require("./roommate.schema");
exports.roommatesRouter = (0, express_1.Router)();
exports.roommatesRouter.get("/", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, roommate_controller_1.matches);
exports.roommatesRouter.get("/ai-matches", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, rateLimiter_middleware_1.aiLimiter, roommate_controller_1.aiMatches);
exports.roommatesRouter.get("/requests", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, roommate_controller_1.requests);
exports.roommatesRouter.get("/compatibility/:userId", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, roommate_controller_1.compat);
exports.roommatesRouter.get("/:userId", roommate_controller_1.profile);
exports.roommatesRouter.post("/request/:userId", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, (0, validate_middleware_1.validateBody)(roommate_schema_1.roommateRequestSchema), roommate_controller_1.requestUser);
exports.roommatesRouter.put("/request/:requestId", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, (0, validate_middleware_1.validateBody)(roommate_schema_1.roommateRespondSchema), roommate_controller_1.respond);
//# sourceMappingURL=roommate.routes.js.map