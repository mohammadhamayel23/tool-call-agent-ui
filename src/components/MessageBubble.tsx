import type { Message } from "../types";
import ToolCallView from "./ToolCallView";

interface Props {
  message: Message;
}

export default function MessageBubble({ message }: Props) {
  // Checking `role` narrows the type: inside each branch TypeScript knows the exact shape.
  if (message.role === "user") {
    return <div className="bubble bubble-user">{message.text}</div>;
  }
  return (
    <div className="bubble bubble-agent">
      <ToolCallView result={message.result} />
    </div>
  );
}
