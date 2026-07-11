"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roommateRespondSchema = exports.roommateRequestSchema = void 0;
const zod_1 = require("zod");
exports.roommateRequestSchema = zod_1.z.object({
    message: zod_1.z.string().optional(),
});
exports.roommateRespondSchema = zod_1.z.object({
    status: zod_1.z.enum(["accepted", "rejected"]),
});
//# sourceMappingURL=roommate.schema.js.map