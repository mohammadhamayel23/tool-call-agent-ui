import { describe, expect, it } from "vitest";
import { parseToolCall } from "./parseToolCall";
import { strings } from "./strings";

describe("parseToolCall", () => {
  it("accepts a plain tool call", () => {
    const raw = '{"tool": "chargeLine", "parameters": {"lineId": "9", "amount": 50.0}}';
    const result = parseToolCall(raw);
    expect(result.valid).toBe(true);
    expect(result.error).toBeNull();
    expect(result.toolCall).toEqual({
      tool: "chargeLine",
      parameters: { lineId: "9", amount: 50 },
    });
  });

  it("finds the JSON when the model writes text around it", () => {
    const result = parseToolCall('Sure. {"tool": "checkLineStatus", "parameters": {"lineId": "34"}} Done.');
    expect(result.valid).toBe(true);
    expect(result.toolCall?.tool).toBe("checkLineStatus");
  });

  it("accepts a none answer with a reason", () => {
    const result = parseToolCall('{"tool": "none", "parameters": {"reason": "missing_line_id"}}');
    expect(result.valid).toBe(true);
    expect(result.toolCall?.parameters).toEqual({ reason: "missing_line_id" });
  });

  it("keeps the raw text it was given", () => {
    const raw = "no json here";
    expect(parseToolCall(raw).raw).toBe(raw);
  });

  it("rejects output that is cut off", () => {
    const result = parseToolCall('{"tool": "chargeLine", "parameters": {"lineId": "9"');
    expect(result.valid).toBe(false);
    expect(result.toolCall).toBeNull();
    expect(result.error).toBe(strings.parse.noObject);
  });

  it("rejects text with no JSON at all", () => {
    const result = parseToolCall("I can't help with that.");
    expect(result.valid).toBe(false);
    expect(result.error).toBe(strings.parse.noObject);
  });

  it("rejects JSON with broken syntax", () => {
    const result = parseToolCall('{"tool": chargeLine}');
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/parse/i);
  });

  it("rejects JSON without parameters", () => {
    const result = parseToolCall('{"tool": "chargeLine"}');
    expect(result.valid).toBe(false);
    expect(result.error).toBe(strings.parse.wrongShape);
  });

  it("rejects parameters that are not an object", () => {
    const result = parseToolCall('{"tool": "chargeLine", "parameters": []}');
    expect(result.valid).toBe(false);
    expect(result.error).toBe(strings.parse.wrongShape);
  });

  it("rejects a tool name that is not a string", () => {
    const result = parseToolCall('{"tool": 1, "parameters": {}}');
    expect(result.valid).toBe(false);
    expect(result.error).toBe(strings.parse.wrongShape);
  });
});
