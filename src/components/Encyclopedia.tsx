import { useMemo, useState } from "react";
import { Search, Bookmark, BookOpen, ArrowRight, CheckCircle2, CircleDot, Mailbox, Plus, RotateCw } from "lucide-react";
import { ENC_ENTRIES, ENC_CATEGORIES, entryBranch, type EncCategory } from "../data/encyclopedia";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useJourney, FOMO_SIGNS, priorityDays } from "../context/JourneyContext";
import { SectionTitle, DisclaimerBanner } from "./ui";
import SmartFilter from "./SmartFilter";
import type { TabId, MailboxPost } from "../types";

const NOTE_COLORS = ["bg-[#FFF3D6] border-[#F7B731]/50", "bg-[#FDE2E4] border-[#F06438]/25", "bg-[#DFF5EE] border-[#0F8B74]/25", "bg-[#E8F0FE] border-[#3B82F6]/25"];
const NOTE_TIPS = [
  "Thử hít thở 4 nhịp trước khi mở điện thoại.",
  "Hỏi mình: 'Mình đang buồn hay đang sợ?'",
  "Đặt điện thoại úp mặt, quay lại việc đang làm 5 phút.",
  "Viết 1 câu cảm xúc ra giấy trước khi lướt tiếp.",
];

export default function Encyclopedia({ onNavigate }: { onNavigate?: (t: TabId) => void }) {
  const { signs, toggleSign } = useJourney();
  const [branch, setBranch] = useState<"fomo" | "jomo" | "mailbox">("fomo");
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<EncCategory | "all">("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [bookmarks, setBookmarks] = useLocalStorage<string[]>("fomo_bookmarks", []);
  const [notes, setNotes] = useLocalStorage<MailboxPost[]>("fomo_mailbox", []);
  const [draft, setDraft] = useState("");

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

      {/* Ba nhánh: FOMO (cam) — JOMO (xanh) — Hộp thư (vàng) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          onClick={() => { setBranch("fomo"); setCat("all"); }}
          className={`rounded-2xl border px-4 py-3 text-left transition ${
            branch === "fomo"
              ? "border-[#F06438] bg-[#FDEEE7]"
              : "border-slate-200 bg-white hover:border-[#F06438]/50"
          }`}
        >
          <p className={`text-sm font-bold ${branch === "fomo" ? "text-[#F06438]" : "text-slate-500"}`}>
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
              ? "border-[#0F8B74] bg-[#DFF5EE]"
              : "border-slate-200 bg-white hover:border-[#0F8B74]/50"
          }`}
        >
          <p className={`text-sm font-bold ${branch === "jomo" ? "text-[#0F8B74]" : "text-slate-500"}`}>
            Bách khoa JOMO
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
            Niềm vui khi chủ động lựa chọn — sống chủ động cùng công nghệ.
          </p>
        </button>
        <button
          onClick={() => { setBranch("mailbox"); setCat("all"); }}
          className={`rounded-2xl border px-4 py-3 text-left transition ${
            branch === "mailbox"
              ? "border-[#F7B731] bg-[#FFF3D6]"
              : "border-slate-200 bg-white hover:border-[#F7B731]/60"
          }`}
        >
          <p className={`text-sm font-bold flex items-center gap-1.5 ${branch === "mailbox" ? "text-[#9a6b00]" : "text-slate-500"}`}>
            <Mailbox className="w-4 h-4" /> Hộp thư FOMO
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
            Gửi tình huống ẩn danh — cả lớp cùng mở thư và ứng phó.
          </p>
        </button>
      </div>

      {branch === "mailbox" ? (
        <MailboxWall notes={notes} setNotes={setNotes} draft={draft} setDraft={setDraft} />
      ) : (
      <>

      {/* Tự nhận diện dấu hiệu FOMO — chỉ hiện ở nhánh FOMO */}
      {branch === "fomo" && (
        <div className="rounded-2xl border border-[#F06438]/25 bg-[#FDEEE7]/50 p-5">
          <p className="text-sm font-extrabold text-[#F06438] flex items-center gap-2">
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
                    active ? "border-[#F06438] bg-white" : "border-slate-200 bg-white/70 hover:border-[#F06438]/50"
                  }`}
                >
                  <span className="flex items-start gap-2.5">
                    {active
                      ? <CheckCircle2 className="w-4 h-4 text-[#F06438] shrink-0 mt-0.5" />
                      : <CircleDot className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />}
                    <span>
                      <span className={`block text-sm font-bold leading-snug ${active ? "text-[#F06438]" : "text-slate-700"}`}>{s.label}</span>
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
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-[#0F8B74]/25 bg-[#DFF5EE] px-4 py-3">
              <p className="text-xs sm:text-sm text-slate-700 flex-1 leading-relaxed">
                Dựa trên <strong className="text-[#0F8B74]">{signs.length} dấu hiệu</strong> bạn chọn ({dayCount} ngày liên quan),
                Chặng 2 đã đánh dấu ưu tiên các ngày phù hợp nhất cho bạn.
              </p>
              {onNavigate && (
                <button
                  onClick={() => onNavigate("jomo")}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#0F8B74] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B6E5E] transition"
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
            const accent = branch === "fomo" ? "#F06438" : "#0F8B74";
            return (
              <div key={entry.id} className="flip-scene h-56 sm:h-60">
                <div className={`flip-inner ${open ? "flipped" : ""}`}>
                  {/* Mặt trước — câu hỏi/tình huống ngắn */}
                  <button
                    onClick={() => setOpenId(open ? null : entry.id)}
                    className="flip-face card !p-5 text-left hover:shadow-md transition"
                    style={{ borderTop: `4px solid ${accent}` }}
                  >
                    <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: accent }}>
                      {ENC_CATEGORIES.find((c) => c.id === entry.category)?.label}
                    </p>
                    <h3 className="font-bold text-slate-800 leading-snug mt-1.5 flex-1">{entry.title}</h3>
                    <p className="text-xs text-slate-400 mt-2">Bấm để lật →</p>
                  </button>
                  {/* Mặt sau — giải thích + mẹo siêu gọn */}
                  <div
                    className="flip-face card !p-5 flip-back overflow-hidden"
                    style={{ borderTop: `4px solid ${accent}` }}
                  >
                    <p className="text-sm text-slate-700 leading-relaxed line-clamp-4">{entry.summary}</p>
                    <p className="text-xs text-slate-500 leading-snug mt-2 line-clamp-2">{entry.content[0]}</p>
                    <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                      <button
                        onClick={() => toggleBookmark(entry.id)}
                        className={`chip ${bookmarked ? "bg-[#FFF3D6] border-[#F7B731] text-[#7a5200]" : "bg-white border-slate-200 text-slate-500"}`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? "fill-[#F7B731]" : ""}`} />
                        {bookmarked ? "Đã nhớ" : "Ghi nhớ"}
                      </button>
                      <button onClick={() => setOpenId(null)} className="text-xs font-bold text-slate-400 hover:text-slate-600">Lật lại</button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bộ lọc 3 câu hỏi vàng — chuyển tiếp sang Chặng 2 */}
      <div className="pt-4">
        <SmartFilter />
      </div>
      </>
      )}
    </div>
  );
}

