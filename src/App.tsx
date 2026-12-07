import { useState } from "react";
import { useChat } from "./hooks/useChat";
import { strings } from "./strings";
import ChatWindow from "./components/ChatWindow";
import ErrorNotice from "./components/ErrorNotice";
import ExamplePrompts from "./components/ExamplePrompts";
import InputBar from "./components/InputBar";
import LoadingBar from "./components/LoadingBar";

export default function App() {
  const { messages, loading, error, mock, setMock, send, clearError, offline } = useChat();
  // The text box lives here so the example buttons and the Send button share it.
  const [draft, setDraft] = useState("");

  // Editing the text (or picking an example) dismisses the old error.
  function changeDraft(value: string) {
    setDraft(value);
    clearError();
  }

  // Also used by "Try again": the text is still in the box, so it sends it again.
  async function handleSend(): Promise<void> {
    const ok = await send(draft);
    if (ok) setDraft(""); // clear ONLY on success
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1 className="title">{strings.appTitle}</h1>
          <p className="subtitle">{strings.appSubtitle}</p>
        </div>
        <label className="toggle">
          <input
            type="checkbox"
            role="switch"
            className="switch"
            checked={mock}
            onChange={(e) => {
              setMock(e.target.checked);
              clearError();
            }}
          />
          <span>{strings.mockMode}</span>
        </label>
      </header>

      <LoadingBar active={loading} />
      {offline && <p className="notice">{strings.offlineNotice}</p>}

      <ChatWindow messages={messages} />

      <div className="composer">
        <ExamplePrompts examples={strings.examples} onPick={changeDraft} />
        <InputBar
          value={draft}
          onChange={changeDraft}
          onSend={handleSend}
          busy={loading}
          invalid={error !== null}
        />
        {error && (
          <ErrorNotice
            message={error.message}
            onRetry={error.retryable ? handleSend : undefined}
          />
        )}
      </div>
    </div>
  );
}
