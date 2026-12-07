import { strings } from "../strings";

interface Props {
  active: boolean;
}

// A thin line under the header. It keeps its height when idle so the layout doesn't jump.
export default function LoadingBar({ active }: Props) {
  return (
    <div
      className="progress"
      role="progressbar"
      aria-label={strings.loadingLabel}
      aria-busy={active}
      aria-hidden={!active}
    >
      {active && <div className="progress-bar" />}
    </div>
  );
}
