import { MessageStatus } from "@prisma/client";
import { prisma } from "../../config/db";

export async function findDirectBetween(userA: string, userB: string) {
  const conversations = await prisma.conversation.findMany({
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

export async function createConversation(starterId: string, participantIds: string[], name?: string) {
  const merged = Array.from(new Set([starterId, ...participantIds]));
  if (!name && merged.length === 2) {
    const existing = await findDirectBetween(merged[0], merged[1]);
    if (existing) return existing;
  }
  const conv = await prisma.conversation.create({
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

export async function listConversations(userId: string) {
  return prisma.conversation.findMany({
    where: { participants: { some: { userId } } },
    orderBy: { lastMessageAt: "desc" },
    include: {
      participants: { include: { user: { include: { profile: true } } } },
      messages: { take: 1, orderBy: { createdAt: "desc" } },
    },
  });
}

export async function messagesForConversation(conversationId: string, userId: string) {
  const participant = await prisma.conversationParticipant.findUnique({
    where: {
      conversationId_userId: { conversationId, userId },
    },
  });
  if (!participant) {
    throw new Error("Conversation not found");
  }
  return prisma.message.findMany({
    where: { conversationId, isDeleted: false },
    orderBy: { createdAt: "asc" },
    take: 200,
  });
}

export async function sendMessage(input: {
  conversationId: string;
  senderId: string;
  content?: string;
  mediaUrl?: string;
  mediaType?: string;
}) {
  const participant = await prisma.conversationParticipant.findUnique({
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
  const msg = await prisma.message.create({
    data: {
      conversationId: input.conversationId,
      senderId: input.senderId,
      content: input.content,
      mediaUrl: input.mediaUrl,
      mediaType: input.mediaType,
      status: MessageStatus.SENT,
    },
  });
  await prisma.conversation.update({
    where: { id: input.conversationId },
    data: { lastMessageAt: new Date() },
  });
  return msg;
}

export async function deleteMessage(conversationId: string, msgId: string, userId: string) {
  const msg = await prisma.message.findFirst({
    where: { id: msgId, conversationId, senderId: userId },
  });
  if (!msg) throw new Error("Message not found");
  await prisma.message.update({
    where: { id: msgId },
    data: { isDeleted: true },
  });
}

export async function markRead(conversationId: string, userId: string) {
  await prisma.conversationParticipant.update({
    where: {
      conversationId_userId: { conversationId, userId },
    },
    data: { lastReadAt: new Date() },
  });
}
