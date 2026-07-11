"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiListingGenSchema = exports.aiChatSchema = exports.aiSmartSearchSchema = exports.aiCompatibilitySchema = exports.aiTargetSchema = void 0;
const zod_1 = require("zod");
exports.aiTargetSchema = zod_1.z.object({
    targetUserId: zod_1.z.string().optional(),
});
exports.aiCompatibilitySchema = zod_1.z.object({
    userAId: zod_1.z.string(),
    userBId: zod_1.z.string(),
});
exports.aiSmartSearchSchema = zod_1.z.object({
    query: zod_1.z.string().min(3),
});
exports.aiChatSchema = zod_1.z.object({
    message: zod_1.z.string().min(1),
});
exports.aiListingGenSchema = zod_1.z.object({
    title: zod_1.z.string(),
    highlights: zod_1.z.array(zod_1.z.string()).default([]),
});
//# sourceMappingURL=ai.schema.js.map