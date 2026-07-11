import { z } from "zod";

export const roommateRequestSchema = z.object({
  message: z.string().optional(),
});

export const roommateRespondSchema = z.object({
  status: z.enum(["accepted", "rejected"]),
});
