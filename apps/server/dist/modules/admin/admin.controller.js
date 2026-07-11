"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dash = dash;
exports.users = users;
exports.listings = listings;
exports.bookings = bookings;
exports.payments = payments;
exports.reports = reports;
exports.logs = logs;
exports.banUserAdmin = banUserAdmin;
exports.feature = feature;
exports.deleteListing = deleteListing;
const errorCodes_1 = require("../../constants/errorCodes");
const response_utils_1 = require("../../utils/response.utils");
const admin_service_1 = require("./admin.service");
async function dash(req, res) {
    const data = await (0, admin_service_1.dashboard)();
    (0, response_utils_1.sendSuccess)(res, data, "Dashboard");
}
async function users(req, res) {
    const query = req.validatedQuery;
    const result = await (0, admin_service_1.adminUsers)(query);
    (0, response_utils_1.sendSuccess)(res, result.rows, "Users", 200, result.meta);
}
async function listings(req, res) {
    const query = req.validatedQuery;
    const result = await (0, admin_service_1.adminListings)(query);
    (0, response_utils_1.sendSuccess)(res, result.rows, "Listings", 200, result.meta);
}
async function bookings(req, res) {
    const rows = await (0, admin_service_1.adminBookings)();
    (0, response_utils_1.sendSuccess)(res, rows, "Bookings");
}
async function payments(req, res) {
    const rows = await (0, admin_service_1.adminPayments)();
    (0, response_utils_1.sendSuccess)(res, rows, "Payments");
}
async function reports(req, res) {
    const data = await (0, admin_service_1.flaggedReports)();
    (0, response_utils_1.sendSuccess)(res, data, "Reports");
}
async function logs(req, res) {
    const rows = await (0, admin_service_1.adminLogs)();
    (0, response_utils_1.sendSuccess)(res, rows, "Logs");
}
async function banUserAdmin(req, res) {
    if (!req.user)
        return;
    const body = req.validatedBody;
    await (0, admin_service_1.toggleBanAdmin)(req.user.id, req.params.id, body.banned);
    (0, response_utils_1.sendSuccess)(res, null, "User updated");
}
async function feature(req, res) {
    try {
        if (!req.user)
            return;
        const body = req.validatedBody;
        const listing = await (0, admin_service_1.featureListing)(req.user.id, req.params.id, body.featured);
        (0, response_utils_1.sendSuccess)(res, listing, "Listing featured");
    }
    catch {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.LISTING_001, "Listing not found", 404);
    }
}
async function deleteListing(req, res) {
    try {
        if (!req.user)
            return;
        await (0, admin_service_1.forceDeleteListing)(req.user.id, req.params.id);
        (0, response_utils_1.sendSuccess)(res, null, "Listing deleted");
    }
    catch {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.LISTING_001, "Listing not found", 404);
    }
}
//# sourceMappingURL=admin.controller.js.map