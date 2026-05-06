export type AgentStep = {
  step: "START" | "THINK" | "TOOL" | "OBSERVE" | "OUTPUT";
  content?: unknown;
  tool_name?: string;
  tool_args?: unknown;
};

export function parseAgentStep(raw: string): AgentStep {
  const trimmed = raw.trim();
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const jsonStr = fence ? fence[1].trim() : trimmed;
  const parsed = JSON.parse(jsonStr) as AgentStep;
  if (
    !parsed ||
    typeof parsed !== "object" ||
    !["START", "THINK", "TOOL", "OBSERVE", "OUTPUT"].includes(parsed.step)
  ) {
    throw new Error("Invalid agent step shape");
  }
  return parsed;
}
