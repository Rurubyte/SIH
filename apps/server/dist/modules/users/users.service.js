"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listUsers = listUsers;
exports.getUserPublic = getUserPublic;
exports.updateUserRecord = updateUserRecord;
exports.deleteUserRecord = deleteUserRecord;
exports.banUser = banUser;
const db_1 = require("../../config/db");
const errorCodes_1 = require("../../constants/errorCodes");
const pagination_utils_1 = require("../../utils/pagination.utils");
const adminLog_utils_1 = require("../../utils/adminLog.utils");
async function listUsers(query) {
    const { page, limit, skip } = (0, pagination_utils_1.parsePagination)(query);
    const [total, rows] = await db_1.prisma.$transaction([
        db_1.prisma.user.count(),
        db_1.prisma.user.findMany({
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
            include: { profile: true },
        }),
    ]);
    return { rows, meta: (0, pagination_utils_1.buildMeta)(total, page, limit) };
}
async function getUserPublic(id) {
    const user = await db_1.prisma.user.findUnique({
        where: { id },
        include: { profile: true },
    });
    if (!user) {
        const err = new Error("User not found");
        err.code = errorCodes_1.ERROR_CODES.USER_001;
        throw err;
    }
    const { passwordHash: _p, refreshToken: _r, emailVerifyToken: _e, passwordResetToken: _pr, passwordResetExpiry: _pre, ...safe } = user;
    return safe;
}
async function updateUserRecord(id, data, actorId, actorRole) {
    if (actorRole !== "ADMIN" && actorId !== id) {
        const err = new Error("Insufficient permissions");
        err.code = errorCodes_1.ERROR_CODES.AUTH_006;
        throw err;
    }
    const updated = await db_1.prisma.user.update({
        where: { id },
        data,
        include: { profile: true },
    });
    return updated;
}
async function deleteUserRecord(id, actorId, actorRole) {
    if (actorRole !== "ADMIN" && actorId !== id) {
        const err = new Error("Insufficient permissions");
        err.code = errorCodes_1.ERROR_CODES.AUTH_006;
        throw err;
    }
    await db_1.prisma.user.delete({ where: { id } });
}
async function banUser(id, adminId, banned) {
    await db_1.prisma.user.update({
        where: { id },
        data: { isBanned: banned },
    });
    await (0, adminLog_utils_1.recordAdminLog)({
        adminId,
        action: banned ? "USER_BAN" : "USER_UNBAN",
        target: "user",
        targetId: id,
    });
}
//# sourceMappingURL=users.service.js.map