"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.list = list;
exports.create = create;
exports.getOne = getOne;
exports.patch = patch;
exports.destroy = destroy;
const errorCodes_1 = require("../../constants/errorCodes");
const response_utils_1 = require("../../utils/response.utils");
const maintenance_service_1 = require("./maintenance.service");
async function list(req, res) {
    if (!req.user)
        return;
    const rows = await (0, maintenance_service_1.listForUser)(req.user.id, [req.user.role]);
    (0, response_utils_1.sendSuccess)(res, rows, "Maintenance requests");
}
async function create(req, res) {
    try {
        if (!req.user)
            return;
        const body = req.validatedBody;
        const row = await (0, maintenance_service_1.createRequest)({
            userId: req.user.id,
            roles: [req.user.role],
            listingId: body.listingId,
            title: body.title,
            description: body.description,
            priority: body.priority,
            imageUrls: body.imageUrls,
        });
        (0, response_utils_1.sendSuccess)(res, row, "Created", 201);
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.LISTING_001;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function getOne(req, res) {
    try {
        if (!req.user)
            return;
        const row = await (0, maintenance_service_1.detail)(req.params.id, req.user.id, [req.user.role]);
        (0, response_utils_1.sendSuccess)(res, row, "Detail");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.LISTING_001;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "Failed", 404);
    }
}
async function patch(req, res) {
    try {
        if (!req.user)
            return;
        const body = req.validatedBody;
        const row = await (0, maintenance_service_1.updateRequest)(req.params.id, req.user.id, [req.user.role], body);
        (0, response_utils_1.sendSuccess)(res, row, "Updated");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.AUTH_006;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function destroy(req, res) {
    try {
        if (!req.user)
            return;
        await (0, maintenance_service_1.remove)(req.params.id, req.user.id, [req.user.role]);
        (0, response_utils_1.sendSuccess)(res, null, "Deleted");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.AUTH_006;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "Failed", 400);
    }
}
//# sourceMappingURL=maintenance.controller.js.map