import type { ListingType, Prisma } from "@prisma/client";
import { prisma } from "../../config/db";
import { ERROR_CODES } from "../../constants/errorCodes";
import { recordAdminLog } from "../../utils/adminLog.utils";
import { buildMeta, parsePagination } from "../../utils/pagination.utils";
import { sanitizeRichText } from "../../utils/sanitizeInput";
import { uploadImageBuffer } from "../../utils/upload.utils";
import type { ListingCreateDto } from "./listing.schema";

async function emitNotificationSocket(userId: string, payload: unknown) {
  try {
    const { getIO } = await import("../../realtime/socket");
    getIO().to(`user:${userId}`).emit("new_notification", payload);
  } catch {
    /* socket optional */
  }
}

export async function listListings(query: zInferListingQuery, includeUnapproved = false) {
  const { page, limit, skip } = parsePagination({
    page: query.page,
    limit: query.limit,
  });
  const where: Prisma.ListingWhereInput = {};
  if (query.city) where.city = { contains: query.city, mode: "insensitive" };
  if (query.state) where.state = { contains: query.state, mode: "insensitive" };
  if (query.type) where.type = query.type;
  if (query.rentMin !== undefined || query.rentMax !== undefined) {
    where.rentAmount = {};
    if (query.rentMin !== undefined) where.rentAmount.gte = query.rentMin;
    if (query.rentMax !== undefined) where.rentAmount.lte = query.rentMax;
  }
  if (!includeUnapproved) {
    where.isApproved = true;
    where.isActive = true;
  }
  const [total, rows] = await prisma.$transaction([
    prisma.listing.count({ where }),
    prisma.listing.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: { images: true, owner: { select: { id: true, email: true } } },
    }),
  ]);
  return { rows, meta: buildMeta(total, page, limit) };
}

type zInferListingQuery = {
  page?: string;
  limit?: string;
  city?: string;
  state?: string;
  type?: ListingType;
  rentMin?: number;
  rentMax?: number;
  approvedOnly?: "true" | "false";
};

export async function createListing(ownerId: string, data: ListingCreateDto) {
  const listing = await prisma.listing.create({
    data: {
      ownerId,
      title: sanitizeRichText(data.title),
      description: sanitizeRichText(data.description),
      type: data.type,
      address: sanitizeRichText(data.address),
      area: sanitizeRichText(data.area),
      city: sanitizeRichText(data.city),
      state: sanitizeRichText(data.state),
      pincode: sanitizeRichText(data.pincode),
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

export async function getListingDetail(id: string, viewerId?: string) {
  const listing = await prisma.listing.findUnique({
    where: { id },
    include: {
      images: true,
      owner: { include: { profile: true } },
      reviews: { take: 10, orderBy: { createdAt: "desc" } },
    },
  });
  if (!listing) {
    const err = new Error("Listing not found");
    (err as Error & { code: string }).code = ERROR_CODES.LISTING_001;
    throw err;
  }
  const shouldIncrement = viewerId && viewerId !== listing.ownerId;
  if (shouldIncrement) {
    await prisma.listing.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });
  }
  return listing;
}

export async function updateListingRecord(
  id: string,
  ownerId: string,
  patch: Partial<ListingCreateDto>,
) {
  const existing = await prisma.listing.findUnique({ where: { id } });
  if (!existing) {
    const err = new Error("Listing not found");
    (err as Error & { code: string }).code = ERROR_CODES.LISTING_001;
    throw err;
  }
  if (existing.ownerId !== ownerId) {
    const err = new Error("Not listing owner");
    (err as Error & { code: string }).code = ERROR_CODES.LISTING_002;
    throw err;
  }
  const data: Prisma.ListingUpdateInput = {};
  if (patch.title !== undefined) data.title = sanitizeRichText(patch.title);
  if (patch.description !== undefined)
    data.description = sanitizeRichText(patch.description);
  if (patch.address !== undefined) data.address = sanitizeRichText(patch.address);
  if (patch.area !== undefined) data.area = sanitizeRichText(patch.area);
  if (patch.city !== undefined) data.city = sanitizeRichText(patch.city);
  if (patch.state !== undefined) data.state = sanitizeRichText(patch.state);
  if (patch.pincode !== undefined) data.pincode = sanitizeRichText(patch.pincode);
  if (patch.latitude !== undefined) data.latitude = patch.latitude;
  if (patch.longitude !== undefined) data.longitude = patch.longitude;
  if (patch.nearbyColleges !== undefined) data.nearbyColleges = patch.nearbyColleges;
  if (patch.type !== undefined) data.type = patch.type;
  if (patch.rentAmount !== undefined) data.rentAmount = patch.rentAmount;
  if (patch.depositAmount !== undefined) data.depositAmount = patch.depositAmount;
  if (patch.maintenanceCharge !== undefined)
    data.maintenanceCharge = patch.maintenanceCharge;
  if (patch.totalRooms !== undefined) data.totalRooms = patch.totalRooms;
  if (patch.availableRooms !== undefined) data.availableRooms = patch.availableRooms;
  if (patch.maxOccupancy !== undefined) data.maxOccupancy = patch.maxOccupancy;
  if (patch.isFurnished !== undefined) data.isFurnished = patch.isFurnished;
  if (patch.hasAC !== undefined) data.hasAC = patch.hasAC;
  if (patch.hasWifi !== undefined) data.hasWifi = patch.hasWifi;
  if (patch.hasWashing !== undefined) data.hasWashing = patch.hasWashing;
  if (patch.hasKitchen !== undefined) data.hasKitchen = patch.hasKitchen;
  if (patch.hasParking !== undefined) data.hasParking = patch.hasParking;
  if (patch.hasGym !== undefined) data.hasGym = patch.hasGym;
  if (patch.hasLaundry !== undefined) data.hasLaundry = patch.hasLaundry;
  if (patch.hasCCTV !== undefined) data.hasCCTV = patch.hasCCTV;
  if (patch.hasGeyser !== undefined) data.hasGeyser = patch.hasGeyser;
  if (patch.amenities !== undefined) data.amenities = patch.amenities;
  if (patch.smokingAllowed !== undefined) data.smokingAllowed = patch.smokingAllowed;
  if (patch.petsAllowed !== undefined) data.petsAllowed = patch.petsAllowed;
  if (patch.guestsAllowed !== undefined) data.guestsAllowed = patch.guestsAllowed;
  if (patch.preferredGender !== undefined) data.preferredGender = patch.preferredGender;
  if (patch.foodPreference !== undefined) data.foodPreference = patch.foodPreference;
  if (patch.availableFrom !== undefined) data.availableFrom = patch.availableFrom;
  if (patch.minimumStay !== undefined) data.minimumStay = patch.minimumStay;
  return prisma.listing.update({
    where: { id },
    data,
    include: { images: true },
  });
}

export async function deleteListingRecord(id: string, ownerId: string, role: string) {
  const existing = await prisma.listing.findUnique({ where: { id } });
  if (!existing) {
    const err = new Error("Listing not found");
    (err as Error & { code: string }).code = ERROR_CODES.LISTING_001;
    throw err;
  }
  if (existing.ownerId !== ownerId && role !== "ADMIN") {
    const err = new Error("Not listing owner");
    (err as Error & { code: string }).code = ERROR_CODES.LISTING_002;
    throw err;
  }
  await prisma.listing.delete({ where: { id } });
}

export async function addListingImage(listingId: string, ownerId: string, buffer: Buffer) {
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing || listing.ownerId !== ownerId) {
    const err = new Error("Not listing owner");
    (err as Error & { code: string }).code = ERROR_CODES.LISTING_002;
    throw err;
  }
  const upload = await uploadImageBuffer(buffer, `listings/${listingId}`, {
    width: 1200,
    height: 800,
    crop: "limit",
    quality: 80,
  });
  const count = await prisma.listingImage.count({ where: { listingId } });
  return prisma.listingImage.create({
    data: {
      listingId,
      url: upload.url,
      publicId: upload.publicId,
      order: count,
      isPrimary: count === 0,
    },
  });
}

export async function removeListingImage(
  listingId: string,
  imageId: string,
  ownerId: string,
) {
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing || listing.ownerId !== ownerId) {
    const err = new Error("Not listing owner");
    (err as Error & { code: string }).code = ERROR_CODES.LISTING_002;
    throw err;
  }
  await prisma.listingImage.delete({ where: { id: imageId } });
}

