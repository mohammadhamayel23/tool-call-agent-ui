import { strings } from "../strings";

interface Props {
  message: string;
  // When given, a "Try again" link-style button appears.
  onRetry?: () => void;
}

export default function ErrorNotice({ message, onRetry }: Props) {
  return (
    <div className="error" role="alert">
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="link-button" onClick={onRetry}>
          {strings.retry}
        </button>
      )}
    </div>
  );
}
