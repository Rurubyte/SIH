"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMessageSchema = exports.startConversationSchema = void 0;
const zod_1 = require("zod");
exports.startConversationSchema = zod_1.z.object({
    participantIds: zod_1.z.array(zod_1.z.string()).min(1),
    name: zod_1.z.string().optional(),
});
exports.sendMessageSchema = zod_1.z.object({
    content: zod_1.z.string().min(1),
    mediaUrl: zod_1.z.string().url().optional(),
    mediaType: zod_1.z.string().optional(),
});
//# sourceMappingURL=message.schema.js.map