"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listingNearbyQuerySchema = exports.rejectListingSchema = exports.listingUpdateSchema = exports.listingCreateSchema = exports.listingListQuerySchema = void 0;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
exports.listingListQuerySchema = zod_1.z.object({
    page: zod_1.z.string().optional(),
    limit: zod_1.z.string().optional(),
    city: zod_1.z.string().optional(),
    state: zod_1.z.string().optional(),
    type: zod_1.z.nativeEnum(client_1.ListingType).optional(),
    rentMin: zod_1.z.coerce.number().optional(),
    rentMax: zod_1.z.coerce.number().optional(),
    approvedOnly: zod_1.z.enum(["true", "false"]).optional(),
});
exports.listingCreateSchema = zod_1.z.object({
    title: zod_1.z.string().min(3),
    description: zod_1.z.string().min(10),
    type: zod_1.z.nativeEnum(client_1.ListingType),
    address: zod_1.z.string().min(3),
    area: zod_1.z.string().min(1),
    city: zod_1.z.string().min(1),
    state: zod_1.z.string().min(1),
    pincode: zod_1.z.string().min(3),
    latitude: zod_1.z.number(),
    longitude: zod_1.z.number(),
    nearbyColleges: zod_1.z.array(zod_1.z.string()).default([]),
    rentAmount: zod_1.z.number().positive(),
    depositAmount: zod_1.z.number().nonnegative(),
    maintenanceCharge: zod_1.z.number().optional(),
    totalRooms: zod_1.z.number().int().positive(),
    availableRooms: zod_1.z.number().int().positive(),
    maxOccupancy: zod_1.z.number().int().positive(),
    isFurnished: zod_1.z.boolean().optional(),
    hasAC: zod_1.z.boolean().optional(),
    hasWifi: zod_1.z.boolean().optional(),
    hasWashing: zod_1.z.boolean().optional(),
    hasKitchen: zod_1.z.boolean().optional(),
    hasParking: zod_1.z.boolean().optional(),
    hasGym: zod_1.z.boolean().optional(),
    hasLaundry: zod_1.z.boolean().optional(),
    hasCCTV: zod_1.z.boolean().optional(),
    hasGeyser: zod_1.z.boolean().optional(),
    amenities: zod_1.z.array(zod_1.z.string()).optional(),
    smokingAllowed: zod_1.z.boolean().optional(),
    petsAllowed: zod_1.z.boolean().optional(),
    guestsAllowed: zod_1.z.boolean().optional(),
    preferredGender: zod_1.z.string().optional(),
    foodPreference: zod_1.z.string().optional(),
    availableFrom: zod_1.z.coerce.date(),
    minimumStay: zod_1.z.number().optional(),
});
exports.listingUpdateSchema = exports.listingCreateSchema.partial();
exports.rejectListingSchema = zod_1.z.object({
    reason: zod_1.z.string().min(3),
});
exports.listingNearbyQuerySchema = zod_1.z.object({
    lat: zod_1.z.coerce.number(),
    lng: zod_1.z.coerce.number(),
    radiusKm: zod_1.z.coerce.number().optional().default(5),
});
//# sourceMappingURL=listing.schema.js.map