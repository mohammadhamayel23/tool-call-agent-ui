interface Props {
  examples: string[];
  disabled: boolean;
  onPick: (text: string) => void;
}

export default function ExamplePrompts({ examples, disabled, onPick }: Props) {
  return (
    <div className="examples" aria-label="Example requests">
      {examples.map((text) => (
        <button
          key={text} // React needs a stable key to track list items
          type="button"
          className="chip"
          disabled={disabled}
          onClick={() => onPick(text)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
