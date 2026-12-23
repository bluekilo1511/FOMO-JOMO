import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Wind } from "lucide-react";
import { sfx } from "../../utils/soundEffects";

// Press-and-hold breathing orb: Hít vào → Giữ → Thở ra (~3.2s)
export default function BreathOrb({ onDone, label = "Giữ để hít thở sâu" }: { onDone: () => void; label?: string }) {
  const [phase, setPhase] = useState<0 | 1 | 2>(0);
  const [holding, setHolding] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const start = () => {
    if (holding) return;
    setHolding(true);
    sfx.breathe();
    setPhase(1);
    timers.current.push(window.setTimeout(() => setPhase(2), 1600));
    timers.current.push(
      window.setTimeout(() => {
        setHolding(false);
        setPhase(0);
        onDone();
      }, 3200)
    );
  };

  const text =
    phase === 0
      ? label
      : phase === 1
        ? holding
          ? "Hít vào... Giữ..."
          : "Hít vào..."
        : "Thở ra...";

  return (
    <motion.button
      onPointerDown={start}
      whileTap={{ scale: 0.94 }}
      className={`rounded-full px-6 py-3.5 font-extrabold text-sm shadow-xl border-4 transition-colors ${
        phase === 0
          ? "bg-gradient-to-r from-teal-500 to-emerald-500 text-white border-teal-300"
          : "bg-gradient-to-r from-indigo-500 to-purple-500 text-white border-indigo-300"
      }`}
    >
      <span className="flex items-center gap-2">
        <Wind className="w-4 h-4" /> {text}
      </span>
    </motion.button>
  );
}
