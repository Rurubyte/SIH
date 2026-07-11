import type { Request, Response } from "express";
import type { z } from "zod";
import { ERROR_CODES } from "../../constants/errorCodes";
import { sendError, sendSuccess } from "../../utils/response.utils";
import type { sendMessageSchema, startConversationSchema } from "./message.schema";
import {
  createConversation,
  deleteMessage,
  listConversations,
  markRead,
  messagesForConversation,
  sendMessage,
} from "./message.service";

export async function conversations(req: Request, res: Response): Promise<void> {
  if (!req.user) return;
  const rows = await listConversations(req.user.id);
  sendSuccess(res, rows, "Conversations");
}

export async function start(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const body = req.validatedBody as z.infer<typeof startConversationSchema>;
    const conv = await createConversation(req.user.id, body.participantIds, body.name);
    sendSuccess(res, conv, "Conversation ready", 201);
  } catch (err) {
    sendError(res, ERROR_CODES.USER_001, err instanceof Error ? err.message : "Failed", 400);
  }
}

export async function conversationMessages(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const msgs = await messagesForConversation(req.params.id as string, req.user.id);
    sendSuccess(res, msgs, "Messages");
  } catch {
    sendError(res, ERROR_CODES.USER_001, "Conversation not found", 404);
  }
}

export async function postMessage(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    const body = req.validatedBody as z.infer<typeof sendMessageSchema>;
    const msg = await sendMessage({
      conversationId: req.params.id as string,
      senderId: req.user.id,
      content: body.content,
      mediaUrl: body.mediaUrl,
      mediaType: body.mediaType,
    });
    try {
      const { getIO } = await import("../../realtime/socket");
      getIO().to(`conversation:${req.params.id}`).emit("new_message", {
        message: msg,
        conversationId: req.params.id,
      });
    } catch {
      /* optional */
    }
    sendSuccess(res, msg, "Sent", 201);
  } catch {
    sendError(res, ERROR_CODES.USER_001, "Unable to send", 400);
  }
}

export async function removeMessage(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    await deleteMessage(
      req.params.id as string,
      req.params.msgId as string,
      req.user.id,
    );
    sendSuccess(res, null, "Deleted");
  } catch {
    sendError(res, ERROR_CODES.USER_001, "Not found", 404);
  }
}

export async function read(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) return;
    await markRead(req.params.id as string, req.user.id);
    sendSuccess(res, null, "Marked read");
  } catch {
    sendError(res, ERROR_CODES.USER_001, "Failed", 400);
  }
}
