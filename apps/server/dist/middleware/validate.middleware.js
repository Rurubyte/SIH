"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateBody = validateBody;
exports.validateQuery = validateQuery;
const response_utils_1 = require("../utils/response.utils");
function validateBody(schema) {
    return (req, res, next) => {
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
            (0, response_utils_1.sendValidationError)(res, "Invalid request body", parsed.error.flatten());
            return;
        }
        req.validatedBody = parsed.data;
        next();
    };
}
function validateQuery(schema) {
    return (req, res, next) => {
        const parsed = schema.safeParse(req.query);
        if (!parsed.success) {
            (0, response_utils_1.sendValidationError)(res, "Invalid query parameters", parsed.error.flatten());
            return;
        }
        req.validatedQuery = parsed.data;
        next();
    };
}
//# sourceMappingURL=validate.middleware.js.map