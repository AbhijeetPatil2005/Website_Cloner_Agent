import { geminiApiKeyFromEnv, groqApiKeyFromEnv } from "./llmConfig.js";

/** True when using Google AI Studio / Gemini OpenAI-compatible endpoint. */
export function isGeminiConfigured(): boolean {
  if (geminiApiKeyFromEnv()) return true;
  const base = (process.env.LLM_BASE_URL || process.env.OPENAI_BASE_URL || "").toLowerCase();
  return base.includes("generativelanguage.googleapis.com");
}

/** True when using Groq via API key or base URL. */
export function isGroqConfigured(): boolean {
  if (groqApiKeyFromEnv()) return true;
  const base = (process.env.LLM_BASE_URL || process.env.OPENAI_BASE_URL || "").toLowerCase();
  return base.includes("groq.com");
}

const MAX_INTERVAL_MS = 120_000;

function clampInterval(n: number): number {
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(Math.round(n), MAX_INTERVAL_MS);
}

/**
 * Minimum milliseconds between starting each chat completion request.
 * Gemini free tier: many small agent steps → need ~1–3s spacing or RPM spikes cause 429.
 */
export function getMinRequestIntervalMs(): number {
  const raw = process.env.LLM_MIN_REQUEST_INTERVAL_MS?.trim();
  if (raw) return clampInterval(Number(raw));

  if (isGeminiConfigured()) {
    return 2000;
  }
  if (isGroqConfigured()) {
    return 2500;
  }

  return 0;
}

/**
 * Extra pause after each successful LLM response (in addition to LLM_MIN_REQUEST_INTERVAL_MS).
 * Default higher on Gemini when AGENT_STEP_DELAY_MS is unset.
 */
export function getAgentStepDelayMs(): number {
  const raw = process.env.AGENT_STEP_DELAY_MS?.trim();
  if (raw) {
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? Math.min(n, 30_000) : 0;
  }
  if (isGeminiConfigured()) return 800;
  if (isGroqConfigured()) return 1000;
  return 0;
}
