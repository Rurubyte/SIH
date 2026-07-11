import { config as loadEnv } from "dotenv";
import { z } from "zod";
import path from "node:path";

loadEnv({ path: path.resolve(process.cwd(), ".env") });

const isProd = process.env.NODE_ENV === "production";
if (!isProd) {
  process.env.DATABASE_URL ??= "postgresql://postgres:postgres@localhost:5432/roomvaasi";
  process.env.JWT_ACCESS_SECRET ??=
    "development_jwt_access_secret_minimum_thirty_two_chars";
  process.env.JWT_REFRESH_SECRET ??=
    "development_jwt_refresh_secret_minimum_thirty_two_chars";
}

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(5000),
  CLIENT_URL: z.string().url().default("http://localhost:3000"),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().optional(),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRY: z.string().default("15m"),
  JWT_REFRESH_EXPIRY: z.string().default("7d"),
  SENDGRID_API_KEY: z.string().optional(),
  FROM_EMAIL: z.string().email().default("noreply@roomvaasi.com"),
  FROM_NAME: z.string().default("RoomVaasi"),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  AWS_REGION: z.string().optional(),
  AWS_BUCKET_NAME: z.string().optional(),
});

export type Env = z.infer<typeof schema>;

export const env: Env = schema.parse(process.env);
