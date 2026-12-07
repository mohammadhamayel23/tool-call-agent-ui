import type { ParsedOutput, ToolCall } from "./types";

// Finds the first complete {...} block in text by counting braces.
// Models sometimes wrap JSON in extra words, so we don't assume the whole string is JSON.
// (Naive on purpose: it ignores braces inside strings. Fine for this tool schema.)
function extractJsonObject(text: string): string | null {
  const start = text.indexOf("{");
  if (start === -1) return null;
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}") {
      depth--;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return null; // opened but never closed: truncated output
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Type guard: if this returns true, TypeScript treats `value` as a ToolCall.
function isToolCall(value: unknown): value is ToolCall {
  return (
    isRecord(value) &&
    typeof value.tool === "string" &&
    isRecord(value.parameters)
  );
}

export function parseToolCall(raw: string): ParsedOutput {
  const fail = (error: string): ParsedOutput => ({
    raw,
    valid: false,
    toolCall: null,
    error,
  });

  const jsonText = extractJsonObject(raw);
  if (jsonText === null) return fail("No complete JSON object found in the output.");

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch (e) {
    return fail(`JSON.parse failed: ${e instanceof Error ? e.message : String(e)}`);
  }

  if (!isToolCall(parsed)) {
    return fail('JSON is valid but is missing a string "tool" or an object "parameters".');
  }

  return { raw, valid: true, toolCall: parsed, error: null };
}
