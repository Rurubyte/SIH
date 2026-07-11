"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminFeatureSchema = exports.adminListingsQuerySchema = exports.adminUsersQuerySchema = exports.adminBanSchema = void 0;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
exports.adminBanSchema = zod_1.z.object({
    banned: zod_1.z.boolean(),
});
exports.adminUsersQuerySchema = zod_1.z.object({
    page: zod_1.z.string().optional(),
    limit: zod_1.z.string().optional(),
    role: zod_1.z.nativeEnum(client_1.UserRole).optional(),
});
exports.adminListingsQuerySchema = zod_1.z.object({
    page: zod_1.z.string().optional(),
    limit: zod_1.z.string().optional(),
    approved: zod_1.z.enum(["true", "false"]).optional(),
});
exports.adminFeatureSchema = zod_1.z.object({
    featured: zod_1.z.boolean(),
});
//# sourceMappingURL=admin.schema.js.map