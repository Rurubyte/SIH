"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.byListing = byListing;
exports.byUser = byUser;
exports.create = create;
exports.patch = patch;
exports.remove = remove;
const errorCodes_1 = require("../../constants/errorCodes");
const response_utils_1 = require("../../utils/response.utils");
const review_service_1 = require("./review.service");
async function byListing(req, res) {
    const rows = await (0, review_service_1.listingReviews)(req.params.listingId);
    (0, response_utils_1.sendSuccess)(res, rows, "Reviews");
}
async function byUser(req, res) {
    const rows = await (0, review_service_1.userReviews)(req.params.userId);
    (0, response_utils_1.sendSuccess)(res, rows, "Reviews");
}
async function create(req, res) {
    try {
        if (!req.user)
            return;
        const body = req.validatedBody;
        const review = await (0, review_service_1.createReview)({
            giverId: req.user.id,
            listingId: body.listingId,
            receiverId: body.receiverId,
            rating: body.rating,
            comment: body.comment,
            type: body.type,
        });
        (0, response_utils_1.sendSuccess)(res, review, "Review created", 201);
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function patch(req, res) {
    try {
        if (!req.user)
            return;
        const body = req.validatedBody;
        const review = await (0, review_service_1.updateReview)(req.params.id, req.user.id, body);
        (0, response_utils_1.sendSuccess)(res, review, "Review updated");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function remove(req, res) {
    try {
        if (!req.user)
            return;
        await (0, review_service_1.deleteReview)(req.params.id, req.user.id);
        (0, response_utils_1.sendSuccess)(res, null, "Deleted");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, err instanceof Error ? err.message : "Failed", 400);
    }
}
//# sourceMappingURL=review.controller.js.map