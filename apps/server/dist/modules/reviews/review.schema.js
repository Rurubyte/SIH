"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateReviewSchema = exports.createReviewSchema = void 0;
const zod_1 = require("zod");
exports.createReviewSchema = zod_1.z.object({
    listingId: zod_1.z.string().optional(),
    receiverId: zod_1.z.string(),
    rating: zod_1.z.number().int().min(1).max(5),
    comment: zod_1.z.string().optional(),
    type: zod_1.z.enum(["listing", "roommate", "host"]),
});
exports.updateReviewSchema = exports.createReviewSchema.partial();
//# sourceMappingURL=review.schema.js.map