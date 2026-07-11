"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createBookingSchema = void 0;
const zod_1 = require("zod");
exports.createBookingSchema = zod_1.z.object({
    listingId: zod_1.z.string().min(8),
    checkInDate: zod_1.z.coerce.date(),
    checkOutDate: zod_1.z.coerce.date().optional(),
    guestMessage: zod_1.z.string().optional(),
});
//# sourceMappingURL=booking.schema.js.map