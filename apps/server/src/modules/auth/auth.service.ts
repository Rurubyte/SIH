import { randomBytes } from "node:crypto";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { Response } from "express";
import type { UserRole } from "@prisma/client";
import { prisma } from "../../config/db";
import { env } from "../../config/env";
import { blacklistJti, isJtiBlacklisted } from "../../config/redis";
import { ERROR_CODES } from "../../constants/errorCodes";
import { sendMail } from "../../utils/email.utils";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../../utils/jwt.utils";

const BCRYPT_ROUNDS = 12;
const COOKIE_REFRESH = "refreshToken";

function refreshCookieOptions() {
  const maxAge = 7 * 24 * 60 * 60 * 1000;
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "strict" as const,
    maxAge,
    path: "/",
  };
}

function ttlSecondsFromJwt(token: string): number {
  const decoded = jwt.decode(token);
  if (
    typeof decoded !== "object" ||
    decoded === null ||
    typeof decoded.exp !== "number"
  ) {
    return 15 * 60;
  }
  return Math.max(30, decoded.exp - Math.floor(Date.now() / 1000));
}

export async function registerUser(input: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role?: UserRole;
}): Promise<{ userId: string }> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    const err = new Error("Email already exists");
    (err as Error & { code: string }).code = ERROR_CODES.USER_002;
    throw err;
  }
  if (input.phone) {
    const phoneTaken = await prisma.user.findUnique({ where: { phone: input.phone } });
    if (phoneTaken) {
      const err = new Error("Phone already exists");
      (err as Error & { code: string }).code = ERROR_CODES.USER_003;
      throw err;
    }
  }
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const emailVerifyToken = randomBytes(32).toString("hex");
  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      phone: input.phone,
      role: input.role ?? "STUDENT",
      emailVerifyToken,
      profile: {
        create: {
          firstName: input.firstName,
          lastName: input.lastName,
        },
      },
    },
  });
  await sendMail({
    to: user.email,
    subject: "Verify your RoomVaasi email",
    html: `<p>Your verification token is <strong>${emailVerifyToken}</strong>. Use POST /api/v1/auth/verify-email with this token.</p>`,
  }).catch(() => undefined);
  return { userId: user.id };
}

export async function loginUser(
  input: { email: string; password: string },
  res: Response,
): Promise<{ accessToken: string; user: Record<string, unknown> }> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    include: { profile: true },
  });
  if (!user) {
    const err = new Error("Invalid credentials");
    (err as Error & { code: string }).code = ERROR_CODES.AUTH_001;
    throw err;
  }
  const ok = await bcrypt.compare(input.password, user.passwordHash);
  if (!ok) {
    const err = new Error("Invalid credentials");
    (err as Error & { code: string }).code = ERROR_CODES.AUTH_001;
    throw err;
  }
  if (user.isBanned) {
    const err = new Error("Account banned");
    (err as Error & { code: string }).code = ERROR_CODES.AUTH_005;
    throw err;
  }
  const accessJti = randomUUID();
  const refreshJti = randomUUID();
  const accessToken = signAccessToken(user.id, user.role, accessJti);
  const refreshToken = signRefreshToken(user.id, refreshJti);
  const refreshHash = await bcrypt.hash(refreshToken, BCRYPT_ROUNDS);
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: refreshHash, lastLoginAt: new Date() },
  });
  res.cookie(COOKIE_REFRESH, refreshToken, refreshCookieOptions());
  const safeUser = {
    id: user.id,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isEmailVerified: user.isEmailVerified,
    isPhoneVerified: user.isPhoneVerified,
    profile: user.profile,
    createdAt: user.createdAt,
  };
  return { accessToken, user: safeUser };
}

