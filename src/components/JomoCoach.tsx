import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Loader2 } from "lucide-react";
import type { AssessmentRecord, JomoDayRecord, JournalEntry } from "../types";

type CoachMode = "filter" | "assessment_advice" | "journal_reflect" | "quick_chat";

interface ChatMsg {
  role: "user" | "assistant";
  text: string;
  fallback?: boolean;
}

export function askJomoCoach(mode: CoachMode, userInput: string) {
  window.dispatchEvent(new CustomEvent("jomo-coach-ask", { detail: { mode, userInput } }));
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function buildContext() {
  const assessments = readJson<AssessmentRecord[]>("fomo_assessments", []);
  const journal = readJson<JournalEntry[]>("fomo_journal", []);
  const jomo = readJson<Record<string, JomoDayRecord>>("fomo_jomo", {});
  const signs = readJson<string[]>("fomo_signs", []);
  const latestAssessment = assessments[assessments.length - 1];
  const latestJournal = journal[journal.length - 1];
  const doneDays = Object.values(jomo).filter((d) => d.done).length;
  return {
    soLanDanhGia: assessments.length,
    ketQuaDanhGiaGanNhat: latestAssessment?.scores ?? null,
    soMucNhatKy: journal.length,
    nhatKyGanNhat: latestJournal
      ? { tinhHuong: latestJournal.situation, camXuc: latestJournal.emotion, hanhVi: latestJournal.behavior, trigger: latestJournal.trigger }
      : null,
    ngayJomoDaHoanThanh: doneDays,
    dauHieuFomoDaChon: signs,
  };
}

const QUICK_CHIPS = [
  "Mình đang sợ bỏ lỡ tin nhóm lớp",
  "Gợi ý việc làm JOMO trong 15 phút",
  "Phân tích kết quả của mình hôm nay",
];

const WELCOME: ChatMsg = {
  role: "assistant",
  text: "Chào bạn! Mình là Rùa JOMO — Người bạn đồng hành tâm lí của bạn trong hành trình bớt sợ bỏ lỡ và tìm lại niềm vui ở hiện tại. Bạn cứ hỏi mình bất cứ điều gì về FOMO/JOMO nhé!",
};

export default function JomoCoach() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<ChatMsg[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pendingRef = useRef<{ mode: CoachMode; userInput: string } | null>(null);

  const send = async (mode: CoachMode, userInput: string) => {
    if (loading || !userInput.trim()) return;
    const text = userInput.trim();
    setMsgs((m) => [...m, { role: "user", text }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/jomo-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, userInput: text, context: buildContext() }),
      });
      const data = (await res.json()) as { reply?: string; isFallback?: boolean };
      setMsgs((m) => [...m, { role: "assistant", text: data.reply ?? WELCOME.text, fallback: data.isFallback }]);
    } catch {
      setMsgs((m) => [
        ...m,
        {
          role: "assistant",
          text: "Ơ, kết nối hơi chậm một chút. Bạn thử lại sau ít phút nhé — hoặc mình gợi ý bạn thử hít thở sâu 3 nhịp rồi quay lại nha! 🌿",
          fallback: true,
        },
      ]);
    }
    setLoading(false);
  };

  // External triggers from SmartFilter / Assessment / Journal
  useEffect(() => {
    const onAsk = (e: Event) => {
      const d = (e as CustomEvent).detail as { mode: CoachMode; userInput: string };
      pendingRef.current = d;
      setOpen(true);
    };
    window.addEventListener("jomo-coach-ask", onAsk);
    return () => window.removeEventListener("jomo-coach-ask", onAsk);
  }, []);

  // Flush pending ask once open (state settled)
  useEffect(() => {
    if (open && pendingRef.current) {
      const d = pendingRef.current;
      pendingRef.current = null;
      send(d.mode, d.userInput);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, loading, open]);

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="fixed bottom-20 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-emerald-200 bg-white shadow-2xl overflow-hidden flex flex-col print:hidden"
            style={{ maxHeight: "min(70vh, 560px)" }}
          >
            <div className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-3 text-white">
              <img src="/logo.png" alt="Rùa JOMO" className="h-8 w-8 rounded-full bg-white/90 object-contain p-0.5" />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm leading-tight">Rùa JOMO</p>
                <p className="text-[10px] text-emerald-50/90 leading-tight">Người bạn đồng hành tâm lí</p>
              </div>
              <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-white/20" aria-label="Đóng">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5 min-h-[180px] bg-emerald-50/40">
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === "user"
                        ? "bg-emerald-500 text-white rounded-br-md"
                        : "bg-white border border-emerald-100 text-slate-700 rounded-bl-md shadow-sm"
                    }`}
                  >
                    {m.text}
                    {m.fallback && (
                      <p className="text-[10px] text-slate-400 mt-1 italic">(Chế độ gợi ý ngoại tuyến)</p>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-emerald-100 rounded-2xl rounded-bl-md px-3.5 py-2.5 shadow-sm">
                    <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
                  </div>
                </div>
              )}
            </div>

            <div className="px-3 pt-2 pb-1 flex gap-1.5 overflow-x-auto">
              {QUICK_CHIPS.map((c) => (
                <button
                  key={c}
                  onClick={() => send("quick_chat", c)}
                  disabled={loading}
                  className="shrink-0 text-[11px] px-2.5 py-1.5 rounded-full bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-colors disabled:opacity-50"
                >
                  {c}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send("quick_chat", input);
              }}
              className="flex items-center gap-2 px-3 py-2.5 border-t border-emerald-100"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Hỏi Rùa JOMO..."
                className="flex-1 min-w-0 rounded-full border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300"
                maxLength={500}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="shrink-0 p-2.5 rounded-full bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-40 transition-colors"
                aria-label="Gửi"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            <p className="px-3 pb-2.5 text-[10px] text-center text-slate-400 leading-tight">
              Trợ lý giáo dục JOMO – không thay thế tư vấn hay chẩn đoán tâm lý.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 h-14 w-14 rounded-full shadow-xl border-2 border-emerald-200 bg-white flex items-center justify-center overflow-hidden print:hidden"
        aria-label="Mở Trợ lý Rùa JOMO"
      >
        {open ? (
          <X className="h-6 w-6 text-emerald-600" />
        ) : (
          <img src="/logo.png" alt="Rùa JOMO" className="h-11 w-11 object-contain" />
        )}
        {!open && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-white" />
          </span>
        )}
      </motion.button>
    </>
  );
}
