import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Volume2, VolumeX, SkipForward, RotateCcw, BookOpen, ClipboardCheck,
  Gamepad2, Moon, Lightbulb, Wind,
} from "lucide-react";
import CozyRoomScene, { type PhoneVisual, type PlantStage, type TimePhase } from "./CozyRoomScene";
import type { MascotExpr } from "./MascotCharacter";
import PhoneOverlay, { type PhoneMode } from "./PhoneOverlay";
import { sfx, setMuted } from "../../utils/soundEffects";
import type { TabId, JournalEntry } from "../../types";
import { JOMO_DAYS } from "../../data/jomo";

type Chapter = "ch1" | "ch2" | "ch3" | "epilogue";

interface Bubble { id: number; x: number; y: number; text: string }
interface FloatText { id: number; x: number; y: number; text: string }
interface Thought { id: number; x: number; y: number; text: string; popped: boolean }

const CH1_BUBBLES = [
  "🔔 Nhóm lớp: 48 tin nhắn mới!",
  "📸 Bạn A vừa đăng story mới",
  "🔥 Trend mới đang hot!",
  "💬 'Cả nhóm đang onl, thiếu mỗi cậu!'",
  "👀 'Ê vào xem drama lớp bên nhanh!'",
  "🎮 Bạn B đang chơi game",
];

const CHAPTER_META: Record<Chapter, { label: string; clock: string; phase: TimePhase }> = {
  ch1: { label: "Chương 1 • Cơn bão thông báo", clock: "16:30", phase: "afternoon" },
  ch2: { label: "Chương 2 • Ánh nhìn so sánh", clock: "19:30", phase: "twilight" },
  ch3: { label: "Chương 3 • Hố đen video ngắn", clock: "23:15", phase: "night" },
  epilogue: { label: "Sáng hôm sau • Chương kết", clock: "07:00", phase: "morning" },
};

const clamp = (v: number) => Math.max(0, Math.min(100, v));

const CHAPTER_INTROS: Partial<Record<Chapter, { text: string; hint: { left: string; top: string } | null }>> = {
  ch1: {
    text: "Chiều nay mình cần làm xong bài Toán, nhưng điện thoại cứ rung hoài... Bấm vào cuốn vở để học giúp mình nhé!",
    hint: { left: "43%", top: "70%" },
  },
  ch2: {
    text: "Tối rồi, lướt mạng thấy bạn bè vui quá... mình thấy hơi 'tủi' nhỉ. Giữ nút hít thở để bình tĩnh lại nào!",
    hint: null,
  },
  ch3: {
    text: "Đã khuya rồi mà vẫn muốn xem thêm clip... Thử đặt máy xuống và đi ngủ sớm nhé, sáng mai mình sẽ khỏe hơn!",
    hint: { left: "65%", top: "68%" },
  },
};

