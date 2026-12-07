import { useEffect, useRef } from "react";
import type { Message } from "../types";
import MessageBubble from "./MessageBubble";

interface Props {
  messages: Message[];
  loading: boolean;
}

export default function ChatWindow({ messages, loading }: Props) {
  // A ref points at a real DOM element, outside React's render cycle.
  const endRef = useRef<HTMLDivElement>(null);

  // Effect: runs AFTER render whenever messages or loading change.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  return (
    <div className="chat" role="log" aria-live="polite">
      {messages.length === 0 && !loading && (
        <p className="empty">
          Type a request below, or tap an example. Try “broken” to see an invalid reply.
        </p>
      )}
      {messages.map((m) => (
        <MessageBubble key={m.id} message={m} />
      ))}
      {loading && <div className="bubble bubble-agent typing">Agent is thinking…</div>}
      <div ref={endRef} />
    </div>
  );
}
