"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../middleware/auth.middleware");
const rateLimiter_middleware_1 = require("../../middleware/rateLimiter.middleware");
const validate_middleware_1 = require("../../middleware/validate.middleware");
const ai_controller_1 = require("./ai.controller");
const ai_schema_1 = require("./ai.schema");
exports.aiRouter = (0, express_1.Router)();
exports.aiRouter.post("/match-roommates", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, rateLimiter_middleware_1.aiLimiter, (0, validate_middleware_1.validateBody)(ai_schema_1.aiTargetSchema), ai_controller_1.matchRoommatesHandler);
exports.aiRouter.post("/recommend-listings", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, rateLimiter_middleware_1.aiLimiter, ai_controller_1.recommendHandler);
exports.aiRouter.post("/analyze-profile", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, rateLimiter_middleware_1.aiLimiter, ai_controller_1.analyzeHandler);
exports.aiRouter.post("/explain-compatibility", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, rateLimiter_middleware_1.aiLimiter, (0, validate_middleware_1.validateBody)(ai_schema_1.aiCompatibilitySchema), ai_controller_1.explainHandler);
exports.aiRouter.post("/smart-search", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, rateLimiter_middleware_1.aiLimiter, (0, validate_middleware_1.validateBody)(ai_schema_1.aiSmartSearchSchema), ai_controller_1.smartSearchHandler);
exports.aiRouter.post("/onboarding-assistant", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, rateLimiter_middleware_1.aiLimiter, (0, validate_middleware_1.validateBody)(ai_schema_1.aiChatSchema), ai_controller_1.onboardingHandler);
exports.aiRouter.post("/generate-listing-desc", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, rateLimiter_middleware_1.aiLimiter, (0, validate_middleware_1.validateBody)(ai_schema_1.aiListingGenSchema), ai_controller_1.listingDescHandler);
//# sourceMappingURL=ai.routes.js.map