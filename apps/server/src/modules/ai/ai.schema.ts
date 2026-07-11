import { z } from "zod";

export const aiTargetSchema = z.object({
  targetUserId: z.string().optional(),
});

export const aiCompatibilitySchema = z.object({
  userAId: z.string(),
  userBId: z.string(),
});

export const aiSmartSearchSchema = z.object({
  query: z.string().min(3),
});

export const aiChatSchema = z.object({
  message: z.string().min(1),
});

export const aiListingGenSchema = z.object({
  title: z.string(),
  highlights: z.array(z.string()).default([]),
});
