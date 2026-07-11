"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getIO = getIO;
exports.initSocket = initSocket;
const socket_io_1 = require("socket.io");
const env_1 = require("../config/env");
const logger_1 = require("../utils/logger");
const chat_handler_1 = require("./chat.handler");
const notification_handler_1 = require("./notification.handler");
let io = null;
function getIO() {
    if (!io) {
        throw new Error("Socket.io not initialized");
    }
    return io;
}
function initSocket(server) {
    io = new socket_io_1.Server(server, {
        cors: {
            origin: env_1.env.CLIENT_URL,
            credentials: true,
        },
    });
    (0, notification_handler_1.registerNotificationHandlers)(io);
    io.use(async (socket, next) => {
        try {
            await (0, chat_handler_1.authenticateSocket)(socket);
            next();
        }
        catch {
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
        (0, chat_handler_1.registerChatHandlers)(socket);
        socket.broadcast.emit("online_status", { userId, isOnline: true });
        socket.on("disconnect", () => {
            socket.broadcast.emit("online_status", { userId, isOnline: false });
        });
        logger_1.logger.debug({ userId }, "socket connected");
    });
    return io;
}
//# sourceMappingURL=socket.js.map