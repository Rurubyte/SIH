"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOpenAI = getOpenAI;
const openai_1 = __importDefault(require("openai"));
const env_1 = require("./env");
function getOpenAI() {
    if (!env_1.env.OPENAI_API_KEY) {
        return null;
    }
    return new openai_1.default({
        apiKey: env_1.env.OPENAI_API_KEY,
        timeout: 30_000,
        maxRetries: 1,
    });
}
//# sourceMappingURL=openai.js.map