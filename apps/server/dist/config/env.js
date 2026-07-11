"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = require("dotenv");
const zod_1 = require("zod");
const node_path_1 = __importDefault(require("node:path"));
(0, dotenv_1.config)({ path: node_path_1.default.resolve(process.cwd(), ".env") });
const isProd = process.env.NODE_ENV === "production";
if (!isProd) {
    process.env.DATABASE_URL ??= "postgresql://postgres:postgres@localhost:5432/roomvaasi";
    process.env.JWT_ACCESS_SECRET ??=
        "development_jwt_access_secret_minimum_thirty_two_chars";
    process.env.JWT_REFRESH_SECRET ??=
        "development_jwt_refresh_secret_minimum_thirty_two_chars";
}
const schema = zod_1.z.object({
    NODE_ENV: zod_1.z.enum(["development", "production", "test"]).default("development"),
    PORT: zod_1.z.coerce.number().default(5000),
    CLIENT_URL: zod_1.z.string().url().default("http://localhost:3000"),
    DATABASE_URL: zod_1.z.string().min(1),
    REDIS_URL: zod_1.z.string().optional(),
    JWT_ACCESS_SECRET: zod_1.z.string().min(32),
    JWT_REFRESH_SECRET: zod_1.z.string().min(32),
    JWT_ACCESS_EXPIRY: zod_1.z.string().default("15m"),
    JWT_REFRESH_EXPIRY: zod_1.z.string().default("7d"),
    SENDGRID_API_KEY: zod_1.z.string().optional(),
    FROM_EMAIL: zod_1.z.string().email().default("noreply@roomvaasi.com"),
    FROM_NAME: zod_1.z.string().default("RoomVaasi"),
    CLOUDINARY_CLOUD_NAME: zod_1.z.string().optional(),
    CLOUDINARY_API_KEY: zod_1.z.string().optional(),
    CLOUDINARY_API_SECRET: zod_1.z.string().optional(),
    RAZORPAY_KEY_ID: zod_1.z.string().optional(),
    RAZORPAY_KEY_SECRET: zod_1.z.string().optional(),
    RAZORPAY_WEBHOOK_SECRET: zod_1.z.string().optional(),
    OPENAI_API_KEY: zod_1.z.string().optional(),
    AWS_ACCESS_KEY_ID: zod_1.z.string().optional(),
    AWS_SECRET_ACCESS_KEY: zod_1.z.string().optional(),
    AWS_REGION: zod_1.z.string().optional(),
    AWS_BUCKET_NAME: zod_1.z.string().optional(),
});
exports.env = schema.parse(process.env);
//# sourceMappingURL=env.js.map