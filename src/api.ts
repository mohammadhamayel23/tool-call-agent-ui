import { mockGenerate } from "./mock";
import { strings } from "./strings";

const REQUEST_TIMEOUT_MS = 30_000;

export const API_URL: string = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");
export const DEFAULT_MOCK: boolean =
  API_URL === "" || import.meta.env.VITE_DEFAULT_MOCK === "true";

// An Error with a message that is safe and clear to show to the user.
export class AgentError extends Error {}

// Returns the model's RAW text. Parsing happens elsewhere (parseToolCall).
export async function askAgent(prompt: string, mock: boolean): Promise<string> {
  if (mock) return mockGenerate(prompt);

  if (API_URL === "") throw new AgentError(strings.errors.noApiUrl);

  let response: Response;
  try {
    response = await fetch(`${API_URL}/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "TimeoutError") {
      throw new AgentError(strings.errors.timeout);
    }
    // fetch throws TypeError for network failures and CORS blocks.
    throw new AgentError(strings.errors.unreachable(API_URL));
  }

  if (!response.ok) throw new AgentError(strings.errors.http(response.status));

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new AgentError(strings.errors.badBody);
  }

  const output = (body as { output?: unknown } | null)?.output;
  if (typeof output !== "string") throw new AgentError(strings.errors.missingOutput);
  return output;
}
