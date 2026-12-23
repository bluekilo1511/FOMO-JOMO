import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { sfx } from "../../utils/soundEffects";

const MESSAGES: [string, string][] = [
  ["Bố", "Con học hành sao rồi? Hôm nay có vui không?"],
  ["Mẹ", "Đừng giấu bố mẹ nhé, có chuyện gì cứ kể!"],
  ["Bạn", "Dạ con ổn ạ... con thấy hơi 'tủi' chút thôi, cảm ơn bố mẹ đã nghe con nói 💛"],
];

export default function FamilyChatOverlay({
  open,
  onClose,
  onComplete,
}: {
  open: boolean;
  onClose: () => void;
  onComplete: () => void;
}) {
  const [sent, setSent] = useState(false);

  const finish = () => {
    setSent(true);
    sfx.chime();
    window.setTimeout(() => {
      setSent(false);
      onComplete();
      onClose();
    }, 900);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-teal-900/50 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">🏠</span>
                <p className="text-white font-extrabold text-sm">Phòng khách • Nói chuyện với gia đình</p>
              </div>
              <button onClick={onClose} className="p-1 rounded-full bg-white/20 text-white hover:bg-white/30">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 bg-[#FFF9F0] min-h-[220px]">
              {MESSAGES.map(([name, msg], i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: name === "Bạn" ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.5 }}
                  className={`flex ${name === "Bạn" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-[13px] ${
                    name === "Bạn" ? "bg-teal-500 text-white rounded-br-md" : "bg-white border border-amber-200 text-teal-900 rounded-bl-md"
                  }`}>
                    {name !== "Bạn" && <p className="text-[10px] font-bold text-amber-600 mb-0.5">{name}</p>}
                    {msg}
                  </div>
                </motion.div>
              ))}
              {!sent ? (
                <motion.button
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}
                  onClick={finish}
                  className="w-full mt-2 btn-primary"
                >
                  Gửi lời cảm ơn 💌
                </motion.button>
              ) : (
                <p className="text-center text-sm font-bold text-teal-600 pt-2">Đã gửi! Lòng ấm áp hơn nhiều 💛</p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
