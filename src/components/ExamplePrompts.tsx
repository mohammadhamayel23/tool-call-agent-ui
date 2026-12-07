import { strings } from "../strings";

interface Props {
  examples: readonly string[];
  onPick: (text: string) => void;
}

export default function ExamplePrompts({ examples, onPick }: Props) {
  return (
    <div className="examples" role="group" aria-label={strings.examplesLabel}>
      {examples.map((text) => (
        <button
          key={text} // React needs a stable key to track list items
          type="button"
          className="chip"
          onClick={() => onPick(text)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
