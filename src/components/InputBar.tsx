import type { FormEvent } from "react";
import { strings } from "../strings";

interface Props {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  busy: boolean;
  invalid: boolean;
}

// A "controlled" input: React state is the single source of truth for the text.
// The send arrow sits inside the field. It has no visible text, so aria-label names it.
export default function InputBar({ value, onChange, onSend, busy, invalid }: Props) {
  function handleSubmit(e: FormEvent) {
    e.preventDefault(); // stop the browser's default page reload on submit
    onSend();
  }

  const label = busy ? strings.sending : strings.send;

  return (
    <form className={invalid ? "input-bar is-invalid" : "input-bar"} onSubmit={handleSubmit}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={strings.inputPlaceholder}
        aria-label={strings.inputLabel}
        aria-invalid={invalid}
        autoComplete="off"
      />
      <button
        type="submit"
        className="send-button"
        aria-label={label}
        title={label}
        aria-busy={busy}
      >
        {/* Enter-key arrow */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="9 10 4 15 9 20" />
          <path d="M20 4v7a4 4 0 0 1-4 4H4" />
        </svg>
      </button>
    </form>
  );
}
