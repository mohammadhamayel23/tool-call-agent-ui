import { useState } from "react";
import { askAgent, AgentError, DEFAULT_MOCK } from "../api";
import { parseToolCall } from "../parseToolCall";
import { strings } from "../strings";
import type { Message } from "../types";
import { useOnline } from "./useOnline";

export interface ChatError {
  message: string;
  // True when sending the same text again could work (so we show "Try again").
  retryable: boolean;
}

// All chat state and logic lives here. Components stay free of fetching logic.
export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ChatError | null>(null);
  const [mock, setMock] = useState<boolean>(DEFAULT_MOCK);
  const online = useOnline();

  // Mock mode needs no network, so being offline only matters for the real agent.
  const offline = !mock && !online;

  function clearError() {
    setError(null);
  }

  // Resolves to true if the request succeeded. The caller clears the text box
  // only on true: failures keep what the user typed.
  async function send(text: string): Promise<boolean> {
    if (loading) return false;

    const prompt = text.trim();
    if (prompt === "") {
      setError({ message: strings.errors.emptyInput, retryable: false });
      return false;
    }
    if (offline) {
      setError({ message: strings.errors.offline, retryable: true });
      return false;
    }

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
      setError({
        message: e instanceof AgentError ? e.message : strings.errors.unknown,
        retryable: true,
      });
      return false;
    } finally {
      setLoading(false);
    }
  }

  return { messages, loading, error, mock, setMock, send, clearError, offline };
}
