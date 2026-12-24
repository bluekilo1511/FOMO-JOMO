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
    <div id="cozy-game" className="space-y-4">
      <div className="text-center">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Thoát Bẫy 23:59</h1>
        <p className="text-sm text-slate-500 mt-1">Sống thử một buổi tối của học sinh THCS để tự nhận diện bẫy FOMO</p>
      </div>
      <RpgGame onNavigate={onNavigate} onGoJomoDay={onGoJomoDay} />
    </div>
  );
}
