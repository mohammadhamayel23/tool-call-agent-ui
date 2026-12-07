// The tools your fine-tuned model knows about (from the tool-call-agent README).
export type KnownTool = "chargeLine" | "checkLineStatus" | "emergencyStop" | "none";

// What the model is supposed to output: {"tool": "...", "parameters": {...}}
export interface ToolCall {
  tool: string; // string (not KnownTool): the model might invent a tool name
  parameters: Record<string, unknown>;
}

// The result of trying to understand raw model text.
// `toolCall` is only present when `valid` is true.
export interface ParsedOutput {
  raw: string;
  valid: boolean;
  toolCall: ToolCall | null;
  error: string | null;
}

// A discriminated union: the `role` field tells TypeScript which shape it is.
export interface UserMessage {
  id: string;
  role: "user";
  text: string;
}

export interface AgentMessage {
  id: string;
  role: "agent";
  result: ParsedOutput;
}

export type Message = UserMessage | AgentMessage;
