import type { UserRole } from "@prisma/client";
import { prisma } from "../../config/db";
import { recordAdminLog } from "../../utils/adminLog.utils";
import { buildMeta, parsePagination } from "../../utils/pagination.utils";
import { banUser } from "../users/users.service";

export async function dashboard() {
  const [users, listings, bookings, payments, notifications] = await Promise.all([
    prisma.user.count(),
    prisma.listing.count(),
    prisma.booking.count(),
    prisma.payment.count(),
    prisma.notification.count(),
  ]);
  const pendingListings = await prisma.listing.count({ where: { isApproved: false } });
  return {
    totals: { users, listings, bookings, payments, notifications },
    pendingListings,
  };
}

export async function adminUsers(query: { page?: string; limit?: string; role?: UserRole }) {
  const { page, limit, skip } = parsePagination({
    page: query.page,
    limit: query.limit,
  });
  const where = query.role ? { role: query.role } : {};
  const [total, rows] = await prisma.$transaction([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: { profile: true },
    }),
  ]);
  return { rows, meta: buildMeta(total, page, limit) };
}

export async function adminListings(query: { page?: string; limit?: string; approved?: string }) {
  const { page, limit, skip } = parsePagination({
    page: query.page,
    limit: query.limit,
  });
  const where =
    query.approved === "false"
      ? { isApproved: false }
      : query.approved === "true"
        ? { isApproved: true }
        : {};
  const [total, rows] = await prisma.$transaction([
    prisma.listing.count({ where }),
    prisma.listing.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: { images: true, owner: true },
    }),
  ]);
  return { rows, meta: buildMeta(total, page, limit) };
}

export async function adminBookings() {
  return prisma.booking.findMany({
    orderBy: { createdAt: "desc" },
    include: { listing: true, guest: true, host: true },
    take: 200,
  });
}

export async function adminPayments() {
  return prisma.payment.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: true, booking: true },
    take: 200,
  });
}

export async function flaggedReports() {
  const listings = await prisma.listing.findMany({
    where: { rejectionReason: { not: null } },
    take: 50,
  });
  const maintenance = await prisma.maintenanceRequest.findMany({
    where: { priority: "urgent", status: { not: "resolved" } },
    take: 50,
    include: { listing: true },
  });
  return { listings, maintenance };
}

export async function adminLogs() {
  return prisma.adminLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { admin: { select: { email: true } } },
  });
}

export async function toggleBanAdmin(adminId: string, userId: string, banned: boolean) {
  await banUser(userId, adminId, banned);
}

export async function featureListing(adminId: string, listingId: string, featured: boolean) {
  const listing = await prisma.listing.update({
    where: { id: listingId },
    data: { isFeatured: featured },
  });
  await recordAdminLog({
    adminId,
    action: featured ? "LISTING_FEATURE" : "LISTING_UNFEATURE",
    target: "listing",
    targetId: listingId,
  });
  return listing;
}

export async function forceDeleteListing(adminId: string, listingId: string) {
  await prisma.listing.delete({ where: { id: listingId } });
  await recordAdminLog({
    adminId,
    action: "LISTING_FORCE_DELETE",
    target: "listing",
    targetId: listingId,
  });
}
