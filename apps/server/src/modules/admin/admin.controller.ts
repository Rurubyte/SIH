import type { Request, Response } from "express";
import type { z } from "zod";
import { ERROR_CODES } from "../../constants/errorCodes";
import { sendError, sendSuccess } from "../../utils/response.utils";
import type {
  adminBanSchema,
  adminFeatureSchema,
  adminListingsQuerySchema,
  adminUsersQuerySchema,
} from "./admin.schema";
import {
  adminBookings,
  adminListings,
  adminLogs,
  adminPayments,
  adminUsers,
  dashboard,
  flaggedReports,
  forceDeleteListing,
  featureListing,
  toggleBanAdmin,
} from "./admin.service";

export async function dash(req: Request, res: Response): Promise<void> {
  const data = await dashboard();
  sendSuccess(res, data, "Dashboard");
}

export async function users(req: Request, res: Response): Promise<void> {
  const query = req.validatedQuery as z.infer<typeof adminUsersQuerySchema>;
  const result = await adminUsers(query);
  sendSuccess(res, result.rows, "Users", 200, result.meta);
}

export async function listings(req: Request, res: Response): Promise<void> {
  const query = req.validatedQuery as z.infer<typeof adminListingsQuerySchema>;
  const result = await adminListings(query);
  sendSuccess(res, result.rows, "Listings", 200, result.meta);
}

export async function bookings(req: Request, res: Response): Promise<void> {
  const rows = await adminBookings();
  sendSuccess(res, rows, "Bookings");
}

export async function payments(req: Request, res: Response): Promise<void> {
  const rows = await adminPayments();
  sendSuccess(res, rows, "Payments");
}

export async function reports(req: Request, res: Response): Promise<void> {
  const data = await flaggedReports();
  sendSuccess(res, data, "Reports");
}

export async function logs(req: Request, res: Response): Promise<void> {
  const rows = await adminLogs();
  sendSuccess(res, rows, "Logs");
}

export async function banUserAdmin(req: Request, res: Response): Promise<void> {
  if (!req.user) return;
  const body = req.validatedBody as z.infer<typeof adminBanSchema>;
  await toggleBanAdmin(req.user.id, req.params.id as string, body.banned);
  sendSuccess(res, null, "User updated");
}

export async function feature(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const body = req.validatedBody as z.infer<typeof adminFeatureSchema>;
    const listing = await featureListing(req.user.id, req.params.id as string, body.featured);
    sendSuccess(res, listing, "Listing featured");
  } catch {
    sendError(res, ERROR_CODES.LISTING_001, "Listing not found", 404);
  }
}

export async function deleteListing(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    await forceDeleteListing(req.user.id, req.params.id as string);
    sendSuccess(res, null, "Listing deleted");
  } catch {
    sendError(res, ERROR_CODES.LISTING_001, "Listing not found", 404);
  }
}