function MailboxWall({
  notes, setNotes, draft, setDraft,
}: {
  notes: MailboxPost[];
  setNotes: (v: MailboxPost[] | ((p: MailboxPost[]) => MailboxPost[])) => void;
  draft: string;
  setDraft: (v: string) => void;
}) {
  const addNote = () => {
    const text = draft.trim();
    if (!text) return;
    setNotes((prev) => [{
      id: `n${Date.now()}`,
      situation: text,
      feelings: "",
      mine: true,
      createdAt: Date.now(),
    }, ...prev].slice(0, 60));
    setDraft("");
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#F7B731]/40 bg-[#FFF3D6]/60 p-5">
        <p className="text-sm font-extrabold text-[#9a6b00]">Gửi 1 tình huống gây lo âu / áp lực của em</p>
        <p className="text-xs text-slate-500 mt-1">Hoàn toàn ẩn danh — chỉ lưu trên máy này. Mỗi note dán lên tường kèm 1 gợi ý ứng phó ngắn.</p>
        <div className="mt-3 flex gap-2">
          <input
            className="input flex-1"
            placeholder="vd: Bạn cùng phòng khoe điểm 10 mà mình chỉ được 6…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addNote()}
            maxLength={300}
          />
          <button onClick={addNote} className="btn-primary !py-2.5 !px-4 text-sm shrink-0">
            <Plus className="w-4 h-4" /> Gửi ẩn danh
          </button>
        </div>
      </div>

      {notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-10 text-center">
          <Mailbox className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-500">Tường còn trống — hãy là người đầu tiên dán note!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {notes.map((n, i) => {
            const tip = NOTE_TIPS[i % NOTE_TIPS.length];
            const color = NOTE_COLORS[i % NOTE_COLORS.length];
            return (
              <div
                key={n.id}
                className={`relative rounded-xl border ${color} p-4 pt-5 shadow-sm rotate-[-1deg] hover:rotate-0 transition-transform`}
                style={{ transform: `rotate(${(i % 3) - 1}deg)` }}
              >
                <button
                  onClick={() => setNotes((prev) => prev.filter((x) => x.id !== n.id))}
                  className="absolute top-1.5 right-2 text-slate-400/60 hover:text-red-500 transition text-xs"
                  aria-label="Gỡ note"
                >
                  ×
                </button>
                <p className="text-sm font-semibold text-slate-700 leading-relaxed">{n.situation}</p>
                <p className="mt-3 pt-2.5 border-t border-black/10 text-[11px] text-slate-500 leading-snug flex gap-1.5">
                  <RotateCw className="w-3 h-3 shrink-0 mt-0.5" /> {tip}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
