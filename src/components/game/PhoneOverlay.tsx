import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { X, BellOff, Heart, MessageCircle, Send, RefreshCw, Moon, Battery, Signal, Wifi } from "lucide-react";

export type PhoneMode = "chat" | "feed" | "video" | null;

interface Props {
  mode: PhoneMode;
  onClose: () => void;
  dnd?: boolean;
  onDndChange?: (v: boolean) => void;
  onPeek?: () => void; // ch1: open-and-scroll drains
  onRefresh?: () => void; // ch2: obsessive refresh
  onWatchMore?: () => void; // ch3: watch another clip
  onSleep?: () => void; // ch3: power off & sleep
  clockLabel?: string;
}

const CHAT_MSGS = [
  ["Minh", "ê vào xem drama lớp bên nhanh, không lại tối cổ giờ!"],
  ["Hà", "có nha, 7h sáng mai"],
  ["Tuấn", "cả nhóm đang onl, thiếu mỗi cậu đấy!"],
  ["Lan", "ai xem story t đi trà sữa chưa, không rủ mn à 😤"],
  ["Minh", "đi rồi đi rồi, quán cũ á"],
  ["Hà", "trend mới hot vl, ai quay chưa?"],
  ["Tuấn", "clip mới đăng kìa, meme vl"],
  ["Lan", "mai nhớ mang bài tập nha"],
  ["Minh", "ê sao cậu không rep, bị cl à?"],
  ["Hà", "t bận học bài r"],
  ["Tuấn", "học cái gì chứ lướt đi 😂"],
  ["Lan", "thôi đi ngủ sớm đi mn ơi, mai dậy sớm"],
];

