import { useEffect, useRef } from "react";
import { strings } from "../strings";
import type { Message } from "../types";
import MessageBubble from "./MessageBubble";

interface Props {
  messages: Message[];
}

export default function ChatWindow({ messages }: Props) {
  // A ref points at a real DOM element, outside React's render cycle.
  const endRef = useRef<HTMLDivElement>(null);

  // Effect: runs AFTER render whenever the message list changes.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="chat" role="log" aria-live="polite" aria-label={strings.chatLabel}>
      {messages.length === 0 && <p className="empty">{strings.emptyChat}</p>}
      {messages.map((m) => (
        <MessageBubble key={m.id} message={m} />
      ))}
      <div ref={endRef} />
    </div>
  );
}
