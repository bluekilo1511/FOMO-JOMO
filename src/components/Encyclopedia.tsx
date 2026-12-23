import { useMemo, useState } from "react";
import { Search, Bookmark, ChevronDown, BookOpen, ArrowRight, CheckCircle2, CircleDot } from "lucide-react";
import { ENC_ENTRIES, ENC_CATEGORIES, entryBranch, type EncCategory } from "../data/encyclopedia";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useJourney, FOMO_SIGNS, priorityDays } from "../context/JourneyContext";
import { DataIcon, SectionTitle, DisclaimerBanner } from "./ui";
import SmartFilter from "./SmartFilter";
import type { TabId } from "../types";

export default function Encyclopedia({ onNavigate }: { onNavigate?: (t: TabId) => void }) {
  const { signs, toggleSign } = useJourney();
  const [branch, setBranch] = useState<"fomo" | "jomo">("fomo");
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<EncCategory | "all">("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [bookmarks, setBookmarks] = useLocalStorage<string[]>("fomo_bookmarks", []);

  const filtered = useMemo(() => {
    return ENC_ENTRIES.filter((e) => {
      const b = entryBranch(e.id);
      if (b !== "both" && b !== branch) return false;
      const matchCat = cat === "all" || e.category === cat;
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.summary.toLowerCase().includes(q) ||
        e.content.some((c) => c.toLowerCase().includes(q));
      return matchCat && matchQ;
    });
  }, [query, cat, branch]);

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => (prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Bách khoa FOMO & JOMO"
        subtitle="Cẩm nang tương tác — tìm hiểu, nhận diện và ứng phó cùng nhau."
        icon={<BookOpen className="w-5 h-5" />}
      />
      <DisclaimerBanner compact />

      {/* Hai nhánh đối xứng: FOMO (cam) — JOMO (xanh ngọc) */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => { setBranch("fomo"); setCat("all"); }}
          className={`rounded-2xl border px-4 py-3 text-left transition ${
            branch === "fomo"
              ? "border-[#B84E28] bg-[#FAF0EB]"
              : "border-slate-200 bg-white hover:border-[#B84E28]/50"
          }`}
        >
          <p className={`text-sm font-bold ${branch === "fomo" ? "text-[#B84E28]" : "text-slate-500"}`}>
            Bách khoa FOMO
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
            Nhận diện, hiểu nguyên nhân và tác động của hội chứng sợ bị bỏ lỡ.
          </p>
        </button>
        <button
          onClick={() => { setBranch("jomo"); setCat("all"); }}
          className={`rounded-2xl border px-4 py-3 text-left transition ${
            branch === "jomo"
              ? "border-[#236B5B] bg-[#EBF4F1]"
              : "border-slate-200 bg-white hover:border-[#236B5B]/50"
          }`}
        >
          <p className={`text-sm font-bold ${branch === "jomo" ? "text-[#236B5B]" : "text-slate-500"}`}>
            Bách khoa JOMO
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
            Niềm vui khi chủ động lựa chọn — sống chủ động cùng công nghệ.
          </p>
        </button>
      </div>

      {/* Tự nhận diện dấu hiệu FOMO — chỉ hiện ở nhánh FOMO */}
      {branch === "fomo" && (
        <div className="rounded-2xl border border-[#B84E28]/25 bg-[#FAF0EB]/50 p-5">
          <p className="text-sm font-extrabold text-[#B84E28] flex items-center gap-2">
            <CircleDot className="w-4 h-4" /> Dấu hiệu FOMO của chính em
          </p>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Tick những dấu hiệu em hay gặp — hệ thống sẽ gợi ý ưu tiên ngày thực hành phù hợp ở Chặng 2.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {FOMO_SIGNS.map((s) => {
              const active = signs.includes(s.id);
              return (
                <button
                  key={s.id}
                  onClick={() => toggleSign(s.id)}
                  className={`text-left rounded-xl border px-3.5 py-3 transition ${
                    active ? "border-[#B84E28] bg-white" : "border-slate-200 bg-white/70 hover:border-[#B84E28]/50"
                  }`}
                >
                  <span className="flex items-start gap-2.5">
                    {active
                      ? <CheckCircle2 className="w-4 h-4 text-[#B84E28] shrink-0 mt-0.5" />
                      : <CircleDot className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />}
                    <span>
                      <span className={`block text-sm font-bold leading-snug ${active ? "text-[#B84E28]" : "text-slate-700"}`}>{s.label}</span>
                      <span className="block text-[11px] text-slate-500 mt-0.5 leading-snug">{s.hint}</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          {signs.length > 0 && (() => {
            const dayCount = priorityDays(signs).size;
            return (
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-[#236B5B]/25 bg-[#EBF4F1] px-4 py-3">
              <p className="text-xs sm:text-sm text-slate-700 flex-1 leading-relaxed">
                Dựa trên <strong className="text-[#236B5B]">{signs.length} dấu hiệu</strong> bạn chọn ({dayCount} ngày liên quan),
                Chặng 2 đã đánh dấu ưu tiên các ngày phù hợp nhất cho bạn.
              </p>
              {onNavigate && (
                <button
                  onClick={() => onNavigate("jomo")}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#236B5B] px-4 py-2 text-xs font-bold text-white hover:bg-[#1B5045] transition"
                >
                  Đến Chặng 2 <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            );
          })()}
        </div>
      )}

      {/* Search + filters */}
      <div className="card p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-400" />
          <input
            className="input !pl-10"
            placeholder="Tìm kiếm: FOMO là gì? so sánh xã hội, quy tắc 10 phút..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setCat("all")}
            className={`chip shrink-0 ${cat === "all" ? "bg-teal-600 border-teal-600 text-white" : "bg-white border-teal-200 text-teal-700 hover:border-teal-400"}`}
          >
            Tất cả ({ENC_ENTRIES.filter((e) => { const b = entryBranch(e.id); return b === "both" || b === branch; }).length})
          </button>
          {ENC_CATEGORIES.map((c) => {
            const count = ENC_ENTRIES.filter((e) => {
              const b = entryBranch(e.id);
              return e.category === c.id && (b === "both" || b === branch);
            }).length;
            if (count === 0) return null;
            return (
              <button
                key={c.id}
                onClick={() => setCat(c.id)}
                className={`chip shrink-0 ${cat === c.id ? "bg-teal-600 border-teal-600 text-white" : "bg-white border-teal-200 text-teal-700 hover:border-teal-400"}`}
              >
                {c.label} ({count})
              </button>
            );
          })}
          {bookmarks.length > 0 && (
            <button
              onClick={() => {
                const first = ENC_ENTRIES.find((e) => e.id === bookmarks[0]);
                if (first) {
                  setCat(first.category);
                  setQuery("");
                }
              }}
              className="chip shrink-0 bg-amber-100 border-amber-300 text-amber-800"
            >
              <Bookmark className="w-3.5 h-3.5" /> Đã đánh dấu ({bookmarks.length})
            </button>
          )}
        </div>
      </div>

      {/* Entries */}
      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-teal-600">
          <p className="font-semibold">Không tìm thấy nội dung phù hợp.</p>
          <p className="text-sm mt-1">Thử từ khóa khác hoặc chọn danh mục khác nhé!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((entry) => {
            const open = openId === entry.id;
            const bookmarked = bookmarks.includes(entry.id);
            return (
              <article
                key={entry.id}
                className={`card overflow-hidden transition ${open ? "md:col-span-2 border-teal-300" : ""}`}
              >
                <button
                  onClick={() => setOpenId(open ? null : entry.id)}
                  className="w-full text-left p-4 sm:p-5 flex items-start gap-4"
                >
                  <div className="w-11 h-11 rounded-xl bg-teal-100 flex items-center justify-center text-teal-700 shrink-0">
                    <DataIcon name={entry.icon} className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-teal-900">{entry.title}</h3>
                      {bookmarked && <Bookmark className="w-4 h-4 text-amber-500 fill-amber-400" />}
                    </div>
                    <p className="text-sm text-teal-600 mt-0.5">{entry.summary}</p>
                    <p className="text-xs text-teal-500 mt-1">
                      {ENC_CATEGORIES.find((c) => c.id === entry.category)?.label}
                    </p>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-teal-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
                  />
                </button>

                {open && (
                  <div className="px-4 sm:px-5 pb-5 border-t border-teal-100">
                    <div className="pt-4 space-y-3">
                      {entry.content.map((para, i) => (
                        <p key={i} className="text-sm sm:text-base text-teal-800 leading-relaxed">
                          {para}
                        </p>
                      ))}
                    </div>
                    <button
                      onClick={() => toggleBookmark(entry.id)}
                      className={`mt-4 chip ${bookmarked ? "bg-amber-100 border-amber-400 text-amber-800" : "bg-teal-50 border-teal-200 text-teal-700 hover:border-teal-400"}`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? "fill-amber-500" : ""}`} />
                      {bookmarked ? "Đã ghi nhớ — bỏ đánh dấu" : "Đánh dấu ghi nhớ"}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Bộ lọc 3 câu hỏi vàng — chuyển tiếp sang Chặng 2 */}
      <div className="pt-4">
        <SmartFilter />
      </div>
    </div>
  );
}
