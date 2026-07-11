"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const client_1 = require("@prisma/client");
const logger_1 = require("../utils/logger");
const globalForPrisma = globalThis;
exports.prisma = globalForPrisma.prisma ??
    new client_1.PrismaClient({
        log: process.env.NODE_ENV === "development"
            ? ["query", "error", "warn"]
            : ["error"],
    });
if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = exports.prisma;
}
process.on("beforeExit", async () => {
    try {
        await exports.prisma.$disconnect();
    }
    catch (err) {
        logger_1.logger.error({ err }, "Prisma disconnect failed");
    }
});
//# sourceMappingURL=db.js.map