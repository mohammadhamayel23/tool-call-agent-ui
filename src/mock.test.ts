import { describe, expect, it } from "vitest";
import { mockGenerate } from "./mock";
import { parseToolCall } from "./parseToolCall";
import { strings } from "./strings";

// Delay of 0 skips the fake network wait.
async function ask(prompt: string) {
  return parseToolCall(await mockGenerate(prompt, 0));
}

describe("mockGenerate", () => {
  it("charges a line", async () => {
    const result = await ask("Charge 50 to line 9");
    expect(result.toolCall).toEqual({
      tool: "chargeLine",
      parameters: { lineId: "9", amount: 50 },
    });
  });

  it("checks a line's status", async () => {
    const result = await ask("What's the status of line 34?");
    expect(result.toolCall).toEqual({
      tool: "checkLineStatus",
      parameters: { lineId: "34" },
    });
  });

  it("stops a line", async () => {
    const result = await ask("Emergency stop line 112");
    expect(result.toolCall).toEqual({
      tool: "emergencyStop",
      parameters: { lineId: "112" },
    });
  });

  it("declines when the line ID is missing", async () => {
    const result = await ask("Check the status of my line");
    expect(result.toolCall).toEqual({
      tool: "none",
      parameters: { reason: "missing_line_id" },
    });
  });

  it("declines a charge with no amount", async () => {
    const result = await ask("Charge line 9");
    expect(result.toolCall).toEqual({
      tool: "none",
      parameters: { reason: "missing_amount" },
    });
  });

  it("declines requests it doesn't support", async () => {
    const result = await ask("hello");
    expect(result.toolCall).toEqual({
      tool: "none",
      parameters: { reason: "unsupported_request" },
    });
  });

  it("returns cut-off text for the word broken", async () => {
    const result = await ask("broken");
    expect(result.valid).toBe(false);
  });

  it("gives a valid result for every example prompt", async () => {
    for (const example of strings.examples) {
      const result = await ask(example);
      expect(result.valid).toBe(true);
    }
  });
});
