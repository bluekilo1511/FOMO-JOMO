import { useState } from "react";
import {
  Home, BookOpen, CalendarCheck, Podcast, LibraryBig, ClipboardCheck, RotateCcw, Sparkles,
} from "lucide-react";
import type { TabId } from "../types";

export const TABS: { id: TabId; label: string; shortLabel: string; step?: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "home", label: "Trang chủ", shortLabel: "Trang chủ", icon: Home },
  { id: "fomo", label: "Bách khoa FOMO & JOMO", shortLabel: "Bách khoa", step: "01", icon: BookOpen },
  { id: "jomo", label: "Trải nghiệm 21 ngày JOMO", shortLabel: "21 ngày", step: "02", icon: CalendarCheck },
  { id: "media", label: "Podcast & Video", shortLabel: "Podcast", step: "03", icon: Podcast },
  { id: "guide", label: "Cẩm nang tổng kết", shortLabel: "Cẩm nang", step: "04", icon: LibraryBig },
  { id: "evaluate", label: "Đánh giá sau trải nghiệm", shortLabel: "Đánh giá", step: "05", icon: ClipboardCheck },
];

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
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/90 backdrop-blur-md border-b border-slate-200 print:hidden">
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
            {TABS.map((t) => (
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
              onClick={onToggleDemo}
              title={demoMode ? "Tắt dữ liệu mẫu" : "Bật dữ liệu mẫu"}
              className={`chip ${demoMode ? "bg-amber-100 border-amber-300 text-amber-800" : "bg-white border-slate-300 text-slate-600 hover:border-amber-400"}`}
            >
              {demoMode ? <Sparkles className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5" />}
              {demoMode ? "Đang xem dữ liệu mẫu" : "Chế độ dữ liệu mẫu"}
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