export async function logoutUser(
  accessToken: string | undefined,
  res: Response,
): Promise<void> {
  res.clearCookie(COOKIE_REFRESH, { path: "/" });
  if (!accessToken) return;
  const decoded = jwt.decode(accessToken);
  if (
    decoded &&
    typeof decoded === "object" &&
    "jti" in decoded &&
    typeof decoded.jti === "string" &&
    "exp" in decoded &&
    typeof decoded.exp === "number"
  ) {
    const ttl = Math.max(30, decoded.exp - Math.floor(Date.now() / 1000));
    await blacklistJti(decoded.jti, ttl);
  }
}

export async function refreshSession(
  reqCookies: Record<string, string | undefined>,
  oldRefresh?: string,
): Promise<{ accessToken: string; refreshToken: string }> {
  const refreshToken = oldRefresh ?? reqCookies[COOKIE_REFRESH];
  if (!refreshToken) {
    const err = new Error("Missing refresh token");
    (err as Error & { code: string }).code = ERROR_CODES.AUTH_003;
    throw err;
  }
  let payload: ReturnType<typeof verifyRefreshToken>;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    const err = new Error("Invalid refresh token");
    (err as Error & { code: string }).code = ERROR_CODES.AUTH_003;
    throw err;
  }
  if (await isJtiBlacklisted(payload.jti)) {
    const err = new Error("Refresh token invalidated");
    (err as Error & { code: string }).code = ERROR_CODES.AUTH_003;
    throw err;
  }
  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user?.refreshToken) {
    const err = new Error("Invalid refresh token");
    (err as Error & { code: string }).code = ERROR_CODES.AUTH_003;
    throw err;
  }
  const matches = await bcrypt.compare(refreshToken, user.refreshToken);
  if (!matches) {
    const err = new Error("Invalid refresh token");
    (err as Error & { code: string }).code = ERROR_CODES.AUTH_003;
    throw err;
  }
  await blacklistJti(payload.jti, ttlSecondsFromJwt(refreshToken));
  const accessJti = randomUUID();
  const refreshJti = randomUUID();
  const newAccess = signAccessToken(user.id, user.role, accessJti);
  const newRefresh = signRefreshToken(user.id, refreshJti);
  const refreshHash = await bcrypt.hash(newRefresh, BCRYPT_ROUNDS);
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: refreshHash },
  });
  return { accessToken: newAccess, refreshToken: newRefresh };
}

export function attachRefreshCookie(res: Response, refreshToken: string): void {
  res.cookie(COOKIE_REFRESH, refreshToken, refreshCookieOptions());
}

export async function forgotPassword(email: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return;
  const token = randomBytes(32).toString("hex");
  const expiry = new Date(Date.now() + 60 * 60 * 1000);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordResetToken: token, passwordResetExpiry: expiry },
  });
  await sendMail({
    to: user.email,
    subject: "Reset your RoomVaasi password",
    html: `<p>Use this token with POST /api/v1/auth/reset-password: <strong>${token}</strong></p>`,
  }).catch(() => undefined);
}

export async function resetPassword(token: string, password: string): Promise<void> {
  const user = await prisma.user.findFirst({
    where: {
      passwordResetToken: token,
      passwordResetExpiry: { gt: new Date() },
    },
  });
  if (!user) {
    const err = new Error("Invalid or expired reset token");
    (err as Error & { code: string }).code = ERROR_CODES.AUTH_003;
    throw err;
  }
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      passwordResetToken: null,
      passwordResetExpiry: null,
      refreshToken: null,
    },
  });
}

export async function verifyEmail(token: string): Promise<void> {
  const user = await prisma.user.findFirst({ where: { emailVerifyToken: token } });
  if (!user) {
    const err = new Error("Invalid verification token");
    (err as Error & { code: string }).code = ERROR_CODES.AUTH_003;
    throw err;
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { isEmailVerified: true, emailVerifyToken: null },
  });
}

export async function resendVerification(email: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.isEmailVerified) return;
  const token = randomBytes(32).toString("hex");
  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerifyToken: token },
  });
  await sendMail({
    to: user.email,
    subject: "Verify your RoomVaasi email",
    html: `<p>Verification token: <strong>${token}</strong></p>`,
  }).catch(() => undefined);
}
