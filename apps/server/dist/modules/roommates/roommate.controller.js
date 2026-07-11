"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.matches = matches;
exports.profile = profile;
exports.compat = compat;
exports.requestUser = requestUser;
exports.respond = respond;
exports.requests = requests;
exports.aiMatches = aiMatches;
const errorCodes_1 = require("../../constants/errorCodes");
const response_utils_1 = require("../../utils/response.utils");
const roommate_service_1 = require("./roommate.service");
async function matches(req, res) {
    try {
        if (!req.user)
            return;
        const data = await (0, roommate_service_1.findMatches)(req.user.id);
        (0, response_utils_1.sendSuccess)(res, data, "Matches computed");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function profile(req, res) {
    try {
        const profile = await (0, roommate_service_1.publicRoommate)(req.params.userId);
        (0, response_utils_1.sendSuccess)(res, profile, "Roommate profile");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, err instanceof Error ? err.message : "Not found", 404);
    }
}
async function compat(req, res) {
    try {
        if (!req.user)
            return;
        const score = await (0, roommate_service_1.compatibility)(req.user.id, req.params.userId);
        (0, response_utils_1.sendSuccess)(res, score, "Compatibility score");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function requestUser(req, res) {
    try {
        if (!req.user)
            return;
        const body = req.validatedBody;
        const record = await (0, roommate_service_1.sendRequest)(req.user.id, req.params.userId, body.message);
        (0, response_utils_1.sendSuccess)(res, record, "Request sent", 201);
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function respond(req, res) {
    try {
        if (!req.user)
            return;
        const body = req.validatedBody;
        const record = await (0, roommate_service_1.respondRequest)(req.user.id, req.params.requestId, body.status);
        (0, response_utils_1.sendSuccess)(res, record, "Request updated");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function requests(req, res) {
    if (!req.user)
        return;
    const data = await (0, roommate_service_1.listRequests)(req.user.id);
    (0, response_utils_1.sendSuccess)(res, data, "Requests");
}
async function aiMatches(req, res) {
    await matches(req, res);
}
//# sourceMappingURL=roommate.controller.js.map