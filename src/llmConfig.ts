import OpenAI from "openai";

const GROQ_BASE = "https://api.groq.com/openai/v1";
/** Gemini via OpenAI-compatible surface (Google AI Studio key) */
const GEMINI_OPENAI_BASE =
  "https://generativelanguage.googleapis.com/v1beta/openai/";

type Credentials = { apiKey: string; baseURL?: string };

/** Google AI Studio key; accepts common .env casing mistakes */
export function geminiApiKeyFromEnv(): string | undefined {
  const raw = process.env.GEMINI_API_KEY || process.env.Gemini_API_Key;
  const v = raw?.trim();
  return v || undefined;
}

/** Groq key; accepts common .env casing mistakes. */
export function groqApiKeyFromEnv(): string | undefined {
  const raw = process.env.GROQ_API_KEY || process.env.Groq_API_Key;
  const v = raw?.trim();
  return v || undefined;
}

/** Default when no LLM_MODEL is set (Gemini 2.0 Flash is deprecated; 2.5 Flash is the stable workhorse). */
export const GEMINI_DEFAULT_MODEL = "gemini-2.5-flash";

function explicitBase(): string | undefined {
  const b = (process.env.LLM_BASE_URL || process.env.OPENAI_BASE_URL || "").trim();
  return b || undefined;
}

function pickCredentials(): Credentials {
  const base = explicitBase();

  const llm = process.env.LLM_API_KEY?.trim();
  if (llm) return { apiKey: llm, baseURL: base };

  const groq = groqApiKeyFromEnv();
  if (groq) return { apiKey: groq, baseURL: base ?? GROQ_BASE };

  const gemini = geminiApiKeyFromEnv();
  if (gemini) return { apiKey: gemini, baseURL: base ?? GEMINI_OPENAI_BASE };

  const openai = process.env.OPENAI_API_KEY?.trim();
  if (openai) return { apiKey: openai, baseURL: base };

  throw new Error(
    "Missing API key: set GEMINI_API_KEY (Google AI Studio), GROQ_API_KEY, LLM_API_KEY, or OPENAI_API_KEY"
  );
}

/** OpenAI-compatible chat (Gemini, Groq, OpenRouter, OpenAI, local, etc.) */
export function createLlmClient(): OpenAI {
  const { apiKey, baseURL } = pickCredentials();
  return new OpenAI({
    apiKey,
    baseURL,
  });
}

export function getLlmModel(): string {
  const explicit = process.env.LLM_MODEL || process.env.OPENAI_MODEL;
  if (explicit?.trim()) return explicit.trim();

  const base = (process.env.LLM_BASE_URL || process.env.OPENAI_BASE_URL || "").toLowerCase();
  if (base.includes("generativelanguage.googleapis.com")) return GEMINI_DEFAULT_MODEL;
  if (base.includes("groq.com")) return "llama-3.3-70b-versatile";

  if (geminiApiKeyFromEnv()) return GEMINI_DEFAULT_MODEL;
  if (groqApiKeyFromEnv()) return "llama-3.3-70b-versatile";

  return "gpt-4o-mini";
}

export function hasConfiguredApiKey(): boolean {
  return Boolean(
    process.env.LLM_API_KEY?.trim() ||
      groqApiKeyFromEnv() ||
      geminiApiKeyFromEnv() ||
      process.env.OPENAI_API_KEY?.trim()
  );
}
