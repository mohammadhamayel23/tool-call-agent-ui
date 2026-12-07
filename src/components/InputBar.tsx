import type { FormEvent } from "react";

interface Props {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled: boolean;
}

// A "controlled" input: React state is the single source of truth for the text.
export default function InputBar({ value, onChange, onSend, disabled }: Props) {
  function handleSubmit(e: FormEvent) {
    e.preventDefault(); // stop the browser's default page reload on submit
    onSend();
  }

  return (
    <form className="input-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. Charge 50 to line 9"
        aria-label="Your request"
        disabled={disabled}
        autoComplete="off"
      />
      <button type="submit" disabled={disabled || value.trim() === ""}>
        {disabled ? "Thinking…" : "Send"}
      </button>
    </form>
  );
}
