import type { Request, Response } from "express";
import type { z } from "zod";
import { ERROR_CODES } from "../../constants/errorCodes";
import { uploadLimiter } from "../../middleware/rateLimiter.middleware";
import { handleMulterError, uploadImage } from "../../middleware/upload.middleware";
import { sendError, sendSuccess } from "../../utils/response.utils";
import {
  addListingImage,
  aiRecommended,
  approveListing,
  createListing,
  deleteListingRecord,
  getListingDetail,
  listListings,
  nearby,
  rejectListing,
  removeListingImage,
  savedForUser,
  toggleSaved,
  updateListingRecord,
} from "./listing.service";
import type {
  listingCreateSchema,
  listingListQuerySchema,
  listingNearbyQuerySchema,
  listingUpdateSchema,
  rejectListingSchema,
} from "./listing.schema";

export async function list(req: Request, res: Response): Promise<void> {
  const query = req.validatedQuery as z.infer<typeof listingListQuerySchema>;
  const adminSeesDraft =
    req.user?.role === "ADMIN" && query.approvedOnly === "false";
  const result = await listListings(query, adminSeesDraft);
  sendSuccess(res, result.rows, "Listings fetched", 200, result.meta);
}

export async function create(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const body = req.validatedBody as z.infer<typeof listingCreateSchema>;
    const listing = await createListing(req.user.id, body);
    sendSuccess(res, listing, "Listing created", 201);
  } catch (err) {
    sendError(res, ERROR_CODES.LISTING_002, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function detail(req: Request, res: Response): Promise<void> {
  try {
    const listing = await getListingDetail(req.params.id as string, req.user?.id);
    sendSuccess(res, listing, "Listing detail");
  } catch (err) {
    sendError(res, ERROR_CODES.LISTING_001, err instanceof Error ? err.message : "Not found", 404);
  }
}

export async function update(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const body = req.validatedBody as z.infer<typeof listingUpdateSchema>;
    const listing = await updateListingRecord(req.params.id as string, req.user.id, body);
    sendSuccess(res, listing, "Listing updated");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.LISTING_002;
    sendError(res, code, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function remove(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    await deleteListingRecord(req.params.id as string, req.user.id, req.user.role);
    sendSuccess(res, null, "Listing deleted");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.LISTING_002;
    sendError(res, code, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function uploadImageHandler(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const file = req.file;
    if (!file) {
      sendError(res, ERROR_CODES.UPLOAD_002, "Image required", 400);
      return;
    }
    const img = await addListingImage(req.params.id as string, req.user.id, file.buffer);
    sendSuccess(res, img, "Image uploaded", 201);
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.UPLOAD_002;
    sendError(res, code, err instanceof Error ? err.message : "Upload failed", 400);
  }
}

export async function deleteImage(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    await removeListingImage(req.params.id as string, req.params.imageId as string, req.user.id);
    sendSuccess(res, null, "Image removed");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.LISTING_002;
    sendError(res, code, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function approve(req: Request, res: Response): Promise<void> {
  if (!req.user) return;
  const listing = await approveListing(req.params.id as string, req.user.id);
  sendSuccess(res, listing, "Listing approved");
}

export async function reject(req: Request, res: Response): Promise<void> {
  if (!req.user) return;
  const body = req.validatedBody as z.infer<typeof rejectListingSchema>;
  const listing = await rejectListing(req.params.id as string, req.user.id, body.reason);
  sendSuccess(res, listing, "Listing rejected");
}

export async function save(req: Request, res: Response): Promise<void> {
  if (!req.user) return;
  const result = await toggleSaved(req.user.id, req.params.id as string);
  sendSuccess(res, result, "Saved toggled");
}

export async function saved(req: Request, res: Response): Promise<void> {
  if (!req.user) return;
  const rows = await savedForUser(req.user.id);
  sendSuccess(res, rows, "Saved listings");
}

export async function nearbyList(req: Request, res: Response): Promise<void> {
  const q = req.validatedQuery as z.infer<typeof listingNearbyQuerySchema>;
  const rows = await nearby(q.lat, q.lng, q.radiusKm ?? 5);
  sendSuccess(res, rows, "Nearby listings");
}

export async function aiRec(req: Request, res: Response): Promise<void> {
  if (!req.user) return;
  const rows = await aiRecommended(req.user.id);
  sendSuccess(res, rows, "AI recommendations");
}

export const listingImageUpload = [uploadLimiter, uploadImage.single("file")] as const;
