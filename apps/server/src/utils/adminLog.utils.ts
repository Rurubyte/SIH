import type { Prisma } from "@prisma/client";
import { prisma } from "../config/db";

export async function recordAdminLog(input: {
  adminId: string;
  action: string;
  target?: string;
  targetId?: string;
  details?: Prisma.InputJsonValue;
}): Promise<void> {
  await prisma.adminLog.create({
    data: {
      adminId: input.adminId,
      action: input.action,
      target: input.target,
      targetId: input.targetId,
      details: input.details,
    },
  });
}
