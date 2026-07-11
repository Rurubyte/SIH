"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.list = list;
exports.getOne = getOne;
exports.patch = patch;
exports.remove = remove;
exports.ban = ban;
exports.unban = unban;
const errorCodes_1 = require("../../constants/errorCodes");
const response_utils_1 = require("../../utils/response.utils");
const users_service_1 = require("./users.service");
async function list(req, res) {
    const result = await (0, users_service_1.listUsers)(req.query);
    (0, response_utils_1.sendSuccess)(res, result.rows, "Users listed", 200, result.meta);
}
async function getOne(req, res) {
    try {
        const user = await (0, users_service_1.getUserPublic)(req.params.id);
        (0, response_utils_1.sendSuccess)(res, user, "User fetched");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, err instanceof Error ? err.message : "Not found", 404);
    }
}
async function patch(req, res) {
    try {
        if (!req.user)
            return;
        const body = req.validatedBody;
        const updated = await (0, users_service_1.updateUserRecord)(req.params.id, body, req.user.id, req.user.role);
        (0, response_utils_1.sendSuccess)(res, updated, "User updated");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.INTERNAL_ERROR;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "Update failed", 400);
    }
}
async function remove(req, res) {
    try {
        if (!req.user)
            return;
        await (0, users_service_1.deleteUserRecord)(req.params.id, req.user.id, req.user.role);
        (0, response_utils_1.sendSuccess)(res, null, "User deleted");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.INTERNAL_ERROR;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "Delete failed", 400);
    }
}
async function ban(req, res) {
    if (!req.user)
        return;
    await (0, users_service_1.banUser)(req.params.id, req.user.id, true);
    (0, response_utils_1.sendSuccess)(res, null, "User banned");
}
async function unban(req, res) {
    if (!req.user)
        return;
    await (0, users_service_1.banUser)(req.params.id, req.user.id, false);
    (0, response_utils_1.sendSuccess)(res, null, "User unbanned");
}
//# sourceMappingURL=users.controller.js.map