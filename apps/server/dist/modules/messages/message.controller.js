"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.conversations = conversations;
exports.start = start;
exports.conversationMessages = conversationMessages;
exports.postMessage = postMessage;
exports.removeMessage = removeMessage;
exports.read = read;
const errorCodes_1 = require("../../constants/errorCodes");
const response_utils_1 = require("../../utils/response.utils");
const message_service_1 = require("./message.service");
async function conversations(req, res) {
    if (!req.user)
        return;
    const rows = await (0, message_service_1.listConversations)(req.user.id);
    (0, response_utils_1.sendSuccess)(res, rows, "Conversations");
}
async function start(req, res) {
    try {
        if (!req.user)
            return;
        const body = req.validatedBody;
        const conv = await (0, message_service_1.createConversation)(req.user.id, body.participantIds, body.name);
        (0, response_utils_1.sendSuccess)(res, conv, "Conversation ready", 201);
    }
    catch (err) {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, err instanceof Error ? err.message : "Failed", 400);
    }
}
async function conversationMessages(req, res) {
    try {
        if (!req.user)
            return;
        const msgs = await (0, message_service_1.messagesForConversation)(req.params.id, req.user.id);
        (0, response_utils_1.sendSuccess)(res, msgs, "Messages");
    }
    catch {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, "Conversation not found", 404);
    }
}
async function postMessage(req, res) {
    try {
        if (!req.user)
            return;
        const body = req.validatedBody;
        const msg = await (0, message_service_1.sendMessage)({
            conversationId: req.params.id,
            senderId: req.user.id,
            content: body.content,
            mediaUrl: body.mediaUrl,
            mediaType: body.mediaType,
        });
        try {
            const { getIO } = await Promise.resolve().then(() => __importStar(require("../../realtime/socket")));
            getIO().to(`conversation:${req.params.id}`).emit("new_message", {
                message: msg,
                conversationId: req.params.id,
            });
        }
        catch {
            /* optional */
        }
        (0, response_utils_1.sendSuccess)(res, msg, "Sent", 201);
    }
    catch {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, "Unable to send", 400);
    }
}
async function removeMessage(req, res) {
    try {
        if (!req.user)
            return;
        await (0, message_service_1.deleteMessage)(req.params.id, req.params.msgId, req.user.id);
        (0, response_utils_1.sendSuccess)(res, null, "Deleted");
    }
    catch {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, "Not found", 404);
    }
}
async function read(req, res) {
    try {
        if (!req.user)
            return;
        await (0, message_service_1.markRead)(req.params.id, req.user.id);
        (0, response_utils_1.sendSuccess)(res, null, "Marked read");
    }
    catch {
        (0, response_utils_1.sendError)(res, errorCodes_1.ERROR_CODES.USER_001, "Failed", 400);
    }
}
//# sourceMappingURL=message.controller.js.map