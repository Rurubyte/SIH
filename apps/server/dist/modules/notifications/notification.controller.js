"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.list = list;
exports.readOne = readOne;
exports.readAll = readAll;
exports.remove = remove;
const db_1 = require("../../config/db");
const errorCodes_1 = require("../../constants/errorCodes");
const response_utils_1 = require("../../utils/response.utils");
async function list(req, res) {
    if (!req.user)
        return;
    const rows = await db_1.prisma.notification.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: "desc" },
        take: 100,
    });
    (0, response_utils_1.sendSuccess)(res, rows, "Notifications");
}
async function readOne(req, res) {
    if (!req.user)
        return;
    const updated = await db_1.prisma.notification.updateMany({
        where: { id: req.params.id, userId: req.user.id },
        data: { isRead: true, readAt: new Date() },
    });
    if (!updated.count) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, "Notification not found", 404);
        return;
    }
    (0, response_utils_1.sendSuccess)(res, null, "Marked read");
}
async function readAll(req, res) {
    if (!req.user)
        return;
    await db_1.prisma.notification.updateMany({
        where: { userId: req.user.id },
        data: { isRead: true, readAt: new Date() },
    });
    (0, response_utils_1.sendSuccess)(res, null, "All read");
}
async function remove(req, res) {
    if (!req.user)
        return;
    await db_1.prisma.notification.deleteMany({
        where: { id: req.params.id, userId: req.user.id },
    });
    (0, response_utils_1.sendSuccess)(res, null, "Deleted");
}
//# sourceMappingURL=notification.controller.js.map