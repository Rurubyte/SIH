import { z } from "zod";

export const createBookingSchema = z.object({
  listingId: z.string().min(8),
  checkInDate: z.coerce.date(),
  checkOutDate: z.coerce.date().optional(),
  guestMessage: z.string().optional(),
});
