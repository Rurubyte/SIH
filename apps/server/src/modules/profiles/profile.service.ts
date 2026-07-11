import { prisma } from "../../config/db";
import { ERROR_CODES } from "../../constants/errorCodes";
import { redisDel } from "../../config/redis";
import { uploadBinaryBuffer, uploadImageBuffer } from "../../utils/upload.utils";

export async function getMyProfile(userId: string) {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    include: { user: { select: { email: true, phone: true, role: true } } },
  });
  if (!profile) {
    const err = new Error("Profile not found");
    (err as Error & { code: string }).code = ERROR_CODES.USER_001;
    throw err;
  }
  return profile;
}

export async function updateMyProfile(userId: string, data: Record<string, unknown>) {
  const updated = await prisma.profile.update({
    where: { userId },
    data,
  });
  await redisDel(`roommate:${userId}`);
  await redisDel(`listing_ai:${userId}`);
  return updated;
}

export async function uploadAvatar(userId: string, buffer: Buffer) {
  const upload = await uploadImageBuffer(buffer, `profiles/${userId}`, {
    width: 400,
    height: 400,
    crop: "thumb",
    gravity: "face",
    quality: 80,
  });
  return prisma.profile.update({
    where: { userId },
    data: { avatarUrl: upload.url },
  });
}

export async function uploadVerificationDoc(userId: string, buffer: Buffer, mime: string) {
  const folder = `verify/${userId}`;
  const upload = await uploadBinaryBuffer(buffer, folder, mime);
  return prisma.profile.update({
    where: { userId },
    data: { verificationDocUrl: upload.url },
  });
}

export async function publicProfile(userId: string) {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    include: {
      user: {
        select: {
          id: true,
          role: true,
          createdAt: true,
        },
      },
    },
  });
  if (!profile) {
    const err = new Error("Profile not found");
    (err as Error & { code: string }).code = ERROR_CODES.USER_001;
    throw err;
  }
  return profile;
}
