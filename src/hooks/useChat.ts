import { useState } from "react";
import { askAgent, AgentError, DEFAULT_MOCK } from "../api";
import { parseToolCall } from "../parseToolCall";
import type { Message } from "../types";

// All chat state and logic lives here. Components stay free of fetching logic.
export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mock, setMock] = useState<boolean>(DEFAULT_MOCK);

  // Resolves to true if the request succeeded. InputBar uses this to decide
  // whether it may clear the text box: failures keep what the user typed.
  async function send(text: string): Promise<boolean> {
    const prompt = text.trim();
    if (prompt === "" || loading) return false;

    setLoading(true);
    setError(null);
    try {
      const raw = await askAgent(prompt, mock);
      const result = parseToolCall(raw);
      const id = crypto.randomUUID();
      // Functional update: "give me the latest list, I'll return the new one".
      setMessages((prev) => [
        ...prev,
        { id: `${id}-u`, role: "user", text: prompt },
        { id: `${id}-a`, role: "agent", result },
      ]);
      return true;
    } catch (e) {
      setError(
        e instanceof AgentError ? e.message : "Something went wrong. Please try again.",
      );
      return false;
    } finally {
      setLoading(false);
    }
  }

  return { messages, loading, error, mock, setMock, send };
}
