import { strings } from "../strings";
import type { ParsedOutput } from "../types";

interface Props {
  result: ParsedOutput;
}

function formatValue(value: unknown): string {
  return typeof value === "string" ? value : JSON.stringify(value);
}

export default function ToolCallView({ result }: Props) {
  const { valid, toolCall, raw, error } = result;

  return (
    <div className="toolcall">
      <span className={valid ? "badge badge-ok" : "badge badge-bad"}>
        {valid ? strings.validJson : strings.invalidJson}
      </span>

      {/* Valid: pretty-print the parsed object. Invalid: show exactly what the model said. */}
      <pre className="code">
        {valid && toolCall ? JSON.stringify(toolCall, null, 2) : raw}
      </pre>

      {valid && toolCall && (
        <table className="params">
          <tbody>
            <tr>
              <th scope="row">{strings.toolRow}</th>
              <td>{toolCall.tool}</td>
            </tr>
            {Object.entries(toolCall.parameters).map(([key, value]) => (
              <tr key={key}>
                <th scope="row">{key}</th>
                <td>{formatValue(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {valid && toolCall?.tool === "none" && <p className="note">{strings.declinedNote}</p>}
      {!valid && error && <p className="note note-bad">{error}</p>}
    </div>
  );
}
