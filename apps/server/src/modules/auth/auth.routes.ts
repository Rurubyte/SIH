import { Router } from "express";
import {
  authenticateToken,
  checkBan,
  loadUser,
} from "../../middleware/auth.middleware";
import { authLimiter } from "../../middleware/rateLimiter.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "./auth.schema";
import {
  forgot,
  login,
  logout,
  me,
  refresh,
  register,
  resend,
  reset,
  verify,
} from "./auth.controller";

export const authRouter = Router();

authRouter.post("/register", authLimiter, validateBody(registerSchema), register);
authRouter.post("/login", authLimiter, validateBody(loginSchema), login);
authRouter.post("/logout", logout);
authRouter.post("/refresh", authLimiter, refresh);
authRouter.post("/forgot-password", authLimiter, validateBody(forgotPasswordSchema), forgot);
authRouter.post("/reset-password", authLimiter, validateBody(resetPasswordSchema), reset);
authRouter.post("/verify-email", validateBody(verifyEmailSchema), verify);
authRouter.post(
  "/resend-verification",
  authLimiter,
  validateBody(resendVerificationSchema),
  resend,
);
authRouter.get("/me", authenticateToken, loadUser, checkBan, me);