export default function CozyGame({ onNavigate, onGoJomoDay }: { onNavigate: (t: TabId) => void; onGoJomoDay?: (day: number) => void }) {
  const [chapter, setChapter] = useState<Chapter>("ch1");
  const [clock, setClock] = useState("16:30");
  const [focus, setFocus] = useState(0);
  const [peace, setPeace] = useState(50);
  const [energy, setEnergy] = useState(90);
  const [stickers, setStickers] = useState<string[]>([]);
  const [mascotExpr, setMascotExpr] = useState<MascotExpr>("focused");
  const [lampOn, setLampOn] = useState(true);
  const [phoneVisual, setPhoneVisual] = useState<PhoneVisual>("faceup");
  const [phoneOpen, setPhoneOpen] = useState<PhoneMode>(null);
  const [dnd, setDnd] = useState(false);
  const [muted, setMutedState] = useState(false);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [floats, setFloats] = useState<FloatText[]>([]);
  const [thoughts, setThoughts] = useState<Thought[]>([
    { id: 1, x: 30, y: 24, text: "Sao không rủ mình?", popped: false },
    { id: 2, x: 62, y: 20, text: "Mình kém hơn bạn ấy...", popped: false },
    { id: 3, x: 50, y: 12, text: "Phải xem thêm đã!", popped: false },
  ]);
  const [breathDone, setBreathDone] = useState(false);
  const [roomActionDone, setRoomActionDone] = useState(false);
  const [powerOffDone, setPowerOffDone] = useState(false);
  const [needLamp, setNeedLamp] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [events, setEvents] = useState<string[]>([]);
  const [refreshCount, setRefreshCount] = useState(0);
  const [videoCount, setVideoCount] = useState(0);
  const [peekCount, setPeekCount] = useState(0);
  const [introDone, setIntroDone] = useState<Chapter | null>(null);
  const [filterTip, setFilterTip] = useState(false);
  const [filterTipUsed, setFilterTipUsed] = useState(false);
  const [familyChat, setFamilyChat] = useState(false);
  const [savedToJournal, setSavedToJournal] = useState(false);

  const idRef = useRef(0);
  const nextId = () => ++idRef.current;
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3500);
  }, []);

  const toggleMute = () => {
    const m = !muted;
    setMutedState(m);
    setMuted(m);
  };

  const plantStage: PlantStage = peace >= 80 ? 3 : peace >= 55 ? 2 : peace >= 30 ? 1 : 0;

  const fireConfetti = useCallback(() => {
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.7 }, colors: ["#45B897", "#F59E0B", "#8B5CF6", "#F472B6"] });
  }, []);

  const addSticker = useCallback((id: string, label: string, msg: string) => {
    setStickers((prev) => (prev.includes(id) ? prev : [...prev, id]));
    sfx.levelUp();
    fireConfetti();
    showToast(`🏆 Mở khóa Sticker: ${label}`);
    setEvents((e) => [...e, `Mở khóa sticker "${label}"`]);
    void msg;
  }, [fireConfetti, showToast]);

  /* ============ CH1: notification storm ============ */
  useEffect(() => {
    if (chapter !== "ch1") return;
    const spawn = window.setInterval(() => {
      if (dnd) return;
      const b: Bubble = {
        id: nextId(),
        x: 12 + Math.random() * 60,
        y: 14 + Math.random() * 26,
        text: CH1_BUBBLES[Math.floor(Math.random() * CH1_BUBBLES.length)],
      };
      setBubbles((prev) => [...prev.slice(-7), b]);
      sfx.buzz();
    }, 1900);
    return () => clearInterval(spawn);
  }, [chapter, dnd]);

  // ch1 focus completion
  useEffect(() => {
    if (chapter === "ch1" && focus >= 100) {
      const t = window.setTimeout(() => {
        addSticker("bell", "Bậc Thầy Tắt Chuông 🔕", "");
        setChapter("ch2");
        setClock("19:30");
        setPhoneOpen("feed");
        setPhoneVisual("faceup");
        setMascotExpr("anxious");
        setBubbles([]);
        setEvents((e) => [...e, "Hoàn thành bài tập mà không bị phân tâm"]);
        sfx.success();
      }, 900);
      return () => clearTimeout(t);
    }
  }, [focus, chapter, addSticker]);

  // energy drain while phone open in ch1/ch2
  useEffect(() => {
    if ((chapter === "ch1" || chapter === "ch2") && phoneOpen) {
      const t = window.setInterval(() => {
        setEnergy((e) => clamp(e - 1.2));
        setFocus((f) => clamp(f - 0.6));
      }, 1000);
      return () => clearInterval(t);
    }
  }, [chapter, phoneOpen]);

  const clickNotebook = () => {
    if (chapter !== "ch1" || focus >= 100) return;
    sfx.pencil();
    setFocus((f) => clamp(f + 10));
    setMascotExpr("focused");
    setFloats((prev) => [...prev, { id: nextId(), x: 42, y: 62, text: "+10 ✨" }]);
    window.setTimeout(() => setMascotExpr((m) => (m === "focused" ? "tempted" : m)), 1200);
  };

  const clickBubble = (id: number) => {
    sfx.pop();
    setBubbles((prev) => prev.filter((b) => b.id !== id));
    setPeace((p) => clamp(p + 8));
    setEvents((e) => [...e, "Đã 'vỗ bay' một thông báo làm phiền"]);
  };

  const clickPhone = () => {
    sfx.click();
    // 3-question smart filter reminder on first phone tap in ch1/ch3
    if ((chapter === "ch1" || chapter === "ch3") && !filterTipUsed) {
      setFilterTipUsed(true);
      setFilterTip(true);
      window.setTimeout(() => setFilterTip(false), 4200);
    }
    if (chapter === "ch1") {
      setPhoneOpen("chat");
      setPhoneVisual("faceup");
      setMascotExpr("tempted");
    } else if (chapter === "ch2") {
      setPhoneOpen("feed");
    } else if (chapter === "ch3" && !powerOffDone) {
      setPhoneOpen("video");
      setVideoCount(0);
    }
  };

  /* ============ CH2 ============ */
  const doBreathe = useCallback(() => {
    if (breathDone) return;
    sfx.breathe();
    setBreathDone(true);
    setPeace((p) => clamp(p + 15));
    setMascotExpr("peaceful");
    setThoughts((ts) => ts.map((t) => ({ ...t, popped: true })));
    setEvents((e) => [...e, "Đã hít thở xua tan lo âu"]);
    window.setTimeout(() => setThoughts((ts) => ts.map((t) => ({ ...t, popped: false }))), 2600);
    window.setTimeout(() => setMascotExpr("focused"), 3000);
  }, [breathDone]);

  useEffect(() => {
    if (chapter === "ch2" && breathDone && roomActionDone) {
      const t = window.setTimeout(() => {
        addSticker("heart", "Trái Tim Vững Vàng 🌱", "");
        setChapter("ch3");
        setClock("23:15");
        setPhoneOpen("video");
        setPhoneVisual("faceup");
        setMascotExpr("sleepy");
        setThoughts([]);
        setBreathDone(false);
        setRoomActionDone(false);
        setEvents((e) => [...e, "Hoàn thành chương 2 — bình yên hơn"]);
        sfx.success();
      }, 800);
      return () => clearTimeout(t);
    }
  }, [chapter, breathDone, roomActionDone, addSticker]);

  const roomAction = (kind: string) => {
    if (chapter !== "ch2" || !breathDone || roomActionDone) return;
    setRoomActionDone(true);
    setPeace((p) => clamp(p + 10));
    sfx.chime();
    const msgs: Record<string, string> = {
      plant: "Em tưới chậu cây — cây lớn lên một chút! 🌱",
      book: "Em đọc vài trang sách — đầu óc thư thái hẳn! 📖",
      board: "Em ngắm lại sticker của mình — tự hào quá! ⭐",
    };
    showToast(msgs[kind] ?? "Em làm một việc ý nghĩa!");
    setEvents((e) => [...e, `Đã chọn hoạt động ngoài màn hình: ${kind}`]);
  };

  const completeFamilyChat = () => {
    setFamilyChat(false);
    setRoomActionDone(true);
    setPeace((p) => clamp(p + 10));
    sfx.chime();
    showToast("Bố mẹ lắng nghe em — lòng ấm áp hơn nhiều! 💛");
    setEvents((e) => [...e, "Đã trò chuyện trực tiếp với người thân"]);
  };

  const onRefreshFeed = () => {
    setRefreshCount((c) => c + 1);
    setPeace((p) => clamp(p - 6));
    setEnergy((e) => clamp(e - 5));
    setMascotExpr("anxious");
    sfx.buzz();
    showToast("Feed lại có bài mới... nhưng lòng em hơi hụt hẫng.");
    setEvents((e) => [...e, `Đã 'refresh' feed ${refreshCount + 1} lần`]);
  };

  /* ============ CH3 ============ */
  const clocks = ["23:15", "23:45", "00:20", "00:50"];
  const onWatchMore = () => {
    if (videoCount >= 3) return;
    const nv = videoCount + 1;
    setVideoCount(nv);
    setClock(clocks[Math.min(nv, clocks.length - 1)]);
    setEnergy((e) => clamp(e - 12));
    setPeace((p) => clamp(p - 4));
    setMascotExpr("sleepy");
    sfx.pop();
    showToast(nv >= 3 ? "Khuya rồi... mắt em bắt đầu díp lại." : "Thêm một clip nữa...");
    setEvents((e) => [...e, `Đã xem thêm video lúc ${clocks[Math.min(nv, clocks.length - 1)]}`]);
  };

  const onPowerOff = () => {
    setPowerOffDone(true);
    setPhoneOpen(null);
    setPhoneVisual("off");
    setNeedLamp(true);
    sfx.switchOff();
    showToast("Màn hình đã tắt! Giờ hãy tắt đèn bàn để đi ngủ nào.");
    setEvents((e) => [...e, "Đã tắt màn hình điện thoại trước khi ngủ"]);
  };

  useEffect(() => {
    if (chapter === "ch3" && powerOffDone && !lampOn) {
      const t = window.setTimeout(() => {
        addSticker("moon", "Chiến Thần Ngủ Sớm 🌙", "");
        setChapter("epilogue");
        setClock("07:00");
        setMascotExpr("peaceful");
        setPhoneVisual("off");
        setEvents((e) => [...e, "Đã đi ngủ đúng giờ — sáng dậy tràn đầy năng lượng"]);
        sfx.success();
      }, 1200);
      return () => clearTimeout(t);
    }
  }, [chapter, powerOffDone, lampOn, addSticker]);

  const onLampClick = () => {
    const next = !lampOn;
    setLampOn(next);
    if (next) sfx.switchOn();
    else sfx.sleepy();
    if (!next && chapter === "ch3" && powerOffDone) {
      setNeedLamp(false);
    }
  };

  /* ============ EPILOGUE ANALYSIS ============ */
  const hardestKey: "ch1" | "ch2" | "ch3" | "none" =
    peekCount === 0 && refreshCount === 0 && videoCount === 0
      ? "none"
      : peekCount >= refreshCount && peekCount >= videoCount
        ? "ch1"
        : refreshCount >= videoCount
          ? "ch2"
          : "ch3";

  const DAY_SUGGEST: Record<string, { day: number; note: string; trigger: string }> = {
    ch1: { day: 8, note: "Cơn bão thông báo là thử thách lớn nhất của em hôm nay — Ngày 8 sẽ giúp em tắt bớt những tiếng 'gọi' không cần thiết!", trigger: "Thông báo" },
    ch2: { day: 4, note: "So sánh xã hội khiến lòng em 'tủi' — Ngày 4 giúp em nhận diện và nhẹ nhàng hơn với bản thân!", trigger: "So sánh xã hội" },
    ch3: { day: 15, note: "Hố đen video khiến đêm trôi nhanh — Ngày 15 gợi ý một sở thích thay thế thật ý nghĩa!", trigger: "Khác" },
    none: { day: 1, note: "Em đã chơi rất chủ động! Hãy bắt đầu Hành trình 21 ngày JOMO để nuôi dưỡng thói quen này mỗi ngày nhé!", trigger: "Khác" },
  };
  const suggestion = DAY_SUGGEST[hardestKey];
  const jomoDay = JOMO_DAYS.find((d) => d.day === suggestion.day);

  const saveExperience = () => {
    const summary =
      events.length > 0
        ? events.slice(-4).join("; ")
        : "Hoàn thành ngày chơi với nhiều lựa chọn chủ động";
    const entry: JournalEntry = {
      id: "cozy-" + Date.now(),
      situation: `Chơi "Phòng học ấm cúng" — ${summary}`,
      emotion: "😌 Bình tĩnh",
      behavior: "Đã thực hành nhận diện cảm xúc và lựa chọn chủ động trong game",
      trigger: suggestion.trigger,
      createdAt: Date.now(),
    };
    try {
      const existing: JournalEntry[] = JSON.parse(localStorage.getItem("fomo_journal") || "[]");
      localStorage.setItem("fomo_journal", JSON.stringify([entry, ...existing].slice(0, 100)));
      setSavedToJournal(true);
      sfx.success();
    } catch {
      // storage unavailable
    }
  };

  /* ============ SKIP / RESET ============ */
  const skipChapter = () => {
    sfx.click();
    if (chapter === "ch1") {
      setFocus(100);
    } else if (chapter === "ch2") {
      setBreathDone(true); setRoomActionDone(true);
      setChapter("ch3"); setClock("23:15"); setPhoneOpen("video"); setMascotExpr("sleepy");
    } else if (chapter === "ch3") {
      setPowerOffDone(true); setPhoneOpen(null); setPhoneVisual("off"); setLampOn(false); setNeedLamp(false);
    } else {
      setChapter("ch1"); setClock("16:30"); setFocus(0); setPeace(50); setEnergy(90);
      setStickers([]); setMascotExpr("focused"); setLampOn(true); setPhoneVisual("faceup");
      setPhoneOpen(null); setBreathDone(false); setRoomActionDone(false); setPowerOffDone(false);
      setNeedLamp(false); setBubbles([]); setThoughts([
        { id: 1, x: 30, y: 24, text: "Sao không rủ mình?", popped: false },
        { id: 2, x: 62, y: 20, text: "Mình kém hơn bạn ấy...", popped: false },
        { id: 3, x: 50, y: 12, text: "Phải xem thêm đã!", popped: false },
      ]);
      setEvents([]); setRefreshCount(0); setVideoCount(0); setDnd(false);
    }
  };

  const resetAll = () => {
    setChapter("ch1"); setClock("16:30"); setFocus(0); setPeace(50); setEnergy(90);
    setStickers([]); setMascotExpr("focused"); setLampOn(true); setPhoneVisual("faceup");
    setPhoneOpen(null); setBreathDone(false); setRoomActionDone(false); setPowerOffDone(false);
    setNeedLamp(false); setBubbles([]); setFloats([]); setThoughts([
      { id: 1, x: 30, y: 24, text: "Sao không rủ mình?", popped: false },
      { id: 2, x: 62, y: 20, text: "Mình kém hơn bạn ấy...", popped: false },
      { id: 3, x: 50, y: 12, text: "Phải xem thêm đã!", popped: false },
    ]);
    setEvents([]); setRefreshCount(0); setVideoCount(0); setDnd(false);
    setIntroDone(null); setFilterTip(false); setFilterTipUsed(false);
    setFamilyChat(false); setPeekCount(0); setSavedToJournal(false);
    sfx.click();
  };

  const catVisible = chapter === "epilogue" && peace >= 70;

  // generic object interactions outside ch2
  const idleAction = (msg: string) => {
    sfx.pop();
    showToast(msg);
  };

  return (
    <div className="space-y-4">
      {/* ===== HUD ===== */}
      <div className="card p-3 sm:p-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <Gamepad2 className="w-5 h-5 text-teal-600" />
            <span className="text-sm font-extrabold text-teal-900">Phòng học ấm cúng</span>
            <span className="text-xs text-teal-500 hidden sm:inline">• {CHAPTER_META[chapter].label}</span>
          </div>

          <div className="flex-1 grid grid-cols-3 gap-2 sm:gap-3">
            <HudBar label="Bài tập" icon="📝" value={focus} color="bg-indigo-500" />
            <HudBar label="Bình yên JOMO" icon="💚" value={peace} color="bg-teal-500" />
            <HudBar label="Năng lượng" icon="🔋" value={energy} color="bg-amber-400" />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap lg:flex-nowrap lg:justify-end">
            <div className="flex items-center gap-1 sm:gap-1.5 bg-indigo-50 border border-indigo-200 rounded-full px-2 sm:px-3 py-1 sm:py-1.5">
              <Moon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-indigo-500" />
              <span className="text-[11px] sm:text-sm font-extrabold text-indigo-700 tabular-nums">{clock}</span>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-full px-2 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-xs font-bold text-amber-700 whitespace-nowrap">
              {stickers.length}/3 Sticker
            </div>
            <button onClick={toggleMute} className="p-2 rounded-full bg-white border border-teal-200 text-teal-700 hover:bg-teal-50 transition" title={muted ? "Bật tiếng" : "Tắt tiếng"}>
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* chapter instruction */}
        <AnimatePresence mode="wait">
          <motion.p
            key={chapter}
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            className="mt-3 text-xs sm:text-sm text-teal-700 bg-teal-50 rounded-xl px-4 py-2.5 flex items-start gap-2"
          >
            <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
            {chapter === "ch1" && "Nhấn vào cuốn vở để học bài. 'Vỗ bay' các bong bóng thông báo — hoặc bật 'Tắt thông báo' trên điện thoại để tắt cơn bão!"}
            {chapter === "ch2" && "Giữ nút 'Hít thở sâu' để xua tan lo âu, rồi chọn một hoạt động ý nghĩa trong phòng. Đừng refresh feed quá nhiều nhé!"}
            {chapter === "ch3" && "Đã khuya rồi! 'Xem thêm' nếu muốn — nhưng hãy thử đặt máy xuống và đi ngủ sớm nào."}
            {chapter === "epilogue" && "Chào buổi sáng! Nhìn lại hành trình của em hôm qua nhé."}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* ===== SCENE ===== */}
      <div className="relative rounded-3xl overflow-hidden border-4 border-teal-800/10 shadow-soft bg-[#FFF6E9] flex flex-col">
        <div className="aspect-[16/9] w-full shrink-0">
          <CozyRoomScene
            phase={CHAPTER_META[chapter].phase}
            lampOn={lampOn}
            mascotExpr={mascotExpr}
            plantStage={plantStage}
            phoneVisual={phoneVisual}
            stickers={stickers}
            catVisible={catVisible}
            dimmed={chapter === "ch3" && !lampOn}
            onNotebook={
              chapter === "ch1"
                ? clickNotebook
                : () => idleAction("Cuốn vở bài tập đang chờ em! 📓")
            }
            onPhone={clickPhone}
            onPlant={
              chapter === "ch2"
                ? () => roomAction("plant")
                : () => idleAction(peace >= 80 ? "Chậu cây đang nở hoa rực rỡ! 🌸" : "Chậu cây nhỏ đang lớn từng ngày...")
            }
            onLamp={onLampClick}
            onBoard={
              chapter === "ch2"
                ? () => roomAction("board")
                : () => idleAction(`Bảng sticker: ${stickers.length}/3 đã mở khóa ⭐`)
            }
            onBook={
              chapter === "ch2"
                ? () => roomAction("book")
                : () => onNavigate("encyclopedia")
            }
          />
        </div>

        {/* floating notification bubbles (ch1) */}
        <AnimatePresence>
          {chapter === "ch1" && bubbles.map((b) => (
            <motion.button
              key={b.id}
              initial={{ opacity: 0, y: -14, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5, y: -20 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              onClick={() => clickBubble(b.id)}
              className="absolute z-20 bg-white rounded-2xl shadow-lg border-2 border-indigo-200 px-2.5 py-1.5 sm:px-3 sm:py-2 text-[10px] sm:text-xs font-bold text-indigo-900 max-w-[46vw] sm:max-w-none sm:whitespace-nowrap text-center cursor-pointer hover:bg-indigo-50 hover:scale-105 transition-transform"
              style={{ left: `${b.x}%`, top: `${b.y}%` }}
            >
              {b.text}
              <span className="block text-[9px] text-teal-500 font-semibold mt-0.5">Nhấn để vỗ bay 👋</span>
            </motion.button>
          ))}
        </AnimatePresence>

        {/* floating +10 texts */}
        <AnimatePresence>
          {floats.map((f) => (
            <motion.span
              key={f.id}
              initial={{ opacity: 1, y: 0 }}
              animate={{ opacity: 0, y: -50 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2 }}
              onAnimationComplete={() => setFloats((prev) => prev.filter((x) => x.id !== f.id))}
              className="absolute z-20 text-lg font-extrabold text-teal-600 pointer-events-none"
              style={{ left: `${f.x}%`, top: `${f.y}%` }}
            >
              {f.text}
            </motion.span>
          ))}
        </AnimatePresence>

        {/* thought bubbles (ch2) */}
        {chapter === "ch2" && thoughts.length > 0 && (
          <div className="absolute inset-0 pointer-events-none z-10">
            {thoughts.map((t) => (
              <motion.div
                key={t.id}
                animate={t.popped ? { scale: [1, 1.4, 0], opacity: [1, 1, 0] } : { y: [0, -8, 0] }}
                transition={t.popped ? { duration: 0.6 } : { duration: 2.4, repeat: Infinity }}
                className="absolute bg-white/95 rounded-2xl rounded-bl-sm shadow-md border border-purple-200 px-3 py-1.5 text-[11px] sm:text-xs font-bold text-purple-800 whitespace-nowrap"
                style={{ left: `${t.x}%`, top: `${t.y}%` }}
              >
                💭 {t.text}
              </motion.div>
            ))}
          </div>
        )}

        {/* breathing button (ch2) — below canvas on mobile, floating on desktop */}
        {chapter === "ch2" && (
          <div className="relative z-20 mx-auto my-3 w-fit shrink-0 sm:absolute sm:bottom-4 sm:left-1/2 sm:-translate-x-1/2 sm:my-0">
            {!breathDone && (
              <span className="absolute -inset-3 rounded-full border-4 border-teal-300 animate-ping pointer-events-none" />
            )}
            <BreathButton done={breathDone} onDone={doBreathe} />
          </div>
        )}

        {/* ch2 action chips — below canvas */}
        {chapter === "ch2" && breathDone && !roomActionDone && (
          <div className="relative z-20 shrink-0 flex flex-wrap justify-center gap-1.5 px-3 py-3 bg-teal-50/70">
            {[
              { key: "plant", icon: "💧", label: "Tưới cây" },
              { key: "book", icon: "📖", label: "Đọc sách" },
              { key: "family", icon: "💬", label: "Gọi cho người thân" },
              { key: "board", icon: "⭐", label: "Xem sticker" },
            ].map((a) => (
              <button
                key={a.key}
                onClick={() => {
                  if (a.key === "family") { setFamilyChat(true); sfx.pop(); }
                  else roomAction(a.key);
                }}
                className="bg-white/95 hover:bg-teal-50 text-teal-800 text-[11px] sm:text-xs font-bold px-3 py-2 rounded-full shadow-md border border-teal-200 whitespace-nowrap transition"
              >
                {a.icon} {a.label}
              </button>
            ))}
          </div>
        )}

        {/* ch3 need-lamp hint */}
        {chapter === "ch3" && needLamp && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20">
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-amber-100/95 rounded-full px-4 py-2 text-xs font-bold text-amber-800 shadow-md border border-amber-300 whitespace-nowrap flex items-center gap-1.5"
            >
              <Wind className="w-3.5 h-3.5" /> Nhấn vào ĐÈN BÀN để tắt đèn đi ngủ!
            </motion.div>
          </div>
        )}

        {/* chapter intro dialogue bar — below canvas so it never blocks objects */}
        {chapter !== "epilogue" && introDone !== chapter && CHAPTER_INTROS[chapter] && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-30 shrink-0 bg-teal-900/90 px-4 py-3 flex items-center gap-3"
          >
            <span className="text-2xl shrink-0">🧑‍🎓</span>
            <p className="flex-1 text-white text-xs sm:text-sm font-semibold leading-snug">
              {CHAPTER_INTROS[chapter].text}
            </p>
            <button
              onClick={() => { setIntroDone(chapter); sfx.click(); }}
              className="btn-amber !py-1.5 !px-4 text-xs shrink-0"
            >
              Hiểu rồi!
            </button>
          </motion.div>
        )}

        {/* pulsing hint ring on first target object */}
        {chapter !== "epilogue" && introDone !== chapter && CHAPTER_INTROS[chapter]?.hint && (
          <div className="absolute z-20 pointer-events-none" style={{ left: CHAPTER_INTROS[chapter]!.hint!.left, top: CHAPTER_INTROS[chapter]!.hint!.top }}>
            <span className="absolute -inset-4 rounded-full border-4 border-amber-400 animate-ping" />
            <span className="absolute -inset-4 rounded-full border-2 border-amber-300" />
          </div>
        )}

        {/* 3-question filter reminder bubble */}
        {filterTip && (
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            className="relative z-30 sm:absolute sm:left-[56%] sm:top-[34%] sm:z-30 mx-auto my-2 w-fit max-w-[260px] bg-white rounded-2xl rounded-bl-sm shadow-xl border-2 border-purple-200 px-3 py-2 text-[11px] sm:text-xs font-bold text-purple-800"
          >
            💭 Khoan đã! Việc này có <span className="text-purple-600">thực sự cần thiết</span> ngay lúc này không?
          </motion.div>
        )}

        {/* toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
              className="absolute bottom-4 right-4 z-30 max-w-[240px] bg-teal-800/95 text-white text-xs font-semibold rounded-2xl px-4 py-3 shadow-xl"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>

        {/* skip controls */}
        <div className="absolute top-3 right-3 z-30 flex gap-2">
          {chapter !== "epilogue" && (
            <button
              onClick={skipChapter}
              className="bg-white/90 hover:bg-white text-teal-800 text-[11px] sm:text-xs font-bold px-3 py-1.5 rounded-full shadow-md border border-teal-200 flex items-center gap-1"
            >
              <SkipForward className="w-3.5 h-3.5" /> {chapter === "ch3" ? "Bỏ qua → kết" : "Bỏ qua chương"}
            </button>
          )}
          <button
            onClick={resetAll}
            className="bg-white/90 hover:bg-white text-teal-800 text-[11px] sm:text-xs font-bold px-3 py-1.5 rounded-full shadow-md border border-teal-200 flex items-center gap-1"
            title="Chơi lại từ đầu"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Chơi lại
          </button>
        </div>
      </div>

      {/* ===== EPILOGUE ===== */}
      <AnimatePresence>
        {chapter === "epilogue" && (
          <motion.div
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            className="card p-6 sm:p-8"
          >
            <div className="text-center mb-5">
              <div className="text-4xl mb-2">🌅</div>
              <h3 className="text-xl font-extrabold text-teal-900">Nhật ký một ngày của em</h3>
              <p className="text-sm text-teal-600 mt-1">Một ngày bình thường — nhưng em đã học được nhiều điều về chính mình.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
              <StatBox label="Sticker mở khóa" value={`${stickers.length}/3`} emoji="🏅" />
              <StatBox label="Bình yên JOMO" value={`${Math.round(peace)}/100`} emoji="💚" />
              <StatBox label="Năng lượng còn lại" value={`${Math.round(energy)}/100`} emoji="🔋" />
            </div>

            <div className="rounded-xl bg-teal-50 border border-teal-200 p-4 mb-5">
              <p className="text-xs font-bold text-teal-600 uppercase tracking-wide mb-2">Những khoảnh khắc đáng nhớ</p>
              <ul className="space-y-1.5">
                {events.length === 0 && <li className="text-sm text-teal-700">Em đã trải qua một ngày thú vị!</li>}
                {events.map((e, i) => (
                  <li key={i} className="text-sm text-teal-800 flex items-start gap-2">
                    <span className="text-teal-500 mt-0.5">•</span> {e}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4 mb-6">
              <p className="text-sm text-indigo-900 leading-relaxed">
                {peace >= 70
                  ? "Em đã thể hiện sự tự chủ tuyệt vời! Bình yên trong em lớn dần — và đó là JOMO đang nảy nở. 🌱"
                  : peace >= 45
                    ? "Em đã nhận ra những khoảnh khắc FOMO và học cách lựa chọn tốt hơn. Mỗi ngày là một bước tiến nhỏ!"
                    : "Em đã hoàn thành hành trình! Việc nhận ra cảm xúc của mình đã là một chiến thắng lớn rồi. Hãy thử lại khi sẵn sàng nhé!"}
              </p>
            </div>

            {/* personalized real-life tip → JOMO day deep link */}
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 mb-4">
              <p className="text-xs font-bold text-amber-700 uppercase tracking-wide mb-1">💡 Gợi ý cho em ngoài đời</p>
              <p className="text-sm text-amber-900 leading-relaxed mb-3">{suggestion.note}</p>
              <button
                onClick={() => (onGoJomoDay ? onGoJomoDay(suggestion.day) : onNavigate("jomo"))}
                className="btn-primary !py-2 !px-4 text-xs"
              >
                Thử ngay Ngày {suggestion.day}: {jomoDay?.title} →
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 justify-center mb-4">
              <button
                onClick={saveExperience}
                disabled={savedToJournal}
                className="btn-secondary disabled:opacity-60"
              >
                {savedToJournal ? "✓ Đã lưu vào nhật ký!" : "📓 Lưu trải nghiệm này vào Nhật ký cảm xúc số"}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <button onClick={resetAll} className="btn-secondary">
                <RotateCcw className="w-4 h-4" /> Chơi lại để mở khóa đủ Sticker
              </button>
              <button onClick={() => onNavigate("encyclopedia")} className="btn-primary">
                <BookOpen className="w-4 h-4" /> Mở Bách khoa FOMO
              </button>
              <button onClick={() => onNavigate("assessment")} className="btn-amber">
                <ClipboardCheck className="w-4 h-4" /> Làm bài FOMO Check
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== FAMILY CHAT CUTSCENE (ch2 coping) ===== */}
      <AnimatePresence>
        {familyChat && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-teal-900/50 backdrop-blur-sm p-4"
            onClick={() => setFamilyChat(false)}
          >
            <motion.div
              initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
              className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-3 flex items-center gap-2">
                <span className="text-xl">🏠</span>
                <p className="text-white font-extrabold text-sm">Phòng khách • Gọi điện cho Bố/Mẹ</p>
              </div>
              <div className="p-5 space-y-3 bg-[#FFF9F0]">
                {[
                  ["Bố", "Con học hành sao rồi? Hôm nay có vui không?"],
                  ["Mẹ", "Đừng giấu bố mẹ nhé, có chuyện gì cứ kể!"],
                  ["Bạn", "Dạ con ổn ạ... con thấy hơi 'tủi' chút thôi, cảm ơn bố mẹ đã nghe con nói 💛"],
                ].map(([name, msg], i) => (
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
                <motion.button
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}
                  onClick={completeFamilyChat}
                  className="w-full mt-2 btn-primary"
                >
                  Gửi lời cảm ơn 💌
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== PHONE OVERLAY ===== */}
      <AnimatePresence>
        <PhoneOverlay
          key={phoneOpen ?? "closed"}
          mode={phoneOpen}
          dnd={dnd}
          onDndChange={setDnd}
          clockLabel={clock}
          onClose={() => {
            setPhoneOpen(null);
            if (chapter === "ch1") setPhoneVisual("faceup");
            if (chapter === "ch2") setMascotExpr("anxious");
          }}
          onPeek={() => {
            sfx.click();
            setPeekCount((c) => c + 1);
            setEnergy((e) => clamp(e - 4));
            setPeace((p) => clamp(p - 3));
            showToast("Cuộn thêm chút nữa... 'chỉ một tí thôi mà!'");
          }}
          onRefresh={onRefreshFeed}
          onWatchMore={onWatchMore}
          onSleep={chapter === "ch3" ? onPowerOff : undefined}
        />
      </AnimatePresence>
    </div>
  );
}

/* ===== Sub-components ===== */

function HudBar({ label, icon, value, color }: { label: string; icon: string; value: number; color: string }) {
  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold text-teal-700 mb-1">
        <span className="truncate">{icon} {label}</span>
        <span className="tabular-nums">{Math.round(value)}%</span>
      </div>
      <div className="h-3 bg-teal-100 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${color}`}
          animate={{ width: `${value}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>
    </div>
  );
}
function StatBox({ label, value, emoji }: { label: string; value: string; emoji: string }) {
  return (
    <div className="rounded-xl bg-white border border-teal-100 p-4 text-center">
      <div className="text-2xl mb-1">{emoji}</div>
      <p className="text-lg font-extrabold text-teal-900">{value}</p>
      <p className="text-[11px] font-semibold text-teal-600">{label}</p>
    </div>
  );
}

/* ===== Breathing hold-to-calm button ===== */
function BreathButton({ done, onDone }: { done: boolean; onDone: () => void }) {
  const [phase, setPhase] = useState<0 | 1 | 2>(0); // 0 idle, 1 inhale/hold, 2 exhale
  const [holding, setHolding] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  if (done) {
    return (
      <div className="bg-teal-600 text-white rounded-full px-5 py-3 text-sm font-bold shadow-lg flex items-center gap-2">
        <Wind className="w-4 h-4" /> Đã hít thở xong — thật bình yên! 💚
      </div>
    );
  }

  const start = () => {
    if (holding) return;
    setHolding(true);
    sfx.breathe();
    setPhase(1);
    timers.current.push(window.setTimeout(() => setPhase(2), 1600));
    timers.current.push(window.setTimeout(() => { setHolding(false); setPhase(0); onDone(); }, 3200));
  };

  const label = phase === 1 ? (phase === 1 && holding ? "Hít vào... Giữ..." : "Hít vào...") : phase === 2 ? "Thở ra..." : "Giữ để hít thở sâu 3 giây";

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
        <Wind className="w-4 h-4" /> {label}
      </span>
    </motion.button>
  );
}
