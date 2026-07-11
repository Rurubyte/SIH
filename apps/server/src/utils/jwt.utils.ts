import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";

export interface AccessPayload {
  sub: string;
  role: string;
  jti: string;
  type: "access";
}

export interface RefreshPayload {
  sub: string;
  jti: string;
  type: "refresh";
}

export function signAccessToken(userId: string, role: string, jti: string): string {
  const options = { expiresIn: env.JWT_ACCESS_EXPIRY } as SignOptions;
  return jwt.sign(
    { sub: userId, role, jti, type: "access" } satisfies AccessPayload,
    env.JWT_ACCESS_SECRET,
    options,
  );
}

export function signRefreshToken(userId: string, jti: string): string {
  const options = { expiresIn: env.JWT_REFRESH_EXPIRY } as SignOptions;
  return jwt.sign(
    { sub: userId, jti, type: "refresh" } satisfies RefreshPayload,
    env.JWT_REFRESH_SECRET,
    options,
  );
}

export function verifyAccessToken(token: string): AccessPayload {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
  if (
    typeof decoded !== "object" ||
    decoded === null ||
    (decoded as AccessPayload).type !== "access"
  ) {
    throw new Error("Invalid access token");
  }
  return decoded as AccessPayload;
}

export function verifyRefreshToken(token: string): RefreshPayload {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
  if (
    typeof decoded !== "object" ||
    decoded === null ||
    (decoded as RefreshPayload).type !== "refresh"
  ) {
    throw new Error("Invalid refresh token");
  }
  return decoded as RefreshPayload;
}
