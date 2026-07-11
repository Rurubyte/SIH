"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.list = list;
exports.create = create;
exports.getOne = getOne;
exports.confirmBooking = confirmBooking;
exports.rejectBooking = rejectBooking;
exports.cancelBooking = cancelBooking;
exports.completeBooking = completeBooking;
const errorCodes_1 = require("../../constants/errorCodes");
const response_utils_1 = require("../../utils/response.utils");
const booking_service_1 = require("./booking.service");
async function list(req, res) {
    if (!req.user)
        return;
    const rows = await (0, booking_service_1.listMine)(req.user.id);
    (0, response_utils_1.sendSuccess)(res, rows, "Bookings");
}
async function create(req, res) {
    try {
        if (!req.user)
            return;
        const body = req.validatedBody;
        const booking = await (0, booking_service_1.createBooking)({
            guestId: req.user.id,
            listingId: body.listingId,
            checkInDate: body.checkInDate,
            checkOutDate: body.checkOutDate,
            guestMessage: body.guestMessage,
        });
        (0, response_utils_1.sendSuccess)(res, booking, "Booking created", 201);
    }
    catch (err) {
        const code = err.code ?? errorCodes_1.ERROR_CODES.BOOKING_002;
        (0, response_utils_1.sendError)(res, code, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function getOne(req, res) {
    try {
        if (!req.user)
            return;
        const booking = await (0, booking_service_1.detail)(req.params.id, req.user.id);
        (0, response_utils_1.sendSuccess)(res, booking, "Booking detail");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.BOOKING_001, err instanceof Error ? err.message : "Not found", 404);
    }
}
async function confirmBooking(req, res) {
    try {
        if (!req.user)
            return;
        const booking = await (0, booking_service_1.confirm)(req.params.id, req.user.id);
        (0, response_utils_1.sendSuccess)(res, booking, "Booking confirmed");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.BOOKING_001, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function rejectBooking(req, res) {
    try {
        if (!req.user)
            return;
        const booking = await (0, booking_service_1.reject)(req.params.id, req.user.id);
        (0, response_utils_1.sendSuccess)(res, booking, "Booking rejected");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.BOOKING_001, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function cancelBooking(req, res) {
    try {
        if (!req.user)
            return;
        const booking = await (0, booking_service_1.cancel)(req.params.id, req.user.id);
        (0, response_utils_1.sendSuccess)(res, booking, "Booking cancelled");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.BOOKING_001, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function completeBooking(req, res) {
    try {
        if (!req.user)
            return;
        const booking = await (0, booking_service_1.complete)(req.params.id, req.user.id);
        (0, response_utils_1.sendSuccess)(res, booking, "Booking completed");
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.BOOKING_001, err instanceof Error ? err.message : "Failed", 400);
    }
}
//# sourceMappingURL=booking.controller.js.map