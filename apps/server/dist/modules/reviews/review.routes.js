"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reviewsRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../middleware/auth.middleware");
const validate_middleware_1 = require("../../middleware/validate.middleware");
const review_controller_1 = require("./review.controller");
const review_schema_1 = require("./review.schema");
exports.reviewsRouter = (0, express_1.Router)();
exports.reviewsRouter.get("/listings/:listingId", review_controller_1.byListing);
exports.reviewsRouter.get("/users/:userId", review_controller_1.byUser);
exports.reviewsRouter.post("/", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, (0, validate_middleware_1.validateBody)(review_schema_1.createReviewSchema), review_controller_1.create);
exports.reviewsRouter.put("/:id", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, (0, validate_middleware_1.validateBody)(review_schema_1.updateReviewSchema), review_controller_1.patch);
exports.reviewsRouter.delete("/:id", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, review_controller_1.remove);
//# sourceMappingURL=review.routes.js.map