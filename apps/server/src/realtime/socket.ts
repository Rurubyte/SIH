import type { Server as HTTPServer } from "node:http";
import { Server as IOServer } from "socket.io";
import { env } from "../config/env";
import { logger } from "../utils/logger";
import { authenticateSocket, registerChatHandlers } from "./chat.handler";
import { registerNotificationHandlers } from "./notification.handler";

let io: IOServer | null = null;

export function getIO(): IOServer {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
}

export function initSocket(server: HTTPServer): IOServer {
  io = new IOServer(server, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true,
    },
  });

  registerNotificationHandlers(io);

  io.use(async (socket, next) => {
    try {
      await authenticateSocket(socket);
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId;
    if (!userId) {
      socket.disconnect(true);
      return;
    }
    void socket.join(`user:${userId}`);
    registerChatHandlers(socket);
    socket.broadcast.emit("online_status", { userId, isOnline: true });
    socket.on("disconnect", () => {
      socket.broadcast.emit("online_status", { userId, isOnline: false });
    });
    logger.debug({ userId }, "socket connected");
  });

  return io;
}
