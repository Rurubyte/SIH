import { z } from "zod";

export const maintenanceCreateSchema = z.object({
  listingId: z.string(),
  title: z.string().min(3),
  description: z.string().min(5),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  imageUrls: z.array(z.string().url()).optional(),
});

export const maintenanceUpdateSchema = z.object({
  status: z.enum(["open", "in_progress", "resolved", "closed"]).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  resolvedAt: z.coerce.date().optional(),
});
