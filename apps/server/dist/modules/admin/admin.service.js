"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dashboard = dashboard;
exports.adminUsers = adminUsers;
exports.adminListings = adminListings;
exports.adminBookings = adminBookings;
exports.adminPayments = adminPayments;
exports.flaggedReports = flaggedReports;
exports.adminLogs = adminLogs;
exports.toggleBanAdmin = toggleBanAdmin;
exports.featureListing = featureListing;
exports.forceDeleteListing = forceDeleteListing;
const db_1 = require("../../config/db");
const adminLog_utils_1 = require("../../utils/adminLog.utils");
const pagination_utils_1 = require("../../utils/pagination.utils");
const users_service_1 = require("../users/users.service");
async function dashboard() {
    const [users, listings, bookings, payments, notifications] = await Promise.all([
        db_1.prisma.user.count(),
        db_1.prisma.listing.count(),
        db_1.prisma.booking.count(),
        db_1.prisma.payment.count(),
        db_1.prisma.notification.count(),
    ]);
    const pendingListings = await db_1.prisma.listing.count({ where: { isApproved: false } });
    return {
        totals: { users, listings, bookings, payments, notifications },
        pendingListings,
    };
}
async function adminUsers(query) {
    const { page, limit, skip } = (0, pagination_utils_1.parsePagination)({
        page: query.page,
        limit: query.limit,
    });
    const where = query.role ? { role: query.role } : {};
    const [total, rows] = await db_1.prisma.$transaction([
        db_1.prisma.user.count({ where }),
        db_1.prisma.user.findMany({
            where,
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
            include: { profile: true },
        }),
    ]);
    return { rows, meta: (0, pagination_utils_1.buildMeta)(total, page, limit) };
}
async function adminListings(query) {
    const { page, limit, skip } = (0, pagination_utils_1.parsePagination)({
        page: query.page,
        limit: query.limit,
    });
    const where = query.approved === "false"
        ? { isApproved: false }
        : query.approved === "true"
            ? { isApproved: true }
            : {};
    const [total, rows] = await db_1.prisma.$transaction([
        db_1.prisma.listing.count({ where }),
        db_1.prisma.listing.findMany({
            where,
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
            include: { images: true, owner: true },
        }),
    ]);
    return { rows, meta: (0, pagination_utils_1.buildMeta)(total, page, limit) };
}
async function adminBookings() {
    return db_1.prisma.booking.findMany({
        orderBy: { createdAt: "desc" },
        include: { listing: true, guest: true, host: true },
        take: 200,
    });
}
async function adminPayments() {
    return db_1.prisma.payment.findMany({
        orderBy: { createdAt: "desc" },
        include: { user: true, booking: true },
        take: 200,
    });
}
async function flaggedReports() {
    const listings = await db_1.prisma.listing.findMany({
        where: { rejectionReason: { not: null } },
        take: 50,
    });
    const maintenance = await db_1.prisma.maintenanceRequest.findMany({
        where: { priority: "urgent", status: { not: "resolved" } },
        take: 50,
        include: { listing: true },
    });
    return { listings, maintenance };
}
async function adminLogs() {
    return db_1.prisma.adminLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 200,
        include: { admin: { select: { email: true } } },
    });
}
async function toggleBanAdmin(adminId, userId, banned) {
    await (0, users_service_1.banUser)(userId, adminId, banned);
}
async function featureListing(adminId, listingId, featured) {
    const listing = await db_1.prisma.listing.update({
        where: { id: listingId },
        data: { isFeatured: featured },
    });
    await (0, adminLog_utils_1.recordAdminLog)({
        adminId,
        action: featured ? "LISTING_FEATURE" : "LISTING_UNFEATURE",
        target: "listing",
        targetId: listingId,
    });
    return listing;
}
async function forceDeleteListing(adminId, listingId) {
    await db_1.prisma.listing.delete({ where: { id: listingId } });
    await (0, adminLog_utils_1.recordAdminLog)({
        adminId,
        action: "LISTING_FORCE_DELETE",
        target: "listing",
        targetId: listingId,
    });
}
//# sourceMappingURL=admin.service.js.map