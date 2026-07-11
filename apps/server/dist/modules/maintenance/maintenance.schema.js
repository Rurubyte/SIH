"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.maintenanceUpdateSchema = exports.maintenanceCreateSchema = void 0;
const zod_1 = require("zod");
exports.maintenanceCreateSchema = zod_1.z.object({
    listingId: zod_1.z.string(),
    title: zod_1.z.string().min(3),
    description: zod_1.z.string().min(5),
    priority: zod_1.z.enum(["low", "medium", "high", "urgent"]).default("medium"),
    imageUrls: zod_1.z.array(zod_1.z.string().url()).optional(),
});
exports.maintenanceUpdateSchema = zod_1.z.object({
    status: zod_1.z.enum(["open", "in_progress", "resolved", "closed"]).optional(),
    priority: zod_1.z.enum(["low", "medium", "high", "urgent"]).optional(),
    resolvedAt: zod_1.z.coerce.date().optional(),
});
//# sourceMappingURL=maintenance.schema.js.map