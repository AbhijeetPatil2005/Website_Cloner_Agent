import "dotenv/config";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { createSession, runAgentTurn } from "./agentLoop.js";
import { hasConfiguredApiKey } from "./llmConfig.js";
import { APIError } from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import type { AgentStep } from "./parseStep.js";
import { resolveOutputFileUrl } from "./tools.js";
import { isGeminiConfigured, isGroqConfigured } from "./llmPacing.js";

function printBanner(): void {
  console.log(`
\x1b[35mWebsite Cloner Agent\x1b[0m — type instructions in natural language.
\x1b[90mCommands: /exit quit  |  /reset clear session  |  /help\x1b[0m
Generated files go to \x1b[1m./output/\x1b[0m
`);
}

function toolPathFromArgs(toolArgs: unknown): string | null {
  if (!toolArgs || typeof toolArgs !== "object" || Array.isArray(toolArgs)) return null;
  const p = (toolArgs as Record<string, unknown>).path;
  return typeof p === "string" ? p : null;
}

/** Always show file:// links so users can open the page even if OS browser launch fails. */
function printOpenLinksFromSteps(steps: AgentStep[]): void {
  const rels = new Set<string>();
  for (const s of steps) {
    if (s.step !== "TOOL" || !s.tool_name) continue;
    const p = toolPathFromArgs(s.tool_args);
    if (!p) continue;
    if (s.tool_name === "open_in_browser") rels.add(p);
    if (
      (s.tool_name === "write_text_file" || s.tool_name === "write_scaler_html") &&
      /index\.html$/i.test(p)
    )
      rels.add(p);
  }
  if (rels.size === 0) return;

  console.log(
    `\n\x1b[96m── Open your site (Ctrl+click or paste into the browser) ──\x1b[0m`
  );
  for (const rel of rels) {
    try {
      const href = resolveOutputFileUrl(rel);
      console.log(`  ${href}`);
      console.log(`  \x1b[90m./output/${rel.replace(/\\/g, "/")}\x1b[0m`);
    } catch {
      console.log(`  \x1b[90m./output/${rel.replace(/\\/g, "/")}\x1b[0m`);
    }
  }
  console.log("");
}

async function main(): Promise<void> {
  if (!hasConfiguredApiKey()) {
    console.error(`Missing API key. Copy .env.example to .env and set one of:
  GEMINI_API_KEY — Google AI Studio (https://aistudio.google.com/apikey)
  GROQ_API_KEY   — Groq (https://console.groq.com)
  LLM_API_KEY    — any OpenAI-compatible API (+ optional LLM_BASE_URL)
  OPENAI_API_KEY — OpenAI`);
    process.exit(1);
  }

  printBanner();

  const rl = readline.createInterface({ input, output });
  const session: ChatCompletionMessageParam[] = createSession();

  while (true) {
    const line = (await rl.question("\x1b[1mYou\x1b[0m: ")).trim();
    if (!line) continue;

    if (line === "/exit" || line === "/quit") {
      console.log("Goodbye.");
      rl.close();
      return;
    }
    if (line === "/reset") {
      const fresh = createSession();
      session.splice(0, session.length, ...fresh);
      console.log("Session reset.\n");
      continue;
    }
    if (line === "/help") {
      console.log(`
/exit   — quit
/reset  — new system context (forget prior chat)
`);
      continue;
    }

    try {
      const { assistantOut, steps } = await runAgentTurn(session, line);
      console.log(`\n\x1b[32mAgent\x1b[0m: ${assistantOut}\n`);
      printOpenLinksFromSteps(steps);
    } catch (err) {
      if (err instanceof APIError && err.status === 429) {
        const providerHint = isGroqConfigured()
          ? "Groq is throttling this model on current quota."
          : isGeminiConfigured()
            ? "Gemini free-tier quota is exhausted for now."
            : "Your provider is throttling this model.";
        console.error(`
\x1b[31mError\x1b[0m: Rate limited (429). ${providerHint}

Try:
  • Wait 2–3 minutes — free-tier RPM/TPM resets are slow.
  • Use a lighter model for long agent loops.
`);
      } else {
        const msg = err instanceof Error ? err.message : String(err);
        console.error(`\n\x1b[31mError\x1b[0m: ${msg}\n`);
      }
    }
  }
}

main();
