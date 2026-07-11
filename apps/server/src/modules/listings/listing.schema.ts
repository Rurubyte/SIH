import { ListingType } from "@prisma/client";
import { z } from "zod";

export const listingListQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  type: z.nativeEnum(ListingType).optional(),
  rentMin: z.coerce.number().optional(),
  rentMax: z.coerce.number().optional(),
  approvedOnly: z.enum(["true", "false"]).optional(),
});

export const listingCreateSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  type: z.nativeEnum(ListingType),
  address: z.string().min(3),
  area: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  pincode: z.string().min(3),
  latitude: z.number(),
  longitude: z.number(),
  nearbyColleges: z.array(z.string()).default([]),
  rentAmount: z.number().positive(),
  depositAmount: z.number().nonnegative(),
  maintenanceCharge: z.number().optional(),
  totalRooms: z.number().int().positive(),
  availableRooms: z.number().int().positive(),
  maxOccupancy: z.number().int().positive(),
  isFurnished: z.boolean().optional(),
  hasAC: z.boolean().optional(),
  hasWifi: z.boolean().optional(),
  hasWashing: z.boolean().optional(),
  hasKitchen: z.boolean().optional(),
  hasParking: z.boolean().optional(),
  hasGym: z.boolean().optional(),
  hasLaundry: z.boolean().optional(),
  hasCCTV: z.boolean().optional(),
  hasGeyser: z.boolean().optional(),
  amenities: z.array(z.string()).optional(),
  smokingAllowed: z.boolean().optional(),
  petsAllowed: z.boolean().optional(),
  guestsAllowed: z.boolean().optional(),
  preferredGender: z.string().optional(),
  foodPreference: z.string().optional(),
  availableFrom: z.coerce.date(),
  minimumStay: z.number().optional(),
});

export type ListingCreateDto = z.infer<typeof listingCreateSchema>;

export const listingUpdateSchema = listingCreateSchema.partial();

export const rejectListingSchema = z.object({
  reason: z.string().min(3),
});

export const listingNearbyQuerySchema = z.object({
  lat: z.coerce.number(),
  lng: z.coerce.number(),
  radiusKm: z.coerce.number().optional().default(5),
});
