import type OpenAI from "openai";
import { APIError } from "openai";
import type {
  ChatCompletion,
  ChatCompletionCreateParamsNonStreaming,
  ChatCompletionMessageParam,
} from "openai/resources/chat/completions";
import { getMinRequestIntervalMs } from "./llmPacing.js";
import { paceNextRequestStart } from "./requestThrottle.js";
import { isGroqConfigured } from "./llmPacing.js";

const DEFAULT_MAX_RETRIES = 8;
const BASE_DELAY_MS = 5000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function retryAfterMsFromError(err: APIError): number | undefined {
  const h = err.headers as { get?: (name: string) => string | null } | undefined;
  const raw = h?.get?.("retry-after");
  if (!raw) return undefined;
  const sec = Number(raw);
  if (!Number.isFinite(sec) || sec < 0) return undefined;
  return Math.min(sec * 1000, 300_000);
}

function backoffMsForAttempt(attempt: number, fromHeader: number | undefined): number {
  if (fromHeader !== undefined && fromHeader > 0) return fromHeader;
  const exp = BASE_DELAY_MS * Math.pow(2, attempt);
  return Math.min(Math.max(Math.round(exp), 15_000), 180_000);
}

/** Retries on rate limits / overload; spaces requests to reduce Gemini free-tier 429s. */
export async function createChatCompletion(
  client: OpenAI,
  params: ChatCompletionCreateParamsNonStreaming
): Promise<ChatCompletion> {
  const request: ChatCompletionCreateParamsNonStreaming = { ...params };
  const maxRetries = getMaxRetries();
  const fallbacks = getFallbackModels(String(request.model));
  let fallbackIndex = 0;
  let lastErr: unknown;
  let trimmedForPayload = false;
  let loweredMaxTokensForPayload = false;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    await paceNextRequestStart(getMinRequestIntervalMs());
    try {
      return await client.chat.completions.create(request);
    } catch (e) {
      lastErr = e;
      if (e instanceof APIError) {
        const status = e.status;
        const msg = String(e.message || "").toLowerCase();

        // Groq sometimes returns HTTP 413 for "tokens per minute" / oversized requests.
        const payloadTooLarge =
          status === 413 ||
          msg.includes("request too large") ||
          msg.includes("tokens per minute") ||
          msg.includes("tpm");

        if (payloadTooLarge && attempt < maxRetries - 1) {
          if (!trimmedForPayload) {
            trimmedForPayload = true;
            const before = request.messages.length;
            request.messages = clipChatMessagesForLlm(request.messages);
            console.log(
              `\x1b[33m[API]\x1b[0m Payload too large (HTTP ${status ?? "?"}) — trimming chat history (${before} → ${request.messages.length} messages) and retrying…`
            );
            await sleep(1500);
            continue;
          }
          if (!loweredMaxTokensForPayload && typeof request.max_tokens === "number") {
            loweredMaxTokensForPayload = true;
            const next = Math.max(256, Math.floor(request.max_tokens / 2));
            console.log(
              `\x1b[33m[API]\x1b[0m Payload still too large — lowering max_tokens (${request.max_tokens} → ${next}) and retrying…`
            );
            request.max_tokens = next;
            await sleep(1500);
            continue;
          }
        }

        const retryable =
          status === 429 || status === 503 || status === 529 || payloadTooLarge;
        if (retryable && attempt < maxRetries - 1) {
          const nextFallback = fallbacks[fallbackIndex];
          if (status === 429 && nextFallback) {
            fallbackIndex += 1;
            request.model = nextFallback;
            console.log(
              `\x1b[33m[API]\x1b[0m Switching model to ${nextFallback} after repeated 429s.`
            );
          }
          const fromHeader = retryAfterMsFromError(e);
          const waitMs = backoffMsForAttempt(attempt, fromHeader);
          console.log(
            `\x1b[33m[API] HTTP ${status} (rate limit or overload). Waiting ${Math.round(waitMs / 1000)}s — retry ${attempt + 1}/${maxRetries}…\x1b[0m`
          );
          await sleep(waitMs);
          continue;
        }
      }
      throw e;
    }
  }
  throw lastErr;
}

function getMaxRetries(): number {
  const raw = process.env.LLM_MAX_RETRIES?.trim();
  if (!raw) return DEFAULT_MAX_RETRIES;
  const n = Number(raw);
  if (!Number.isFinite(n)) return DEFAULT_MAX_RETRIES;
  return Math.max(1, Math.min(Math.round(n), 20));
}

function getFallbackModels(primaryModel: string): string[] {
  const explicit = process.env.LLM_FALLBACK_MODELS?.trim();
  if (explicit) {
    return explicit
      .split(",")
      .map((v) => v.trim())
      .filter((v) => v && v !== primaryModel);
  }

  if (isGroqConfigured()) {
    // 70B models often hit free-tier quotas quickly; 8B fallback is much less likely to 429.
    return ["llama-3.1-8b-instant", "llama3-8b-8192"].filter((v) => v !== primaryModel);
  }

  return [];
}

function getContextMaxMessages(): number {
  const raw = process.env.LLM_CONTEXT_MAX_MESSAGES?.trim();
  if (raw) {
    const n = Number(raw);
    if (Number.isFinite(n)) return Math.max(8, Math.min(Math.round(n), 200));
  }
  // Agent loops accumulate lots of JSON; Groq free tiers can hit TPM limits quickly.
  if (isGroqConfigured()) return 28;
  return 40;
}

/**
 * Keeps the system prompt (if present) + the most recent tail of messages.
 * This is a pragmatic guardrail for provider TPM / oversized request errors.
 */
export function clipChatMessagesForLlm(messages: ChatCompletionMessageParam[]): ChatCompletionMessageParam[] {
  const maxKeep = getContextMaxMessages();
  if (messages.length <= maxKeep) return messages;

  const systemIdx = messages.findIndex((m) => m.role === "system");
  const system = systemIdx >= 0 ? messages[systemIdx] : null;

  const withoutSystem = system ? messages.filter((_, i) => i !== systemIdx) : messages;
  const tail = withoutSystem.slice(-maxKeep);
  return system ? [system, ...tail] : tail;
}
