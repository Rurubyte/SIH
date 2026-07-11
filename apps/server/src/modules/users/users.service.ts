import type { UserRole } from "@prisma/client";
import { prisma } from "../../config/db";
import { ERROR_CODES } from "../../constants/errorCodes";
import { buildMeta, parsePagination } from "../../utils/pagination.utils";
import { recordAdminLog } from "../../utils/adminLog.utils";

export async function listUsers(query: { page?: string; limit?: string }) {
  const { page, limit, skip } = parsePagination(query);
  const [total, rows] = await prisma.$transaction([
    prisma.user.count(),
    prisma.user.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: { profile: true },
    }),
  ]);
  return { rows, meta: buildMeta(total, page, limit) };
}

export async function getUserPublic(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    include: { profile: true },
  });
  if (!user) {
    const err = new Error("User not found");
    (err as Error & { code: string }).code = ERROR_CODES.USER_001;
    throw err;
  }
  const {
    passwordHash: _p,
    refreshToken: _r,
    emailVerifyToken: _e,
    passwordResetToken: _pr,
    passwordResetExpiry: _pre,
    ...safe
  } = user;
  return safe;
}

export async function updateUserRecord(
  id: string,
  data: { phone?: string; role?: UserRole; isActive?: boolean },
  actorId: string,
  actorRole: UserRole,
) {
  if (actorRole !== "ADMIN" && actorId !== id) {
    const err = new Error("Insufficient permissions");
    (err as Error & { code: string }).code = ERROR_CODES.AUTH_006;
    throw err;
  }
  const updated = await prisma.user.update({
    where: { id },
    data,
    include: { profile: true },
  });
  return updated;
}

export async function deleteUserRecord(id: string, actorId: string, actorRole: UserRole) {
  if (actorRole !== "ADMIN" && actorId !== id) {
    const err = new Error("Insufficient permissions");
    (err as Error & { code: string }).code = ERROR_CODES.AUTH_006;
    throw err;
  }
  await prisma.user.delete({ where: { id } });
}

export async function banUser(id: string, adminId: string, banned: boolean) {
  await prisma.user.update({
    where: { id },
    data: { isBanned: banned },
  });
  await recordAdminLog({
    adminId,
    action: banned ? "USER_BAN" : "USER_UNBAN",
    target: "user",
    targetId: id,
  });
}
