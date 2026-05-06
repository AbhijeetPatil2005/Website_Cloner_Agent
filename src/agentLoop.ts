import type OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { toolMap, type ToolName } from "./tools.js";
import { parseAgentStep, type AgentStep } from "./parseStep.js";
import { SYSTEM_PROMPT } from "./systemPrompt.js";
import { createLlmClient, getLlmModel } from "./llmConfig.js";
import { clipChatMessagesForLlm, createChatCompletion } from "./chatCompletion.js";
import { getAgentStepDelayMs, isGroqConfigured } from "./llmPacing.js";
import { resolveOutputAbsolute } from "./tools.js";
import { validateCloneBundle } from "./cloneValidation.js";

const MAX_STEPS_PER_TURN = 48;

const MODEL = getLlmModel();

let clientSingleton: OpenAI | null = null;
function getClient(): OpenAI {
  if (!clientSingleton) clientSingleton = createLlmClient();
  return clientSingleton;
}

function observePayload(content: unknown): string {
  const body: AgentStep = { step: "OBSERVE", content };
  return JSON.stringify(body);
}

export async function runAgentTurn(
  sessionMessages: ChatCompletionMessageParam[],
  userLine: string
): Promise<{ assistantOut: string; steps: AgentStep[] }> {
  sessionMessages.push({ role: "user", content: userLine });

  const steps: AgentStep[] = [];

  for (let i = 0; i < MAX_STEPS_PER_TURN; i++) {
    sessionMessages.splice(0, sessionMessages.length, ...clipChatMessagesForLlm(sessionMessages));
    const response = await createChatCompletion(getClient(), {
      model: MODEL,
      messages: sessionMessages,
      temperature: 0.4,
      max_tokens: getAgentMaxTokens(),
    });

    const delay = getAgentStepDelayMs();
    if (delay) await new Promise((r) => setTimeout(r, delay));

    const raw = response.choices[0]?.message?.content ?? "";
    let parsed: AgentStep;
    try {
      parsed = parseAgentStep(raw);
    } catch {
      sessionMessages.push({ role: "assistant", content: raw });
      sessionMessages.push({
        role: "user",
        name: "environment",
        content: observePayload(
          "Your last reply was not valid JSON. Emit a single JSON object with step THINK or TOOL and no markdown except optional fenced json."
        ),
      });
      continue;
    }

    const historyParsed = JSON.parse(JSON.stringify(parsed)) as AgentStep;
    if (historyParsed.step === "TOOL" && historyParsed.tool_name === "write_text_file" && historyParsed.tool_args && typeof (historyParsed.tool_args as any).content === "string") {
      (historyParsed.tool_args as any).content = "<omitted from history to save tokens>";
    }
    sessionMessages.push({ role: "assistant", content: JSON.stringify(historyParsed) });
    steps.push(parsed);

    logStep(parsed);

    if (parsed.step === "TOOL") {
      const name = parsed.tool_name as ToolName | undefined;
      if (!name || !(name in toolMap)) {
        const msg = `Unknown or missing tool: ${String(name)}`;
        console.log(`\x1b[31m[Tool error]\x1b[0m ${msg}`);
        sessionMessages.push({
          role: "user",
          name: "environment",
          content: observePayload(msg),
        });
        continue;
      }

      const args = normalizeToolArgs(parsed.tool_args);
      if (args === null) {
        const msg =
          "tool_args must be a JSON object with the fields required for this tool.";
        console.log(`\x1b[31m[Tool error]\x1b[0m ${name}: ${msg}`);
        sessionMessages.push({
          role: "user",
          name: "environment",
          content: observePayload(msg),
        });
        continue;
      }

      try {
        const fn = toolMap[name] as (a: Record<string, unknown>) => Promise<string>;
        const result = await fn(args);
        logToolObserve(name, result);
        sessionMessages.push({
          role: "user",
          name: "environment",
          content: observePayload(result),
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.log(`\x1b[31m[Tool error]\x1b[0m ${name}: ${msg}`);
        if (typeof msg === "string" && msg.includes("Write order required:")) {
          console.log(
            `\x1b[33m[Hint]\x1b[0m You must write scaler-site/index.html first, then scaler-site/styles.css, then scaler-site/main.js.`
          );
        }
        sessionMessages.push({
          role: "user",
          name: "environment",
          content: observePayload(`Tool error: ${msg}`),
        });
      }
      continue;
    }

    if (parsed.step === "OUTPUT") {
      const qualityIssue = await qualityGateForOutput(steps);
      if (qualityIssue) {
        const shown =
          qualityIssue.length > 500 ? `${qualityIssue.slice(0, 500)}…` : qualityIssue;
        console.log(`\x1b[33m[OUTPUT blocked]\x1b[0m ${shown}`);
        sessionMessages.push({
          role: "user",
          name: "environment",
          content: observePayload(qualityIssue),
        });
        continue;
      }
      const assistantOut = stringifyContent(parsed.content);
      return { assistantOut, steps };
    }
  }

  sessionMessages.push({
    role: "user",
    name: "environment",
    content: observePayload(
      "Step budget exceeded. Emit OUTPUT summarizing what succeeded and what is left."
    ),
  });

  sessionMessages.splice(0, sessionMessages.length, ...clipChatMessagesForLlm(sessionMessages));
  const fallback = await createChatCompletion(getClient(), {
    model: MODEL,
    messages: sessionMessages,
    temperature: 0.2,
    max_tokens: Math.min(1500, getAgentMaxTokens() + 200),
  });

  const raw = fallback.choices[0]?.message?.content ?? "";
  let parsed: AgentStep;
  try {
    parsed = parseAgentStep(raw);
  } catch {
    return {
      assistantOut:
        "Agent stopped after max steps. Check ./output for partial files and run again with a narrower request.",
      steps,
    };
  }

  if (parsed.step === "OUTPUT") {
    const qualityIssue = await qualityGateForOutput(steps);
    if (qualityIssue) {
      return {
        assistantOut: `Agent stopped after max steps. ${qualityIssue}`,
        steps,
      };
    }
  }

  sessionMessages.push({ role: "assistant", content: JSON.stringify(parsed) });
  steps.push(parsed);
  logStep(parsed);
  return { assistantOut: stringifyContent(parsed.content), steps };
}

function stringifyContent(value: unknown): string {
  if (value === undefined || value === null) return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function logStep(parsed: AgentStep): void {
  const label = parsed.step;
  if (label === "THINK") {
    console.log(`\x1b[90m[THINK]\x1b[0m ${stringifyContent(parsed.content)}`);
  } else if (label === "START") {
    console.log(`\x1b[36m[START]\x1b[0m ${stringifyContent(parsed.content)}`);
  } else if (label === "TOOL") {
    console.log(
      `\x1b[33m[TOOL]\x1b[0m ${parsed.tool_name} ${JSON.stringify(parsed.tool_args ?? {})}`
    );
  } else if (label === "OUTPUT") {
    console.log(`\x1b[32m[OUTPUT]\x1b[0m ${stringifyContent(parsed.content)}`);
  }
}

const OBSERVE_LOG_MAX = 600;

function logToolObserve(toolName: string, result: string): void {
  const oneLine = result.replace(/\s+/g, " ").trim();
  const shown =
    oneLine.length > OBSERVE_LOG_MAX
      ? `${oneLine.slice(0, OBSERVE_LOG_MAX)}…`
      : oneLine;
  console.log(`\x1b[90m[OBSERVE]\x1b[0m ${toolName}: ${shown}`);
}

function normalizeToolArgs(
  raw: unknown
): Record<string, unknown> | null {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    return raw as Record<string, unknown>;
  }
  if (typeof raw === "string") {
    try {
      const p = JSON.parse(raw) as unknown;
      if (p && typeof p === "object" && !Array.isArray(p)) {
        return p as Record<string, unknown>;
      }
    } catch {
      return null;
    }
  }
  return null;
}

export function createSession(): ChatCompletionMessageParam[] {
  return [{ role: "system", content: SYSTEM_PROMPT }];
}

function getAgentMaxTokens(): number {
  const raw = process.env.LLM_MAX_TOKENS?.trim();
  if (raw) {
    const n = Number(raw);
    if (Number.isFinite(n)) return Math.max(128, Math.min(Math.round(n), 8192));
  }
  // Groq free tiers can hit TPM limits; smaller completions reduce total tokens per request.
  return isGroqConfigured() ? 700 : 1000;
}

async function qualityGateForOutput(steps: AgentStep[]): Promise<string | null> {
  const dir = inferLatestSiteDirectory(steps);
  if (!dir) {
    return "Clone incomplete: no site directory inferred. You must write `index.html`, `styles.css`, and `main.js` under `output/<site>/` before OUTPUT.";
  }

  const htmlPath = `${dir}/index.html`;
  const cssPath = `${dir}/styles.css`;
  const jsPath = `${dir}/main.js`;

  try {
    // Existence check first: prevents "clone succeeded" when files were never written.
    await Promise.all([
      access(resolveOutputAbsolute(htmlPath)),
      access(resolveOutputAbsolute(cssPath)),
      access(resolveOutputAbsolute(jsPath)),
    ]);

    const [html, css, js] = await Promise.all([
      readFile(resolveOutputAbsolute(htmlPath), "utf8"),
      readFile(resolveOutputAbsolute(cssPath), "utf8"),
      readFile(resolveOutputAbsolute(jsPath), "utf8"),
    ]);

    const issue = validateCloneBundle({ html, css, js });
    if (issue) {
      return `${issue} Rewrite ${htmlPath}, ${cssPath}, and ${jsPath} with richer, production-like content before OUTPUT.`;
    }
    return null;
  } catch {
    return `Clone incomplete: expected ${htmlPath}, ${cssPath}, and ${jsPath} before OUTPUT.`;
  }
}

function inferLatestSiteDirectory(steps: AgentStep[]): string | null {
  let latestDir: string | null = null;

  const WRITE_TOOLS = new Set([
    "write_text_file", "ensure_directory", "open_in_browser",
    "write_scaler_html", "write_scaler_css", "write_scaler_js",
  ]);

  for (const step of steps) {
    if (step.step !== "TOOL" || !step.tool_name) continue;
    if (!WRITE_TOOLS.has(step.tool_name)) continue;
    const args = normalizeToolArgs(step.tool_args);
    const p = typeof args?.path === "string" ? args.path.replace(/\\/g, "/") : "";
    if (!p) continue;

    const normalizedP = p.replace(/^output\//i, "").replace(/^\/+/, "");
    const base = path.posix.basename(normalizedP).toLowerCase();

    if (step.tool_name === "ensure_directory") {
      latestDir = path.posix.normalize(normalizedP);
      continue;
    }

    if (base === "index.html" || base === "styles.css" || base === "main.js") {
      latestDir = path.posix.dirname(normalizedP);
    }
  }

  return latestDir;
}
