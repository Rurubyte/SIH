import { UserRole } from "@prisma/client";
import { z } from "zod";

export const updateUserSchema = z.object({
  phone: z.string().optional(),
  role: z.nativeEnum(UserRole).optional(),
  isActive: z.boolean().optional(),
});
