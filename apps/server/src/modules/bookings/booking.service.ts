import {
  BookingStatus,
  NotificationType,
  Prisma,
} from "@prisma/client";
import { prisma } from "../../config/db";
import { ERROR_CODES } from "../../constants/errorCodes";

async function notify(
  userId: string,
  type: NotificationType,
  title: string,
  body: string,
  data?: Prisma.InputJsonValue,
) {
  const n = await prisma.notification.create({
    data: { userId, type, title, body, data },
  });
  try {
    const { getIO } = await import("../../realtime/socket");
    getIO().to(`user:${userId}`).emit("new_notification", n);
  } catch {
    /* optional */
  }
  return n;
}

export async function listMine(userId: string) {
  return prisma.booking.findMany({
    where: { OR: [{ guestId: userId }, { hostId: userId }] },
    orderBy: { createdAt: "desc" },
    include: { listing: { include: { images: true } }, guest: true, host: true },
  });
}

export async function createBooking(input: {
  guestId: string;
  listingId: string;
  checkInDate: Date;
  checkOutDate?: Date;
  guestMessage?: string;
}) {
  const listing = await prisma.listing.findUnique({ where: { id: input.listingId } });
  if (!listing || !listing.isApproved || !listing.isActive) {
    const err = new Error("Listing unavailable");
    (err as Error & { code: string }).code = ERROR_CODES.BOOKING_002;
    throw err;
  }
  if (listing.availableRooms <= 0) {
    const err = new Error("Listing unavailable");
    (err as Error & { code: string }).code = ERROR_CODES.BOOKING_003;
    throw err;
  }
  const booking = await prisma.booking.create({
    data: {
      listingId: listing.id,
      guestId: input.guestId,
      hostId: listing.ownerId,
      status: BookingStatus.PENDING,
      checkInDate: input.checkInDate,
      checkOutDate: input.checkOutDate,
      monthlyRent: listing.rentAmount,
      depositAmount: listing.depositAmount,
      totalAmount: listing.rentAmount + listing.depositAmount,
      guestMessage: input.guestMessage,
    },
  });
  await notify(
    listing.ownerId,
    NotificationType.BOOKING_REQUEST,
    "New booking request",
    `Guest requested booking for ${listing.title}`,
    { bookingId: booking.id },
  );
  return booking;
}

export async function detail(id: string, userId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { listing: true, guest: true, host: true },
  });
  if (!booking || (booking.guestId !== userId && booking.hostId !== userId)) {
    const err = new Error("Booking not found");
    (err as Error & { code: string }).code = ERROR_CODES.BOOKING_001;
    throw err;
  }
  return booking;
}

export async function confirm(id: string, hostId: string) {
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking || booking.hostId !== hostId) {
    const err = new Error("Booking not found");
    (err as Error & { code: string }).code = ERROR_CODES.BOOKING_001;
    throw err;
  }
  const updated = await prisma.booking.update({
    where: { id },
    data: { status: BookingStatus.CONFIRMED },
  });
  await notify(booking.guestId, NotificationType.BOOKING_CONFIRMED, "Booking confirmed", "Your booking was confirmed", {
    bookingId: booking.id,
  });
  try {
    const { getIO } = await import("../../realtime/socket");
    getIO().to(`user:${booking.guestId}`).emit("booking_update", updated);
  } catch {
    /* optional */
  }
  return updated;
}

export async function reject(id: string, hostId: string, reason?: string) {
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking || booking.hostId !== hostId) {
    const err = new Error("Booking not found");
    (err as Error & { code: string }).code = ERROR_CODES.BOOKING_001;
    throw err;
  }
  const updated = await prisma.booking.update({
    where: { id },
    data: { status: BookingStatus.REJECTED, rejectionReason: reason },
  });
  await notify(booking.guestId, NotificationType.BOOKING_CANCELLED, "Booking rejected", reason ?? "Host declined", {
    bookingId: booking.id,
  });
  return updated;
}

export async function cancel(id: string, guestId: string) {
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking || booking.guestId !== guestId) {
    const err = new Error("Booking not found");
    (err as Error & { code: string }).code = ERROR_CODES.BOOKING_001;
    throw err;
  }
  const updated = await prisma.booking.update({
    where: { id },
    data: { status: BookingStatus.CANCELLED },
  });
  await notify(booking.hostId, NotificationType.BOOKING_CANCELLED, "Booking cancelled", "Guest cancelled booking", {
    bookingId: booking.id,
  });
  return updated;
}

export async function complete(id: string, hostId: string) {
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking || booking.hostId !== hostId) {
    const err = new Error("Booking not found");
    (err as Error & { code: string }).code = ERROR_CODES.BOOKING_001;
    throw err;
  }
  return prisma.booking.update({
    where: { id },
    data: { status: BookingStatus.COMPLETED },
  });
}
