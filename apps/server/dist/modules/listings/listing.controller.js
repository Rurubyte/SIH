"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listingImageUpload = void 0;
exports.list = list;
exports.create = create;
exports.detail = detail;
exports.update = update;
exports.remove = remove;
exports.uploadImageHandler = uploadImageHandler;
exports.deleteImage = deleteImage;
exports.approve = approve;
exports.reject = reject;
exports.save = save;
exports.saved = saved;
exports.nearbyList = nearbyList;
exports.aiRec = aiRec;
const errorCodes_1 = require("../../constants/errorCodes");
const rateLimiter_middleware_1 = require("../../middleware/rateLimiter.middleware");
const upload_middleware_1 = require("../../middleware/upload.middleware");
const response_utils_1 = require("../../utils/response.utils");
const listing_service_1 = require("./listing.service");
async function list(req, res) {
    const query = req.validatedQuery;
    const adminSeesDraft = req.user?.role === "ADMIN" && query.approvedOnly === "false";
    const result = await (0, listing_service_1.listListings)(query, adminSeesDraft);
    (0, response_utils_1.sendSuccess)(res, result.rows, "Listings fetched", 200, result.meta);
}
async function create(req, res) {
    try {
        if (!req.user)
            return;
        const body = req.validatedBody;
        const listing = await (0, listing_service_1.createListing)(req.user.id, body);
        (0, response_utils_1.sendSuccess)(res, listing, "Listing created", 201);
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.LISTING_002, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function detail(req, res) {
    try {
        const listing = await (0, listing_service_1.getListingDetail)(req.params.id, req.user?.id);
        (0, response_utils_1.sendSuccess)(res, listing, "Listing detail");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.LISTING_001, err instanceof Error ? err.message : "Not found", 404);
    }
}
async function update(req, res) {
    try {
        if (!req.user)
            return;
        const body = req.validatedBody;
        const listing = await (0, listing_service_1.updateListingRecord)(req.params.id, req.user.id, body);
        (0, response_utils_1.sendSuccess)(res, listing, "Listing updated");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.LISTING_002;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function remove(req, res) {
    try {
        if (!req.user)
            return;
        await (0, listing_service_1.deleteListingRecord)(req.params.id, req.user.id, req.user.role);
        (0, response_utils_1.sendSuccess)(res, null, "Listing deleted");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.LISTING_002;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function uploadImageHandler(req, res) {
    try {
        if (!req.user)
            return;
        const file = req.file;
        if (!file) {
            (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.UPLOAD_002, "Image required", 400);
            return;
        }
        const img = await (0, listing_service_1.addListingImage)(req.params.id, req.user.id, file.buffer);
        (0, response_utils_1.sendSuccess)(res, img, "Image uploaded", 201);
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.UPLOAD_002;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "Upload failed", 400);
    }
}
async function deleteImage(req, res) {
    try {
        if (!req.user)
            return;
        await (0, listing_service_1.removeListingImage)(req.params.id, req.params.imageId, req.user.id);
        (0, response_utils_1.sendSuccess)(res, null, "Image removed");
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.LISTING_002;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function approve(req, res) {
    if (!req.user)
        return;
    const listing = await (0, listing_service_1.approveListing)(req.params.id, req.user.id);
    (0, response_utils_1.sendSuccess)(res, listing, "Listing approved");
}
async function reject(req, res) {
    if (!req.user)
        return;
    const body = req.validatedBody;
    const listing = await (0, listing_service_1.rejectListing)(req.params.id, req.user.id, body.reason);
    (0, response_utils_1.sendSuccess)(res, listing, "Listing rejected");
}
async function save(req, res) {
    if (!req.user)
        return;
    const result = await (0, listing_service_1.toggleSaved)(req.user.id, req.params.id);
    (0, response_utils_1.sendSuccess)(res, result, "Saved toggled");
}
async function saved(req, res) {
    if (!req.user)
        return;
    const rows = await (0, listing_service_1.savedForUser)(req.user.id);
    (0, response_utils_1.sendSuccess)(res, rows, "Saved listings");
}
async function nearbyList(req, res) {
    const q = req.validatedQuery;
    const rows = await (0, listing_service_1.nearby)(q.lat, q.lng, q.radiusKm ?? 5);
    (0, response_utils_1.sendSuccess)(res, rows, "Nearby listings");
}
async function aiRec(req, res) {
    if (!req.user)
        return;
    const rows = await (0, listing_service_1.aiRecommended)(req.user.id);
    (0, response_utils_1.sendSuccess)(res, rows, "AI recommendations");
}
exports.listingImageUpload = [rateLimiter_middleware_1.uploadLimiter, upload_middleware_1.uploadImage.single("file")];
//# sourceMappingURL=listing.controller.js.map