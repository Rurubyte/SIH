"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parsePagination = parsePagination;
exports.buildMeta = buildMeta;
function parsePagination(query) {
    const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
    const limitRaw = Number.parseInt(query.limit ?? "20", 10) || 20;
    const limit = Math.min(100, Math.max(1, limitRaw));
    return { page, limit, skip: (page - 1) * limit };
}
function buildMeta(total, page, limit) {
    return {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
    };
}
//# sourceMappingURL=pagination.utils.js.map