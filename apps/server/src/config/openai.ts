import OpenAI from "openai";
import { env } from "./env";

export function getOpenAI(): OpenAI | null {
  if (!env.OPENAI_API_KEY) {
    return null;
  }
  return new OpenAI({
    apiKey: env.OPENAI_API_KEY,
    timeout: 30_000,
    maxRetries: 1,
  });
}
