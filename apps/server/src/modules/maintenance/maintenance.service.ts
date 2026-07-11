import { prisma } from "../../config/db";
import { ERROR_CODES } from "../../constants/errorCodes";

async function assertListingAccess(listingId: string, userId: string, roles: string[]) {
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) {
    const err = new Error("Listing not found");
    (err as Error & { code: string }).code = ERROR_CODES.LISTING_001;
    throw err;
  }
  const activeBooking = await prisma.booking.findFirst({
    where: {
      listingId,
      guestId: userId,
      status: { in: ["CONFIRMED", "PENDING"] },
    },
  });
  const allowed =
    listing.ownerId === userId ||
    Boolean(activeBooking) ||
    roles.includes("ADMIN") ||
    roles.includes("CO_LIVING_MANAGER");
  if (!allowed) {
    const err = new Error("Not authorized for this listing");
    (err as Error & { code: string }).code = ERROR_CODES.LISTING_002;
    throw err;
  }
}

export async function listForUser(userId: string, roles: string[]) {
  if (roles.includes("ADMIN") || roles.includes("CO_LIVING_MANAGER")) {
    return prisma.maintenanceRequest.findMany({
      orderBy: { createdAt: "desc" },
      include: { listing: true, user: true },
      take: 200,
    });
  }
  return prisma.maintenanceRequest.findMany({
    where: {
      OR: [{ userId }, { listing: { ownerId: userId } }],
    },
    orderBy: { createdAt: "desc" },
    include: { listing: true },
  });
}

export async function createRequest(input: {
  userId: string;
  roles: string[];
  listingId: string;
  title: string;
  description: string;
  priority: string;
  imageUrls?: string[];
}) {
  await assertListingAccess(input.listingId, input.userId, input.roles);
  return prisma.maintenanceRequest.create({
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

export async function detail(id: string, userId: string, roles: string[]) {
  const req = await prisma.maintenanceRequest.findUnique({
    where: { id },
    include: { listing: true },
  });
  if (!req) {
    const err = new Error("Not found");
    (err as Error & { code: string }).code = ERROR_CODES.LISTING_001;
    throw err;
  }
  const allowed =
    req.userId === userId ||
    req.listing.ownerId === userId ||
    roles.includes("ADMIN") ||
    roles.includes("CO_LIVING_MANAGER");
  if (!allowed) {
    const err = new Error("Forbidden");
    (err as Error & { code: string }).code = ERROR_CODES.AUTH_006;
    throw err;
  }
  return req;
}

export async function updateRequest(
  id: string,
  userId: string,
  roles: string[],
  data: { status?: string; priority?: string; resolvedAt?: Date },
) {
  const existing = await detail(id, userId, roles);
  const manager =
    roles.includes("ADMIN") ||
    roles.includes("CO_LIVING_MANAGER") ||
    existing.listing.ownerId === userId;
  if (!manager) {
    const err = new Error("Forbidden");
    (err as Error & { code: string }).code = ERROR_CODES.AUTH_006;
    throw err;
  }
  return prisma.maintenanceRequest.update({
    where: { id },
    data,
  });
}

export async function remove(id: string, userId: string, roles: string[]) {
  const existing = await detail(id, userId, roles);
  if (!roles.includes("ADMIN") && existing.userId !== userId) {
    const err = new Error("Forbidden");
    (err as Error & { code: string }).code = ERROR_CODES.AUTH_006;
    throw err;
  }
  await prisma.maintenanceRequest.delete({ where: { id } });
}
