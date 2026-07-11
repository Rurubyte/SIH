"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.recordAdminLog = recordAdminLog;
const db_1 = require("../config/db");
async function recordAdminLog(input) {
    await db_1.prisma.adminLog.create({
        data: {
            adminId: input.adminId,
            action: input.action,
            target: input.target,
            targetId: input.targetId,
            details: input.details,
        },
    });
}
//# sourceMappingURL=adminLog.utils.js.map