export default function PhoneOverlay({ mode, onClose, dnd = false, onDndChange, onPeek, onRefresh, onWatchMore, onSleep, clockLabel }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [likes, setLikes] = useState<Record<number, number>>({ 0: 128, 1: 342 });
  const [countdown, setCountdown] = useState(3);
  const [powerHold, setPowerHold] = useState(0);
  const holdTimer = useRef<number | null>(null);

  // auto-scroll chat
  useEffect(() => {
    if (mode === "chat" && scrollRef.current) {
      const t = setInterval(() => {
        const el = scrollRef.current;
        if (el) el.scrollTop = el.scrollHeight;
      }, 800);
      return () => clearInterval(t);
    }
  }, [mode]);

  // countdown ring for video mode
  useEffect(() => {
    if (mode !== "video") return;
    const t = setInterval(() => {
      setCountdown((c) => (c <= 1 ? 3 : c - 1));
    }, 2000);
    return () => clearInterval(t);
  }, [mode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!mode) return null;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-teal-900/50 backdrop-blur-sm p-0 sm:p-6"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-[#1E1B2E] w-[92vw] max-w-[360px] h-[85dvh] sm:h-[640px] rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden shadow-2xl border-[6px] border-[#2A2740] relative flex flex-col"
        initial={{ y: "100%", rotate: 2 }}
        animate={{ y: 0, rotate: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* status bar */}
        <div className="flex items-center justify-between px-5 pt-3 pb-1 text-white/80 text-[11px] font-semibold">
          <span>{clockLabel ?? "16:30"}</span>
          <div className="flex items-center gap-1.5">
            <Signal className="w-3 h-3" /><Wifi className="w-3 h-3" /><Battery className="w-4 h-4" />
          </div>
        </div>

        {/* header */}
        <div className="flex items-center justify-between px-4 pb-2 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold">L</div>
            <div>
              <p className="text-white text-sm font-bold leading-none">
                {mode === "chat" ? "Lớp 7A" : mode === "feed" ? "Bảng tin" : "Video ngắn"}
              </p>
              <p className="text-white/50 text-[10px]">
                {mode === "chat" ? `${CHAT_MSGS.length * 4}+ tin nhắn` : mode === "feed" ? "Bạn bè vừa đăng" : "Đang phát"}
              </p>
            </div>
          </div>
          {mode === "chat" && (
            <button
              onClick={() => onDndChange?.(!dnd)}
              className={`flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-full transition ${
                dnd ? "bg-teal-500 text-white" : "bg-white/10 text-white/70"
              }`}
            >
              <BellOff className="w-3.5 h-3.5" /> {dnd ? "Đang im lặng 🔕" : "Tắt thông báo"}
            </button>
          )}
          <button onClick={onClose} className="p-1.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ===== CHAT MODE ===== */}
        {mode === "chat" && (
          <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto p-4 space-y-2.5 bg-[#23203A]">
            {CHAT_MSGS.map(([name, msg], i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${name === "Bạn" ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-[13px] ${
                  name === "Bạn" ? "bg-teal-500 text-white rounded-br-md" : "bg-white/10 text-white/90 rounded-bl-md"
                }`}>
                  {name !== "Bạn" && <p className="text-[10px] font-bold text-teal-300 mb-0.5">{name}</p>}
                  {msg}
                </div>
              </motion.div>
            ))}
            <div className="flex justify-center pt-2">
              <button
                onClick={onPeek}
                className="text-[11px] font-bold text-amber-300 bg-amber-400/10 border border-amber-400/30 rounded-full px-4 py-1.5 hover:bg-amber-400/20 transition"
              >
                📱 Mở xem thử 1 tí...
              </button>
            </div>
          </div>
        )}

        {/* ===== FEED MODE ===== */}
        {mode === "feed" && (
          <div className="flex-1 min-h-0 overflow-y-auto bg-[#23203A] p-3 space-y-3">
            {/* Post 1: friend hanging out */}
            <div className="bg-white/5 rounded-2xl overflow-hidden">
              <div className="h-36 bg-gradient-to-br from-pink-300 via-purple-300 to-indigo-400 flex items-center justify-center relative">
                <div className="text-center">
                  <p className="text-4xl">🧋</p>
                  <p className="text-white/90 text-xs font-bold mt-1">Trà sữa cùng nhóm bạn thân 💕</p>
                </div>
              </div>
              <div className="p-3">
                <p className="text-white/85 text-[13px] font-semibold">Lan Anh</p>
                <p className="text-white/60 text-[11px] mb-2">2 giờ trước • Quận 1</p>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setLikes((l) => ({ ...l, 0: l[0] + 1 }))}
                    className="flex items-center gap-1.5 text-white/70 text-xs hover:text-rose-400 transition"
                  >
                    <Heart className={`w-4 h-4 ${likes[0] > 128 ? "fill-rose-400 text-rose-400" : ""}`} /> {likes[0]}
                  </button>
                  <span className="flex items-center gap-1.5 text-white/70 text-xs"><MessageCircle className="w-4 h-4" /> 24</span>
                  <span className="flex items-center gap-1.5 text-white/70 text-xs"><Send className="w-4 h-4" /> 3</span>
                </div>
              </div>
            </div>

            {/* Post 2: perfect grades */}
            <div className="bg-white/5 rounded-2xl overflow-hidden">
              <div className="h-36 bg-gradient-to-br from-amber-200 via-emerald-200 to-teal-300 flex items-center justify-center">
                <div className="text-center bg-white/80 rounded-xl px-4 py-2">
                  <p className="text-3xl font-extrabold text-teal-800">9.8</p>
                  <p className="text-[10px] font-bold text-teal-600">ĐIỂM TOÁN HỌC KỲ NÀY ✨</p>
                </div>
              </div>
              <div className="p-3">
                <p className="text-white/85 text-[13px] font-semibold">Minh Khoa</p>
                <p className="text-white/60 text-[11px] mb-2">5 giờ trước</p>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setLikes((l) => ({ ...l, 1: l[1] + 1 }))}
                    className="flex items-center gap-1.5 text-white/70 text-xs hover:text-rose-400 transition"
                  >
                    <Heart className={`w-4 h-4 ${likes[1] > 342 ? "fill-rose-400 text-rose-400" : ""}`} /> {likes[1]}
                  </button>
                  <span className="flex items-center gap-1.5 text-white/70 text-xs"><MessageCircle className="w-4 h-4" /> 56</span>
                </div>
              </div>
            </div>

            <button
              onClick={onRefresh}
              className="w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white/80 text-xs font-bold py-2.5 rounded-xl transition"
            >
              <RefreshCw className="w-4 h-4" /> Làm mới feed (xem thêm...)
            </button>
          </div>
        )}

        {/* ===== VIDEO MODE ===== */}
        {mode === "video" && (
          <div className="flex-1 min-h-0 relative bg-black overflow-hidden">
            {/* fake looping video */}
            <div className="absolute inset-0 bg-gradient-to-b from-purple-900 via-pink-800 to-orange-700">
              <motion.div
                className="absolute text-7xl"
                animate={{ y: [0, -30, 0], rotate: [0, 8, -8, 0] }}
                transition={{ duration: 2.5, repeat: Infinity }}
                style={{ left: "20%", top: "30%" }}
              >
                🐱
              </motion.div>
              <motion.div
                className="absolute text-5xl"
                animate={{ x: [0, 25, 0], rotate: [0, -10, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity, delay: 0.4 }}
                style={{ right: "22%", top: "45%" }}
              >
                🎵
              </motion.div>
              <motion.div
                className="absolute text-4xl"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                style={{ left: "45%", bottom: "25%" }}
              >
                ✨
              </motion.div>
            </div>

            {/* autoplay countdown */}
            <div className="absolute top-4 right-4 bg-black/60 rounded-full px-3 py-1.5 text-white text-[11px] font-bold flex items-center gap-2">
              <svg width="18" height="18" viewBox="0 0 36 36" className="-rotate-90">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="#F472B6" strokeWidth="3"
                  strokeDasharray={`${(countdown / 3) * 100} 100`} strokeLinecap="round" />
              </svg>
              Video tiếp theo sau {countdown}...
            </div>

            {/* bottom controls */}
            <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/80 to-transparent space-y-3">
              <button
                onClick={onWatchMore}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-extrabold text-sm shadow-lg animate-pulse"
              >
                ▶ Xem thêm 1 clip nữa thôi!
              </button>
              <button
                onClick={onSleep}
                className="w-full py-3 rounded-2xl bg-white/15 backdrop-blur text-white/90 font-bold text-sm border border-white/20 hover:bg-white/25 transition flex items-center justify-center gap-2"
              >
                <Moon className="w-4 h-4" /> Đặt máy lên đế sạc & Đi ngủ
              </button>
              {/* hold-to-power-off */}
              <div className="pt-1">
                <p className="text-white/50 text-[10px] text-center mb-1.5">Giữ để tắt màn hình (sức mạnh ý chí!)</p>
                <button
                  onPointerDown={() => {
                    setPowerHold(0);
                    holdTimer.current = window.setInterval(() => {
                      setPowerHold((h) => {
                        if (h >= 100) {
                          if (holdTimer.current) clearInterval(holdTimer.current);
                          onSleep?.();
                          return 100;
                        }
                        return h + 4;
                      });
                    }, 80);
                  }}
                  onPointerUp={() => { if (holdTimer.current) clearInterval(holdTimer.current); setPowerHold(0); }}
                  onPointerLeave={() => { if (holdTimer.current) clearInterval(holdTimer.current); setPowerHold(0); }}
                  className="w-full py-2.5 rounded-xl bg-white/10 text-white/70 text-xs font-bold relative overflow-hidden"
                >
                  <span
                    className="absolute inset-y-0 left-0 bg-teal-500/60 transition-[width]"
                    style={{ width: `${powerHold}%` }}
                  />
                  <span className="relative">Giữ 2 giây để tắt màn hình</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* home indicator */}
        <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-24 h-1 rounded-full bg-white/30" />
      </motion.div>
    </motion.div>
  );
}
