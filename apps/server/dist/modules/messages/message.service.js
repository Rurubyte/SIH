"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findDirectBetween = findDirectBetween;
exports.createConversation = createConversation;
exports.listConversations = listConversations;
exports.messagesForConversation = messagesForConversation;
exports.sendMessage = sendMessage;
exports.deleteMessage = deleteMessage;
exports.markRead = markRead;
const client_1 = require("@prisma/client");
const db_1 = require("../../config/db");
async function findDirectBetween(userA, userB) {
    const conversations = await db_1.prisma.conversation.findMany({
        where: {
            isGroup: false,
            AND: [
                { participants: { some: { userId: userA } } },
                { participants: { some: { userId: userB } } },
            ],
        },
        include: { participants: true },
    });
    return conversations.find((c) => c.participants.length === 2) ?? null;
}
async function createConversation(starterId, participantIds, name) {
    const merged = Array.from(new Set([starterId, ...participantIds]));
    if (!name && merged.length === 2) {
        const existing = await findDirectBetween(merged[0], merged[1]);
        if (existing)
            return existing;
    }
    const conv = await db_1.prisma.conversation.create({
        data: {
            isGroup: merged.length > 2,
            name,
            participants: {
                create: merged.map((userId) => ({ userId })),
            },
        },
        include: { participants: true },
    });
    return conv;
}
async function listConversations(userId) {
    return db_1.prisma.conversation.findMany({
        where: { participants: { some: { userId } } },
        orderBy: { lastMessageAt: "desc" },
        include: {
            participants: { include: { user: { include: { profile: true } } } },
            messages: { take: 1, orderBy: { createdAt: "desc" } },
        },
    });
}
async function messagesForConversation(conversationId, userId) {
    const participant = await db_1.prisma.conversationParticipant.findUnique({
        where: {
            conversationId_userId: { conversationId, userId },
        },
    });
    if (!participant) {
        throw new Error("Conversation not found");
    }
    return db_1.prisma.message.findMany({
        where: { conversationId, isDeleted: false },
        orderBy: { createdAt: "asc" },
        take: 200,
    });
}
async function sendMessage(input) {
    const participant = await db_1.prisma.conversationParticipant.findUnique({
        where: {
            conversationId_userId: {
                conversationId: input.conversationId,
                userId: input.senderId,
            },
        },
    });
    if (!participant) {
        throw new Error("Conversation not found");
    }
    const msg = await db_1.prisma.message.create({
        data: {
            conversationId: input.conversationId,
            senderId: input.senderId,
            content: input.content,
            mediaUrl: input.mediaUrl,
            mediaType: input.mediaType,
            status: client_1.MessageStatus.SENT,
        },
    });
    await db_1.prisma.conversation.update({
        where: { id: input.conversationId },
        data: { lastMessageAt: new Date() },
    });
    return msg;
}
async function deleteMessage(conversationId, msgId, userId) {
    const msg = await db_1.prisma.message.findFirst({
        where: { id: msgId, conversationId, senderId: userId },
    });
    if (!msg)
        throw new Error("Message not found");
    await db_1.prisma.message.update({
        where: { id: msgId },
        data: { isDeleted: true },
    });
}
async function markRead(conversationId, userId) {
    await db_1.prisma.conversationParticipant.update({
        where: {
            conversationId_userId: { conversationId, userId },
        },
        data: { lastReadAt: new Date() },
    });
}
//# sourceMappingURL=message.service.js.map