"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUserSchema = void 0;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
exports.updateUserSchema = zod_1.z.object({
    phone: zod_1.z.string().optional(),
    role: zod_1.z.nativeEnum(client_1.UserRole).optional(),
    isActive: zod_1.z.boolean().optional(),
});
//# sourceMappingURL=users.schema.js.map