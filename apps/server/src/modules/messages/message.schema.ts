import { z } from "zod";

export const startConversationSchema = z.object({
  participantIds: z.array(z.string()).min(1),
  name: z.string().optional(),
});

export const sendMessageSchema = z.object({
  content: z.string().min(1),
  mediaUrl: z.string().url().optional(),
  mediaType: z.string().optional(),
});
