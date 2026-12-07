import { useState } from "react";
import { useChat } from "./hooks/useChat";
import ChatWindow from "./components/ChatWindow";
import ExamplePrompts from "./components/ExamplePrompts";
import InputBar from "./components/InputBar";

const EXAMPLES = [
  "Charge 50 to line 9",
  "What's the status of line 34?",
  "Emergency stop line 112",
  "Check the status of my line", // no line id: the agent should decline
];

export default function App() {
  const { messages, loading, error, mock, setMock, send } = useChat();
  // Clicking an example fills the input box (it doesn't send), so you can edit first.
  const [draft, setDraft] = useState("");

  async function handleSend(): Promise<void> {
    const ok = await send(draft);
    if (ok) setDraft(""); // clear ONLY on success
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Tool-Call Agent</h1>
          <p className="subtitle">Plain English in, JSON tool call out</p>
        </div>
        <label className="toggle">
          <input
            type="checkbox"
            checked={mock}
            onChange={(e) => setMock(e.target.checked)}
          />
          <span>Mock mode</span>
        </label>
      </header>

      <ChatWindow messages={messages} loading={loading} />

      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}

      <ExamplePrompts examples={EXAMPLES} disabled={loading} onPick={setDraft} />
      <InputBar
        value={draft}
        onChange={setDraft}
        onSend={handleSend}
        disabled={loading}
      />
    </div>
  );
}
