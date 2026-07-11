import type { Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { isJtiBlacklisted } from "../config/redis";
import { markRead, sendMessage } from "../modules/messages/message.service";
import { verifyAccessToken } from "../utils/jwt.utils";

export function registerChatHandlers(socket: Socket): void {
  socket.on("join_conversation", async (payload: { conversationId?: string }) => {
    if (!payload?.conversationId || !socket.data.userId) return;
    await socket.join(`conversation:${payload.conversationId}`);
  });

  socket.on("leave_conversation", async (payload: { conversationId?: string }) => {
    if (!payload?.conversationId) return;
    await socket.leave(`conversation:${payload.conversationId}`);
  });

  socket.on(
    "send_message",
    async (payload: { conversationId?: string; content?: string; mediaUrl?: string }) => {
      if (!socket.data.userId || !payload?.conversationId || !payload.content) return;
      try {
        const msg = await sendMessage({
          conversationId: payload.conversationId,
          senderId: socket.data.userId as string,
          content: payload.content,
          mediaUrl: payload.mediaUrl,
          mediaType: payload.mediaUrl ? "image" : undefined,
        });
        socket.to(`conversation:${payload.conversationId}`).emit("new_message", {
          message: msg,
          conversationId: payload.conversationId,
        });
        socket.emit("new_message", {
          message: msg,
          conversationId: payload.conversationId,
        });
      } catch {
        /* ignore */
      }
    },
  );

  socket.on("typing_start", (payload: { conversationId?: string }) => {
    if (!payload?.conversationId || !socket.data.userId) return;
    socket.to(`conversation:${payload.conversationId}`).emit("typing_indicator", {
      userId: socket.data.userId,
      conversationId: payload.conversationId,
      isTyping: true,
    });
  });

  socket.on("typing_stop", (payload: { conversationId?: string }) => {
    if (!payload?.conversationId || !socket.data.userId) return;
    socket.to(`conversation:${payload.conversationId}`).emit("typing_indicator", {
      userId: socket.data.userId,
      conversationId: payload.conversationId,
      isTyping: false,
    });
  });

  socket.on("mark_read", async (payload: { conversationId?: string }) => {
    if (!payload?.conversationId || !socket.data.userId) return;
    await markRead(payload.conversationId, socket.data.userId).catch(() => undefined);
    socket.to(`conversation:${payload.conversationId}`).emit("message_seen", {
      conversationId: payload.conversationId,
      userId: socket.data.userId,
    });
  });

  socket.on("user_online", () => {
    if (!socket.data.userId) return;
    socket.broadcast.emit("online_status", { userId: socket.data.userId, isOnline: true });
  });
}

export async function authenticateSocket(socket: Socket): Promise<void> {
  const token =
    (socket.handshake.auth as { token?: string } | undefined)?.token ??
    (typeof socket.handshake.headers.authorization === "string"
      ? socket.handshake.headers.authorization.replace("Bearer ", "")
      : undefined);
  if (!token) {
    throw new Error("Unauthorized");
  }
  try {
    const payload = verifyAccessToken(token);
    if (await isJtiBlacklisted(payload.jti)) {
      throw new Error("Unauthorized");
    }
    socket.data.userId = payload.sub;
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw new Error("Unauthorized");
    }
    throw new Error("Unauthorized");
  }
}
