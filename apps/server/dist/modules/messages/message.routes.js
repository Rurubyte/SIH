"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.messagesRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../middleware/auth.middleware");
const validate_middleware_1 = require("../../middleware/validate.middleware");
const message_controller_1 = require("./message.controller");
const message_schema_1 = require("./message.schema");
exports.messagesRouter = (0, express_1.Router)();
exports.messagesRouter.get("/conversations", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, message_controller_1.conversations);
exports.messagesRouter.post("/conversations", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, (0, validate_middleware_1.validateBody)(message_schema_1.startConversationSchema), message_controller_1.start);
exports.messagesRouter.get("/conversations/:id", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, message_controller_1.conversationMessages);
exports.messagesRouter.post("/conversations/:id", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, (0, validate_middleware_1.validateBody)(message_schema_1.sendMessageSchema), message_controller_1.postMessage);
exports.messagesRouter.delete("/conversations/:id/messages/:msgId", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, message_controller_1.removeMessage);
exports.messagesRouter.put("/conversations/:id/read", auth_middleware_1.authenticateToken, auth_middleware_1.loadUser, auth_middleware_1.checkBan, message_controller_1.read);
//# sourceMappingURL=message.routes.js.map