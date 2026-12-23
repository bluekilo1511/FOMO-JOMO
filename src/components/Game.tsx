import RpgGame from "./game/RpgGame";
import type { TabId } from "../types";

export default function Game({
  onNavigate,
  onGoJomoDay,
}: {
  onNavigate: (t: TabId) => void;
  onGoJomoDay?: (day: number) => void;
}) {
  return (
    <div id="cozy-game">
      <RpgGame onNavigate={onNavigate} onGoJomoDay={onGoJomoDay} />
    </div>
  );
}
