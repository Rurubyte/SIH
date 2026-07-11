import type { Request, Response } from "express";
import { ERROR_CODES } from "../../constants/errorCodes";
import {
  attachRefreshCookie,
  forgotPassword,
  loginUser,
  logoutUser,
  refreshSession,
  registerUser,
  resendVerification,
  resetPassword,
  verifyEmail,
} from "./auth.service";
import type { z } from "zod";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "./auth.schema";
import { sendError, sendSuccess } from "../../utils/response.utils";

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const body = req.validatedBody as z.infer<typeof registerSchema>;
    const result = await registerUser(body);
    sendSuccess(res, result, "Registered successfully", 201);
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.INTERNAL_ERROR;
    const message = err instanceof Error ? err.message : "Registration failed";
    sendError(res, code, message, code === ERROR_CODES.USER_002 ? 409 : 400);
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const body = req.validatedBody as z.infer<typeof loginSchema>;
    const result = await loginUser(body, res);
    sendSuccess(res, result, "Logged in");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.AUTH_001;
    const status =
      code === ERROR_CODES.AUTH_005 ? 403 : code === ERROR_CODES.AUTH_001 ? 401 : 400;
    sendError(res, code, err instanceof Error ? err.message : "Login failed", status);
  }
}

export async function logout(req: Request, res: Response): Promise<void> {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  await logoutUser(token, res);
  sendSuccess(res, null, "Logged out");
}

export async function refresh(req: Request, res: Response): Promise<void> {
  try {
    const cookies = req.cookies as Record<string, string | undefined>;
    const result = await refreshSession(cookies);
    attachRefreshCookie(res, result.refreshToken);
    sendSuccess(res, { accessToken: result.accessToken }, "Token refreshed");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.AUTH_003;
    sendError(res, code, err instanceof Error ? err.message : "Refresh failed", 401);
  }
}

export async function forgot(req: Request, res: Response): Promise<void> {
  const body = req.validatedBody as z.infer<typeof forgotPasswordSchema>;
  await forgotPassword(body.email);
  sendSuccess(res, null, "If the email exists, reset instructions were sent");
}

export async function reset(req: Request, res: Response): Promise<void> {
  try {
    const body = req.validatedBody as z.infer<typeof resetPasswordSchema>;
    await resetPassword(body.token, body.password);
    sendSuccess(res, null, "Password updated");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.AUTH_003;
    sendError(res, code, err instanceof Error ? err.message : "Reset failed", 400);
  }
}

export async function verify(req: Request, res: Response): Promise<void> {
  try {
    const body = req.validatedBody as z.infer<typeof verifyEmailSchema>;
    await verifyEmail(body.token);
    sendSuccess(res, null, "Email verified");
  } catch (err) {
    const code = (err as Error & { code?: string }).code ?? ERROR_CODES.AUTH_003;
    sendError(res, code, err instanceof Error ? err.message : "Verification failed", 400);
  }
}

export async function resend(req: Request, res: Response): Promise<void> {
  const body = req.validatedBody as z.infer<typeof resendVerificationSchema>;
  await resendVerification(body.email);
  sendSuccess(res, null, "If eligible, verification email sent");
}

export async function me(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    sendError(res, ERROR_CODES.AUTH_003, "Unauthorized", 401);
    return;
  }
  const {
    passwordHash: _p,
    refreshToken: _r,
    emailVerifyToken: _e,
    passwordResetToken: _pr,
    passwordResetExpiry: _pre,
    ...safe
  } = req.user;
  sendSuccess(res, safe, "Current user");
}
