"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireRole = requireRole;
const errorCodes_1 = require("../constants/errorCodes");
const response_utils_1 = require("../utils/response.utils");
function requireRole(roles) {
    return (req, res, next) => {
        if (!req.user) {
            (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.AUTH_003, "Unauthorized", 401);
            return;
        }
        if (!roles.includes(req.user.role)) {
            (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.AUTH_006, "Insufficient permissions", 403);
            return;
        }
        next();
    };
}
//# sourceMappingURL=role.middleware.js.map