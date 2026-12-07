import { mockGenerate } from "./mock";

export const API_URL: string = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");
export const DEFAULT_MOCK: boolean =
  API_URL === "" || import.meta.env.VITE_DEFAULT_MOCK === "true";

// An Error with a message that is safe and clear to show to the user.
export class AgentError extends Error {}

// Returns the model's RAW text. Parsing happens elsewhere (parseToolCall).
export async function askAgent(prompt: string, mock: boolean): Promise<string> {
  if (mock) return mockGenerate(prompt);

  if (API_URL === "") {
    throw new AgentError(
      "No API URL configured. Set VITE_API_URL in your .env file, or turn on Mock mode.",
    );
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
      signal: AbortSignal.timeout(30_000),
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "TimeoutError") {
      throw new AgentError("The agent took longer than 30 seconds to answer. Try again.");
    }
    // fetch throws TypeError for network failures and CORS blocks.
    throw new AgentError(
      `Could not reach the agent at ${API_URL}. Is the server running, and does it allow CORS?`,
    );
  }

  if (!response.ok) {
    throw new AgentError(`The agent returned an error (HTTP ${response.status}).`);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new AgentError("The agent's reply was not valid JSON.");
  }

  const output = (body as { output?: unknown } | null)?.output;
  if (typeof output !== "string") {
    throw new AgentError('The agent\'s reply is missing a string field called "output".');
  }
  return output;
}
