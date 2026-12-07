// Fake "model" for demos. Returns RAW TEXT, exactly like the real server would,
// so the same parser and UI handle both. Rules are intentionally simple.

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function findLineId(prompt: string): string | null {
  // "line 34", "line #34", "number 34", or any standalone 1-6 digit number after "line"
  const m = prompt.match(/line\s*(?:id|number|no\.?)?\s*#?\s*(\d{1,6})/i);
  return m ? m[1] : null;
}

function findAmount(prompt: string, lineId: string | null): number | null {
  // Look for a number that is NOT the line id.
  const numbers = [...prompt.matchAll(/\d+(?:\.\d+)?/g)].map((m) => m[0]);
  const candidate = numbers.find((n) => n !== lineId);
  return candidate !== undefined ? Number(candidate) : null;
}

export async function mockGenerate(prompt: string): Promise<string> {
  await wait(600 + Math.random() * 600); // feel like a real network call

  const text = prompt.toLowerCase();
  const lineId = findLineId(prompt);

  // Demo trick: type "broken" to see the red "Invalid JSON" badge.
  if (text.includes("broken")) {
    return '{"tool": "chargeLine", "parameters": {"lineId": "9", "amount": 50.0';
  }

  const wantsStop = /(emergency|stop|cut off|block|suspend)/.test(text);
  const wantsCharge = /(charge|top.?up|recharge|add .*(credit|balance))/.test(text);
  const wantsStatus = /(status|check|state|is .* active)/.test(text);

  if (!wantsStop && !wantsCharge && !wantsStatus) {
    return JSON.stringify({ tool: "none", parameters: { reason: "unsupported_request" } });
  }
  if (lineId === null) {
    return JSON.stringify({ tool: "none", parameters: { reason: "missing_line_id" } });
  }
  if (wantsStop) {
    return JSON.stringify({ tool: "emergencyStop", parameters: { lineId } });
  }
  if (wantsCharge) {
    const amount = findAmount(prompt, lineId);
    if (amount === null) {
      return JSON.stringify({ tool: "none", parameters: { reason: "missing_amount" } });
    }
    return JSON.stringify({ tool: "chargeLine", parameters: { lineId, amount } });
  }
  return JSON.stringify({ tool: "checkLineStatus", parameters: { lineId } });
}
