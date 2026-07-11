"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listForUser = listForUser;
exports.createRequest = createRequest;
exports.detail = detail;
exports.updateRequest = updateRequest;
exports.remove = remove;
const db_1 = require("../../config/db");
const errorCodes_1 = require("../../constants/errorCodes");
async function assertListingAccess(listingId, userId, roles) {
    const listing = await db_1.prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) {
        const err = new Error("Listing not found");
        err.code = errorCodes_1.ERROR_CODES.LISTING_001;
        throw err;
    }
    const activeBooking = await db_1.prisma.booking.findFirst({
        where: {
            listingId,
            guestId: userId,
            status: { in: ["CONFIRMED", "PENDING"] },
        },
    });
    const allowed = listing.ownerId === userId ||
        Boolean(activeBooking) ||
        roles.includes("ADMIN") ||
        roles.includes("CO_LIVING_MANAGER");
    if (!allowed) {
        const err = new Error("Not authorized for this listing");
        err.code = errorCodes_1.ERROR_CODES.LISTING_002;
        throw err;
    }
}
async function listForUser(userId, roles) {
    if (roles.includes("ADMIN") || roles.includes("CO_LIVING_MANAGER")) {
        return db_1.prisma.maintenanceRequest.findMany({
            orderBy: { createdAt: "desc" },
            include: { listing: true, user: true },
            take: 200,
        });
    }
    return db_1.prisma.maintenanceRequest.findMany({
        where: {
            OR: [{ userId }, { listing: { ownerId: userId } }],
        },
        orderBy: { createdAt: "desc" },
        include: { listing: true },
    });
}
async function createRequest(input) {
    await assertListingAccess(input.listingId, input.userId, input.roles);
    return db_1.prisma.maintenanceRequest.create({
        data: {
            listingId: input.listingId,
            userId: input.userId,
            title: input.title,
            description: input.description,
            priority: input.priority,
            imageUrls: input.imageUrls ?? [],
        },
    });
}
async function detail(id, userId, roles) {
    const req = await db_1.prisma.maintenanceRequest.findUnique({
        where: { id },
        include: { listing: true },
    });
    if (!req) {
        const err = new Error("Not found");
        err.code = errorCodes_1.ERROR_CODES.LISTING_001;
        throw err;
    }
    const allowed = req.userId === userId ||
        req.listing.ownerId === userId ||
        roles.includes("ADMIN") ||
        roles.includes("CO_LIVING_MANAGER");
    if (!allowed) {
        const err = new Error("Forbidden");
        err.code = errorCodes_1.ERROR_CODES.AUTH_006;
        throw err;
    }
    return req;
}
async function updateRequest(id, userId, roles, data) {
    const existing = await detail(id, userId, roles);
    const manager = roles.includes("ADMIN") ||
        roles.includes("CO_LIVING_MANAGER") ||
        existing.listing.ownerId === userId;
    if (!manager) {
        const err = new Error("Forbidden");
        err.code = errorCodes_1.ERROR_CODES.AUTH_006;
        throw err;
    }
    return db_1.prisma.maintenanceRequest.update({
        where: { id },
        data,
    });
}
async function remove(id, userId, roles) {
    const existing = await detail(id, userId, roles);
    if (!roles.includes("ADMIN") && existing.userId !== userId) {
        const err = new Error("Forbidden");
        err.code = errorCodes_1.ERROR_CODES.AUTH_006;
        throw err;
    }
    await db_1.prisma.maintenanceRequest.delete({ where: { id } });
}
//# sourceMappingURL=maintenance.service.js.map