export async function approveListing(id: string, adminId: string) {
  const listing = await prisma.listing.update({
    where: { id },
    data: { isApproved: true, rejectionReason: null },
  });
  await prisma.notification.create({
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
  await recordAdminLog({
    adminId,
    action: "LISTING_APPROVE",
    target: "listing",
    targetId: id,
  });
  return listing;
}

export async function rejectListing(id: string, adminId: string, reason: string) {
  const listing = await prisma.listing.update({
    where: { id },
    data: { isApproved: false, isActive: false, rejectionReason: reason },
  });
  await prisma.notification.create({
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
  await recordAdminLog({
    adminId,
    action: "LISTING_REJECT",
    target: "listing",
    targetId: id,
    details: { reason },
  });
  return listing;
}

export async function toggleSaved(userId: string, listingId: string) {
  const existing = await prisma.savedListing.findUnique({
    where: { userId_listingId: { userId, listingId } },
  });
  if (existing) {
    await prisma.savedListing.delete({ where: { id: existing.id } });
    await prisma.listing.update({
      where: { id: listingId },
      data: { saveCount: { decrement: 1 } },
    });
    return { saved: false };
  }
  await prisma.savedListing.create({ data: { userId, listingId } });
  await prisma.listing.update({
    where: { id: listingId },
    data: { saveCount: { increment: 1 } },
  });
  return { saved: true };
}

export async function savedForUser(userId: string) {
  return prisma.savedListing.findMany({
    where: { userId },
    include: { listing: { include: { images: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function nearby(lat: number, lng: number, radiusKm: number) {
  const deltaLat = radiusKm / 111;
  const deltaLng = radiusKm / (111 * Math.cos((lat * Math.PI) / 180) || 1);
  return prisma.listing.findMany({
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

export async function aiRecommended(userId: string) {
  const profile = await prisma.profile.findUnique({ where: { userId } });
  if (!profile) return prisma.listing.findMany({ where: { isApproved: true }, take: 10 });
  const prefAreas = profile.preferredAreas;
  const budgetMax = profile.budgetMax ?? undefined;
  const budgetMin = profile.budgetMin ?? undefined;
  return prisma.listing.findMany({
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
