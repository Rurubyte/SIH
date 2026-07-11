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
exports.listMine = listMine;
exports.createBooking = createBooking;
exports.detail = detail;
exports.confirm = confirm;
exports.reject = reject;
exports.cancel = cancel;
exports.complete = complete;
const client_1 = require("@prisma/client");
const db_1 = require("../../config/db");
const errorCodes_1 = require("../../constants/errorCodes");
async function notify(userId, type, title, body, data) {
    const n = await db_1.prisma.notification.create({
        data: { userId, type, title, body, data },
    });
    try {
        const { getIO } = await Promise.resolve().then(() => __importStar(require("../../realtime/socket")));
        getIO().to(`user:${userId}`).emit("new_notification", n);
    }
    catch {
        /* optional */
    }
    return n;
}
async function listMine(userId) {
    return db_1.prisma.booking.findMany({
        where: { OR: [{ guestId: userId }, { hostId: userId }] },
        orderBy: { createdAt: "desc" },
        include: { listing: { include: { images: true } }, guest: true, host: true },
    });
}
async function createBooking(input) {
    const listing = await db_1.prisma.listing.findUnique({ where: { id: input.listingId } });
    if (!listing || !listing.isApproved || !listing.isActive) {
        const err = new Error("Listing unavailable");
        err.code = errorCodes_1.ERROR_CODES.BOOKING_002;
        throw err;
    }
    if (listing.availableRooms <= 0) {
        const err = new Error("Listing unavailable");
        err.code = errorCodes_1.ERROR_CODES.BOOKING_003;
        throw err;
    }
    const booking = await db_1.prisma.booking.create({
        data: {
            listingId: listing.id,
            guestId: input.guestId,
            hostId: listing.ownerId,
            status: client_1.BookingStatus.PENDING,
            checkInDate: input.checkInDate,
            checkOutDate: input.checkOutDate,
            monthlyRent: listing.rentAmount,
            depositAmount: listing.depositAmount,
            totalAmount: listing.rentAmount + listing.depositAmount,
            guestMessage: input.guestMessage,
        },
    });
    await notify(listing.ownerId, client_1.NotificationType.BOOKING_REQUEST, "New booking request", `Guest requested booking for ${listing.title}`, { bookingId: booking.id });
    return booking;
}
async function detail(id, userId) {
    const booking = await db_1.prisma.booking.findUnique({
        where: { id },
        include: { listing: true, guest: true, host: true },
    });
    if (!booking || (booking.guestId !== userId && booking.hostId !== userId)) {
        const err = new Error("Booking not found");
        err.code = errorCodes_1.ERROR_CODES.BOOKING_001;
        throw err;
    }
    return booking;
}
async function confirm(id, hostId) {
    const booking = await db_1.prisma.booking.findUnique({ where: { id } });
    if (!booking || booking.hostId !== hostId) {
        const err = new Error("Booking not found");
        err.code = errorCodes_1.ERROR_CODES.BOOKING_001;
        throw err;
    }
    const updated = await db_1.prisma.booking.update({
        where: { id },
        data: { status: client_1.BookingStatus.CONFIRMED },
    });
    await notify(booking.guestId, client_1.NotificationType.BOOKING_CONFIRMED, "Booking confirmed", "Your booking was confirmed", {
        bookingId: booking.id,
    });
    try {
        const { getIO } = await Promise.resolve().then(() => __importStar(require("../../realtime/socket")));
        getIO().to(`user:${booking.guestId}`).emit("booking_update", updated);
    }
    catch {
        /* optional */
    }
    return updated;
}
async function reject(id, hostId, reason) {
    const booking = await db_1.prisma.booking.findUnique({ where: { id } });
    if (!booking || booking.hostId !== hostId) {
        const err = new Error("Booking not found");
        err.code = errorCodes_1.ERROR_CODES.BOOKING_001;
        throw err;
    }
    const updated = await db_1.prisma.booking.update({
        where: { id },
        data: { status: client_1.BookingStatus.REJECTED, rejectionReason: reason },
    });
    await notify(booking.guestId, client_1.NotificationType.BOOKING_CANCELLED, "Booking rejected", reason ?? "Host declined", {
        bookingId: booking.id,
    });
    return updated;
}
async function cancel(id, guestId) {
    const booking = await db_1.prisma.booking.findUnique({ where: { id } });
    if (!booking || booking.guestId !== guestId) {
        const err = new Error("Booking not found");
        err.code = errorCodes_1.ERROR_CODES.BOOKING_001;
        throw err;
    }
    const updated = await db_1.prisma.booking.update({
        where: { id },
        data: { status: client_1.BookingStatus.CANCELLED },
    });
    await notify(booking.hostId, client_1.NotificationType.BOOKING_CANCELLED, "Booking cancelled", "Guest cancelled booking", {
        bookingId: booking.id,
    });
    return updated;
}
async function complete(id, hostId) {
    const booking = await db_1.prisma.booking.findUnique({ where: { id } });
    if (!booking || booking.hostId !== hostId) {
        const err = new Error("Booking not found");
        err.code = errorCodes_1.ERROR_CODES.BOOKING_001;
        throw err;
    }
    return db_1.prisma.booking.update({
        where: { id },
        data: { status: client_1.BookingStatus.COMPLETED },
    });
}
//# sourceMappingURL=booking.service.js.map