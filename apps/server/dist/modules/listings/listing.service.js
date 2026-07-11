"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.listListings = listListings;
exports.createListing = createListing;
exports.getListingDetail = getListingDetail;
exports.updateListingRecord = updateListingRecord;
exports.deleteListingRecord = deleteListingRecord;
exports.addListingImage = addListingImage;
exports.removeListingImage = removeListingImage;
exports.approveListing = approveListing;
exports.rejectListing = rejectListing;
exports.toggleSaved = toggleSaved;
exports.savedForUser = savedForUser;
exports.nearby = nearby;
exports.aiRecommended = aiRecommended;
const db_1 = require("../../config/db");
const errorCodes_1 = require("../../constants/errorCodes");
const adminLog_utils_1 = require("../../utils/adminLog.utils");
const pagination_utils_1 = require("../../utils/pagination.utils");
const sanitizeInput_1 = require("../../utils/sanitizeInput");
const upload_utils_1 = require("../../utils/upload.utils");
async function emitNotificationSocket(userId, payload) {
    try {
        const { getIO } = await Promise.resolve().then(() => __importStar(require("../../realtime/socket")));
        getIO().to(`user:${userId}`).emit("new_notification", payload);
    }
    catch {
        /* socket optional */
    }
}
async function listListings(query, includeUnapproved = false) {
    const { page, limit, skip } = (0, pagination_utils_1.parsePagination)({
        page: query.page,
        limit: query.limit,
    });
    const where = {};
    if (query.city)
        where.city = { contains: query.city, mode: "insensitive" };
    if (query.state)
        where.state = { contains: query.state, mode: "insensitive" };
    if (query.type)
        where.type = query.type;
    if (query.rentMin !== undefined || query.rentMax !== undefined) {
        where.rentAmount = {};
        if (query.rentMin !== undefined)
            where.rentAmount.gte = query.rentMin;
        if (query.rentMax !== undefined)
            where.rentAmount.lte = query.rentMax;
    }
    if (!includeUnapproved) {
        where.isApproved = true;
        where.isActive = true;
    }
    const [total, rows] = await db_1.prisma.$transaction([
        db_1.prisma.listing.count({ where }),
        db_1.prisma.listing.findMany({
            where,
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
            include: { images: true, owner: { select: { id: true, email: true } } },
        }),
    ]);
    return { rows, meta: (0, pagination_utils_1.buildMeta)(total, page, limit) };
}
async function createListing(ownerId, data) {
    const listing = await db_1.prisma.listing.create({
        data: {
            ownerId,
            title: (0, sanitizeInput_1.sanitizeRichText)(data.title),
            description: (0, sanitizeInput_1.sanitizeRichText)(data.description),
            type: data.type,
            address: (0, sanitizeInput_1.sanitizeRichText)(data.address),
            area: (0, sanitizeInput_1.sanitizeRichText)(data.area),
            city: (0, sanitizeInput_1.sanitizeRichText)(data.city),
            state: (0, sanitizeInput_1.sanitizeRichText)(data.state),
            pincode: (0, sanitizeInput_1.sanitizeRichText)(data.pincode),
            latitude: data.latitude,
            longitude: data.longitude,
            nearbyColleges: data.nearbyColleges ?? [],
            rentAmount: data.rentAmount,
            depositAmount: data.depositAmount,
            maintenanceCharge: data.maintenanceCharge ?? null,
            totalRooms: data.totalRooms,
            availableRooms: data.availableRooms,
            maxOccupancy: data.maxOccupancy,
            isFurnished: data.isFurnished ?? false,
            hasAC: data.hasAC ?? false,
            hasWifi: data.hasWifi ?? false,
            hasWashing: data.hasWashing ?? false,
            hasKitchen: data.hasKitchen ?? false,
            hasParking: data.hasParking ?? false,
            hasGym: data.hasGym ?? false,
            hasLaundry: data.hasLaundry ?? false,
            hasCCTV: data.hasCCTV ?? false,
            hasGeyser: data.hasGeyser ?? false,
            amenities: data.amenities ?? [],
            smokingAllowed: data.smokingAllowed ?? false,
            petsAllowed: data.petsAllowed ?? false,
            guestsAllowed: data.guestsAllowed ?? true,
            preferredGender: data.preferredGender ?? null,
            foodPreference: data.foodPreference ?? null,
            availableFrom: data.availableFrom,
            minimumStay: data.minimumStay ?? null,
            aiTags: [],
        },
        include: { images: true },
    });
    return listing;
}
async function getListingDetail(id, viewerId) {
    const listing = await db_1.prisma.listing.findUnique({
        where: { id },
        include: {
            images: true,
            owner: { include: { profile: true } },
            reviews: { take: 10, orderBy: { createdAt: "desc" } },
        },
    });
    if (!listing) {
        const err = new Error("Listing not found");
        err.code = errorCodes_1.ERROR_CODES.LISTING_001;
        throw err;
    }
    const shouldIncrement = viewerId && viewerId !== listing.ownerId;
    if (shouldIncrement) {
        await db_1.prisma.listing.update({
            where: { id },
            data: { viewCount: { increment: 1 } },
        });
    }
    return listing;
}
async function updateListingRecord(id, ownerId, patch) {
    const existing = await db_1.prisma.listing.findUnique({ where: { id } });
    if (!existing) {
        const err = new Error("Listing not found");
        err.code = errorCodes_1.ERROR_CODES.LISTING_001;
        throw err;
    }
    if (existing.ownerId !== ownerId) {
        const err = new Error("Not listing owner");
        err.code = errorCodes_1.ERROR_CODES.LISTING_002;
        throw err;
    }
    const data = {};
    if (patch.title !== undefined)
        data.title = (0, sanitizeInput_1.sanitizeRichText)(patch.title);
    if (patch.description !== undefined)
        data.description = (0, sanitizeInput_1.sanitizeRichText)(patch.description);
    if (patch.address !== undefined)
        data.address = (0, sanitizeInput_1.sanitizeRichText)(patch.address);
    if (patch.area !== undefined)
        data.area = (0, sanitizeInput_1.sanitizeRichText)(patch.area);
    if (patch.city !== undefined)
        data.city = (0, sanitizeInput_1.sanitizeRichText)(patch.city);
    if (patch.state !== undefined)
        data.state = (0, sanitizeInput_1.sanitizeRichText)(patch.state);
    if (patch.pincode !== undefined)
        data.pincode = (0, sanitizeInput_1.sanitizeRichText)(patch.pincode);
    if (patch.latitude !== undefined)
        data.latitude = patch.latitude;
    if (patch.longitude !== undefined)
        data.longitude = patch.longitude;
    if (patch.nearbyColleges !== undefined)
        data.nearbyColleges = patch.nearbyColleges;
    if (patch.type !== undefined)
        data.type = patch.type;
    if (patch.rentAmount !== undefined)
        data.rentAmount = patch.rentAmount;
    if (patch.depositAmount !== undefined)
        data.depositAmount = patch.depositAmount;
    if (patch.maintenanceCharge !== undefined)
        data.maintenanceCharge = patch.maintenanceCharge;
    if (patch.totalRooms !== undefined)
        data.totalRooms = patch.totalRooms;
    if (patch.availableRooms !== undefined)
        data.availableRooms = patch.availableRooms;
    if (patch.maxOccupancy !== undefined)
        data.maxOccupancy = patch.maxOccupancy;
    if (patch.isFurnished !== undefined)
        data.isFurnished = patch.isFurnished;
    if (patch.hasAC !== undefined)
        data.hasAC = patch.hasAC;
    if (patch.hasWifi !== undefined)
        data.hasWifi = patch.hasWifi;
    if (patch.hasWashing !== undefined)
        data.hasWashing = patch.hasWashing;
    if (patch.hasKitchen !== undefined)
        data.hasKitchen = patch.hasKitchen;
    if (patch.hasParking !== undefined)
        data.hasParking = patch.hasParking;
    if (patch.hasGym !== undefined)
        data.hasGym = patch.hasGym;
    if (patch.hasLaundry !== undefined)
        data.hasLaundry = patch.hasLaundry;
    if (patch.hasCCTV !== undefined)
        data.hasCCTV = patch.hasCCTV;
    if (patch.hasGeyser !== undefined)
        data.hasGeyser = patch.hasGeyser;
    if (patch.amenities !== undefined)
        data.amenities = patch.amenities;
    if (patch.smokingAllowed !== undefined)
        data.smokingAllowed = patch.smokingAllowed;
    if (patch.petsAllowed !== undefined)
        data.petsAllowed = patch.petsAllowed;
    if (patch.guestsAllowed !== undefined)
        data.guestsAllowed = patch.guestsAllowed;
    if (patch.preferredGender !== undefined)
        data.preferredGender = patch.preferredGender;
    if (patch.foodPreference !== undefined)
        data.foodPreference = patch.foodPreference;
    if (patch.availableFrom !== undefined)
        data.availableFrom = patch.availableFrom;
    if (patch.minimumStay !== undefined)
        data.minimumStay = patch.minimumStay;
    return db_1.prisma.listing.update({
        where: { id },
        data,
        include: { images: true },
    });
}
async function deleteListingRecord(id, ownerId, role) {
    const existing = await db_1.prisma.listing.findUnique({ where: { id } });
    if (!existing) {
        const err = new Error("Listing not found");
        err.code = errorCodes_1.ERROR_CODES.LISTING_001;
        throw err;
    }
    if (existing.ownerId !== ownerId && role !== "ADMIN") {
        const err = new Error("Not listing owner");
        err.code = errorCodes_1.ERROR_CODES.LISTING_002;
        throw err;
    }
    await db_1.prisma.listing.delete({ where: { id } });
}
async function addListingImage(listingId, ownerId, buffer) {
    const listing = await db_1.prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing || listing.ownerId !== ownerId) {
        const err = new Error("Not listing owner");
        err.code = errorCodes_1.ERROR_CODES.LISTING_002;
        throw err;
    }
    const upload = await (0, upload_utils_1.uploadImageBuffer)(buffer, `listings/${listingId}`, {
        width: 1200,
        height: 800,
        crop: "limit",
        quality: 80,
    });
    const count = await db_1.prisma.listingImage.count({ where: { listingId } });
    return db_1.prisma.listingImage.create({
        data: {
            listingId,
            url: upload.url,
            publicId: upload.publicId,
            order: count,
            isPrimary: count === 0,
        },
    });
}
async function removeListingImage(listingId, imageId, ownerId) {
    const listing = await db_1.prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing || listing.ownerId !== ownerId) {
        const err = new Error("Not listing owner");
        err.code = errorCodes_1.ERROR_CODES.LISTING_002;
        throw err;
    }
    await db_1.prisma.listingImage.delete({ where: { id: imageId } });
}
async function approveListing(id, adminId) {
    const listing = await db_1.prisma.listing.update({
        where: { id },
        data: { isApproved: true, rejectionReason: null },
    });
    await db_1.prisma.notification.create({
        data: {
            userId: listing.ownerId,
            type: "LISTING_APPROVED",
            title: "Listing approved",
            body: `Your listing ${listing.title} is live.`,
            data: { listingId: listing.id },
        },
    });
    await emitNotificationSocket(listing.ownerId, {
        type: "LISTING_APPROVED",
        listingId: listing.id,
    });
    await (0, adminLog_utils_1.recordAdminLog)({
        adminId,
        action: "LISTING_APPROVE",
        target: "listing",
        targetId: id,
    });
    return listing;
}
async function rejectListing(id, adminId, reason) {
    const listing = await db_1.prisma.listing.update({
        where: { id },
        data: { isApproved: false, isActive: false, rejectionReason: reason },
    });
    await db_1.prisma.notification.create({
        data: {
            userId: listing.ownerId,
            type: "LISTING_REJECTED",
            title: "Listing rejected",
            body: reason,
            data: { listingId: listing.id },
        },
    });
    await emitNotificationSocket(listing.ownerId, {
        type: "LISTING_REJECTED",
        listingId: listing.id,
    });
    await (0, adminLog_utils_1.recordAdminLog)({
        adminId,
        action: "LISTING_REJECT",
        target: "listing",
        targetId: id,
        details: { reason },
    });
    return listing;
}
async function toggleSaved(userId, listingId) {
    const existing = await db_1.prisma.savedListing.findUnique({
        where: { userId_listingId: { userId, listingId } },
    });
    if (existing) {
        await db_1.prisma.savedListing.delete({ where: { id: existing.id } });
        await db_1.prisma.listing.update({
            where: { id: listingId },
            data: { saveCount: { decrement: 1 } },
        });
        return { saved: false };
    }
    await db_1.prisma.savedListing.create({ data: { userId, listingId } });
    await db_1.prisma.listing.update({
        where: { id: listingId },
        data: { saveCount: { increment: 1 } },
    });
    return { saved: true };
}
async function savedForUser(userId) {
    return db_1.prisma.savedListing.findMany({
        where: { userId },
        include: { listing: { include: { images: true } } },
        orderBy: { createdAt: "desc" },
    });
}
async function nearby(lat, lng, radiusKm) {
    const deltaLat = radiusKm / 111;
    const deltaLng = radiusKm / (111 * Math.cos((lat * Math.PI) / 180) || 1);
    return db_1.prisma.listing.findMany({
        where: {
            isApproved: true,
            isActive: true,
            latitude: { gte: lat - deltaLat, lte: lat + deltaLat },
            longitude: { gte: lng - deltaLng, lte: lng + deltaLng },
        },
        include: { images: true },
        take: 50,
    });
}
async function aiRecommended(userId) {
    const profile = await db_1.prisma.profile.findUnique({ where: { userId } });
    if (!profile)
        return db_1.prisma.listing.findMany({ where: { isApproved: true }, take: 10 });
    const prefAreas = profile.preferredAreas;
    const budgetMax = profile.budgetMax ?? undefined;
    const budgetMin = profile.budgetMin ?? undefined;
    return db_1.prisma.listing.findMany({
        where: {
            isApproved: true,
            isActive: true,
            ...(prefAreas.length ? { city: { in: prefAreas } } : {}),
            ...(budgetMin !== undefined ? { rentAmount: { gte: budgetMin } } : {}),
            ...(budgetMax !== undefined ? { rentAmount: { lte: budgetMax } } : {}),
        },
        include: { images: true },
        take: 20,
        orderBy: { isFeatured: "desc" },
    });
}
//# sourceMappingURL=listing.service.js.map