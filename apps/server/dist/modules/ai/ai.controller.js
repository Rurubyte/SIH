"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.matchRoommatesHandler = matchRoommatesHandler;
exports.recommendHandler = recommendHandler;
exports.analyzeHandler = analyzeHandler;
exports.explainHandler = explainHandler;
exports.smartSearchHandler = smartSearchHandler;
exports.onboardingHandler = onboardingHandler;
exports.listingDescHandler = listingDescHandler;
const errorCodes_1 = require("../../constants/errorCodes");
const response_utils_1 = require("../../utils/response.utils");
const ai_service_1 = require("./ai.service");
async function matchRoommatesHandler(req, res) {
    try {
        if (!req.user)
            return;
        const body = req.validatedBody;
        const data = await (0, ai_service_1.matchRoommates)(body.targetUserId ?? req.user.id);
        (0, response_utils_1.sendSuccess)(res, data, "Matches ready");
    }
    catch {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.AI_001, "Unable to compute matches", 503);
    }
}
async function recommendHandler(req, res) {
    try {
        if (!req.user)
            return;
        const text = await (0, ai_service_1.recommendListings)(req.user.id);
        (0, response_utils_1.sendSuccess)(res, { text }, "Recommendations");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.AI_001;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "AI failure", 503);
    }
}
async function analyzeHandler(req, res) {
    try {
        if (!req.user)
            return;
        const text = await (0, ai_service_1.analyzeProfile)(req.user.id);
        (0, response_utils_1.sendSuccess)(res, { text }, "Analysis ready");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.AI_001;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "AI failure", 503);
    }
}
async function explainHandler(req, res) {
    try {
        const body = req.validatedBody;
        const text = await (0, ai_service_1.explainCompatibilityPair)(body.userAId, body.userBId);
        (0, response_utils_1.sendSuccess)(res, { text }, "Explanation ready");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.AI_001;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "AI failure", 503);
    }
}
async function smartSearchHandler(req, res) {
    try {
        const body = req.validatedBody;
        const text = await (0, ai_service_1.smartSearchConversion)(body.query);
        (0, response_utils_1.sendSuccess)(res, { text }, "Structured intent");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.AI_001;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "AI failure", 503);
    }
}
async function onboardingHandler(req, res) {
    try {
        const body = req.validatedBody;
        const text = await (0, ai_service_1.onboardingAssistantReply)(body.message);
        (0, response_utils_1.sendSuccess)(res, { text }, "Assistant reply");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.AI_001;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "AI failure", 503);
    }
}
async function listingDescHandler(req, res) {
    try {
        const body = req.validatedBody;
        const text = await (0, ai_service_1.generateListingDescription)({
            title: body.title,
            highlights: body.highlights,
        });
        (0, response_utils_1.sendSuccess)(res, { text }, "Description generated");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.AI_001;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "AI failure", 503);
    }
}
//# sourceMappingURL=ai.controller.js.map