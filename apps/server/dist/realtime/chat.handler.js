"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerChatHandlers = registerChatHandlers;
exports.authenticateSocket = authenticateSocket;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const redis_1 = require("../config/redis");
const message_service_1 = require("../modules/messages/message.service");
const jwt_utils_1 = require("../utils/jwt.utils");
function registerChatHandlers(socket) {
    socket.on("join_conversation", async (payload) => {
        if (!payload?.conversationId || !socket.data.userId)
            return;
        await socket.join(`conversation:${payload.conversationId}`);
    });
    socket.on("leave_conversation", async (payload) => {
        if (!payload?.conversationId)
            return;
        await socket.leave(`conversation:${payload.conversationId}`);
    });
    socket.on("send_message", async (payload) => {
        if (!socket.data.userId || !payload?.conversationId || !payload.content)
            return;
        try {
            const msg = await (0, message_service_1.sendMessage)({
                conversationId: payload.conversationId,
                senderId: socket.data.userId,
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
        }
        catch {
            /* ignore */
        }
    });
    socket.on("typing_start", (payload) => {
        if (!payload?.conversationId || !socket.data.userId)
            return;
        socket.to(`conversation:${payload.conversationId}`).emit("typing_indicator", {
            userId: socket.data.userId,
            conversationId: payload.conversationId,
            isTyping: true,
        });
    });
    socket.on("typing_stop", (payload) => {
        if (!payload?.conversationId || !socket.data.userId)
            return;
        socket.to(`conversation:${payload.conversationId}`).emit("typing_indicator", {
            userId: socket.data.userId,
            conversationId: payload.conversationId,
            isTyping: false,
        });
    });
    socket.on("mark_read", async (payload) => {
        if (!payload?.conversationId || !socket.data.userId)
            return;
        await (0, message_service_1.markRead)(payload.conversationId, socket.data.userId).catch(() => undefined);
        socket.to(`conversation:${payload.conversationId}`).emit("message_seen", {
            conversationId: payload.conversationId,
            userId: socket.data.userId,
        });
    });
    socket.on("user_online", () => {
        if (!socket.data.userId)
            return;
        socket.broadcast.emit("online_status", { userId: socket.data.userId, isOnline: true });
    });
}
async function authenticateSocket(socket) {
    const token = socket.handshake.auth?.token ??
        (typeof socket.handshake.headers.authorization === "string"
            ? socket.handshake.headers.authorization.replace("Bearer ", "")
            : undefined);
    if (!token) {
        throw new Error("Unauthorized");
    }
    try {
        const payload = (0, jwt_utils_1.verifyAccessToken)(token);
        if (await (0, redis_1.isJtiBlacklisted)(payload.jti)) {
            throw new Error("Unauthorized");
        }
        socket.data.userId = payload.sub;
    }
    catch (err) {
        if (err instanceof jsonwebtoken_1.default.TokenExpiredError) {
            throw new Error("Unauthorized");
        }
        throw new Error("Unauthorized");
    }
}
//# sourceMappingURL=chat.handler.js.map