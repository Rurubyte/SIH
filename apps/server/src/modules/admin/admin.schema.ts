import { UserRole } from "@prisma/client";
import { z } from "zod";

export const adminBanSchema = z.object({
  banned: z.boolean(),
});

export const adminUsersQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  role: z.nativeEnum(UserRole).optional(),
});

export const adminListingsQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  approved: z.enum(["true", "false"]).optional(),
});

export const adminFeatureSchema = z.object({
  featured: z.boolean(),
});
