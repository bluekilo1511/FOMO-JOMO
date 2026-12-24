import { useEffect, useState } from "react";
import {
  Home, BookOpen, CalendarCheck, Podcast, LibraryBig, ClipboardCheck, RotateCcw, Sparkles, Users, Moon, Sun, Gamepad2,
} from "lucide-react";
import type { TabId } from "../types";

export const TABS: { id: TabId; label: string; shortLabel: string; step?: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "home", label: "Trang chủ", shortLabel: "Trang chủ", icon: Home },
  { id: "fomo", label: "Bách khoa FOMO & JOMO", shortLabel: "Bách khoa", step: "01", icon: BookOpen },
  { id: "jomo", label: "Trải nghiệm 21 ngày JOMO", shortLabel: "21 ngày", step: "02", icon: CalendarCheck },
  { id: "media", label: "Podcast & Video", shortLabel: "Podcast", step: "03", icon: Podcast },
  { id: "guide", label: "Cẩm nang tổng kết", shortLabel: "Cẩm nang", step: "04", icon: LibraryBig },
  { id: "evaluate", label: "Đánh giá sau trải nghiệm", shortLabel: "Đánh giá", step: "05", icon: ClipboardCheck },
  { id: "partners", label: "Giáo viên & Phụ huynh", shortLabel: "GV & PH", icon: Users },
  { id: "game", label: "Trò chơi", shortLabel: "Trò chơi", icon: Gamepad2 },
];

function NightToggle() {
  const [night, setNight] = useState(() => {
    try { return localStorage.getItem("fomo_night") === "1"; } catch { return false; }
  });
  const toggle = () => {
    const next = !night;
    setNight(next);
    document.documentElement.classList.toggle("night", next);
    try { localStorage.setItem("fomo_night", next ? "1" : "0"); } catch { /* ignore */ }
  };
  // Khôi phục trạng thái khi mount
  useEffect(() => {
    if (night) document.documentElement.classList.add("night");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <button
      onClick={toggle}
      title={night ? "Tắt chế độ đọc ban đêm" : "Chế độ đọc ban đêm (Êm mắt)"}
      className="p-2 rounded-full border border-slate-200 bg-white text-slate-500 hover:border-slate-400 transition"
      aria-label="Chế độ đọc ban đêm"
    >
      {night ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}

export default function Header({
  active,
  onSelect,
  demoMode,
  onToggleDemo,
}: {
  active: TabId;
  onSelect: (t: TabId) => void;
  demoMode: boolean;
  onToggleDemo: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (t: TabId) => {
    onSelect(t);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F6F1]/90 backdrop-blur-md border-b border-slate-200 print:hidden">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-3">
          <button onClick={() => go("home")} className="flex items-center gap-2.5 shrink-0">
            <img
              src="/logo.png"
              alt="Logo rùa JOMO"
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl object-contain bg-white border border-slate-200 shadow-sm"
            />
            <div className="text-left leading-tight">
              <p className="font-extrabold text-slate-800 text-sm sm:text-base">Vượt bẫy FOMO</p>
              <p className="text-[10px] sm:text-xs text-teal-700 font-semibold tracking-wide">JOMO JOURNEY</p>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-1">
            {TABS.filter((t) => t.id !== "partners" && t.id !== "game").map((t) => (
              <button
                key={t.id}
                onClick={() => go(t.id)}
                className={`px-3 py-2 rounded-full text-sm font-semibold transition whitespace-nowrap ${
                  active === t.id
                    ? "bg-teal-700 text-white shadow-sm"
                    : "text-slate-600 hover:bg-teal-50"
                }`}
              >
                {t.step && <span className="mr-1 text-[10px] opacity-70">{t.step}</span>}
                {t.shortLabel}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => go("partners")}
              title="Giáo viên & Phụ huynh"
              className={`hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-semibold border transition whitespace-nowrap ${
                active === "partners"
                  ? "bg-slate-700 text-white border-slate-700"
                  : "text-slate-600 border-slate-200 hover:border-slate-400 bg-white"
              }`}
            >
              <Users className="w-4 h-4" /> GV & PH
            </button>
            <button
              onClick={() => go("game")}
              title="Trò chơi tình huống JOMO"
              className={`hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-semibold border transition whitespace-nowrap ${
                active === "game"
                  ? "bg-[#236B5B] text-white border-[#236B5B]"
                  : "text-slate-600 border-slate-200 hover:border-[#236B5B] bg-white"
              }`}
            >
              <Gamepad2 className="w-4 h-4" /> Trò chơi
            </button>
            <NightToggle />
            <button
              onClick={onToggleDemo}
              title={demoMode ? "Tắt dữ liệu mẫu" : "Bật chế độ dữ liệu mẫu"}
              className={`p-2 rounded-full border transition ${
                demoMode
                  ? "bg-amber-100 border-amber-300 text-amber-700"
                  : "bg-white border-slate-200 text-slate-400 hover:text-slate-600 hover:border-slate-400"
              }`}
            >
              {demoMode ? <Sparkles className="w-4 h-4" /> : <RotateCcw className="w-4 h-4" />}
            </button>
            <button
              className="lg:hidden btn-ghost px-3 py-2"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="lg:hidden pb-3 grid grid-cols-2 gap-1.5">
            {TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => go(t.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
                    active === t.id ? "bg-teal-700 text-white" : "bg-white text-slate-700 border border-slate-200"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.step && <span className="text-[10px] opacity-70">{t.step}</span>}
                  {t.shortLabel}
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
