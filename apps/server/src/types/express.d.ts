import type { User } from "@prisma/client";

declare global {
  namespace Express {
    interface Request {
      auth?: {
        sub: string;
        role: User["role"];
        jti: string;
      };
      user?: User;
      validatedBody?: unknown;
      validatedQuery?: unknown;
    }
  }
}

export {};
