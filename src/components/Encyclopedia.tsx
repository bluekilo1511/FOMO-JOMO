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

const QUOTES: Record<EncCategory, string[]> = {
  concept: [
    "Cả nhóm đang nhắn tin ầm ầm, không vào xem thấy cứ bứt rứt.",
    "Thấy bạn cùng lớp khoe chuyến đi xa mà mình chỉ ở nhà.",
    "Lướt story thấy ai cũng vui — chỉ mình thấy cô đơn.",
  ],
  signs: [
    "Cứ vài phút lại bật màn hình 'xem có gì mới không'.",
    "Hứa 'xem nốt 1 clip' rồi trôi qua cả tiếng đồng hồ.",
    "Thấy trend mới mà không follow thì thấy mình lạc hậu.",
  ],
  triggers: [
    "Noti đỏ nhảy liên tục — tay mình tự động chạm vào.",
    "Buồn chán một mình là lại cầm điện thoại lên.",
    "Bị so sánh điểm số, thành tích với bạn bè cùng lớp.",
  ],
  proscons: [
    "MXH giúp kết nối nhưng cũng khiến mình quên mất bạn bè ngồi ngay cạnh.",
    "Muốn được like nhiều nên đăng bài 'cho đẹp' thay vì 'cho thật'.",
    "Tin giật gân lan nhanh hơn tin vui — mình đọc xong thấy nặng nề.",
  ],
  skills: [
    "Đặt điện thoại úp mặt trong giờ học — thử 45 phút xem sao.",
    "Tắt noti MXH buổi tối, chỉ giữ gọi điện của gia đình.",
    "Hẹn bạn ăn sáng trực tiếp thay vì tám chuyện qua story.",
  ],
};

const CATEGORY_CHIPS: Record<EncCategory, string[]> = {
  concept: ["Nhận diện", "Hiểu bản thân"],
  signs: ["Dấu hiệu", "Cảnh báo sớm"],
  triggers: ["Kích hoạt", "Tác nhân"],
  proscons: ["Lợi – hại", "Cân bằng"],
  skills: ["Kỹ năng", "Ứng phó"],
};

const QUIZ = [
  { s: "Bạn thân đăng story đi chơi xa mà không rủ mình — mình lướt lại 5 lần rồi thấy bứt rứt.", a: "fomo" as const, why: "So sánh + sợ bị bỏ lỡ → dấu hiệu FOMO." },
  { s: "Tối nay mình tự hẹn tắt điện thoại sau 21h30 để đọc sách và nói chuyện với mẹ.", a: "jomo" as const, why: "Chủ động chọn trải nghiệm đời thực → chất JOMO." },
  { s: "Cả nhóm chat ầm ầm về trend mới, mình không biết thì thấy lo mình bị 'lạc hậu'.", a: "fomo" as const, why: "Áp lực trào lưu + sợ bị loại khỏi nhóm." },
  { s: "Mình chủ động nói 'không' với lời rủ chơi game khuya vì mai cần dậy sớm học.", a: "jomo" as const, why: "Dám nói KHÔNG, đặt ranh giới rõ ràng." },
  { s: "Doomscrolling tin giật gân đến 1h sáng, sáng dậy mệt mỏi và khó chịu cả ngày.", a: "fomo" as const, why: "Thói quen tiêu thụ tiêu cực ảnh hưởng giấc ngủ." },
];

export default function Encyclopedia({ onNavigate }: { onNavigate?: (t: TabId) => void }) {
  const { signs, toggleSign, relates, toggleRelate } = useJourney();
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
      {/* Thành phần A — thanh kéo đối chiếu FOMO ⇄ JOMO */}
      <FomoJomoSlider />

      {/* Tự nhận diện dấu hiệu FOMO — chỉ hiện ở nhánh FOMO */}
      {branch === "fomo" && (
        <div className="rounded-2xl border border-[#F06438]/25 bg-[#FDEEE7]/50 p-5">
          <p className="text-sm font-extrabold text-[#F06438] flex items-center gap-2">
            <CircleDot className="w-4 h-4" /> Dấu hiệu FOMO của chính em
          </p>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Tick những dấu hiệu em hay gặp — hệ thống sẽ gợi ý ưu tiên ngày thực hành phù hợp ở Chặng 3.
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
                Chặng 3 đã đánh dấu ưu tiên các ngày phù hợp nhất cho bạn.
              </p>
              {onNavigate && (
                <button
                  onClick={() => onNavigate("jomo")}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#0F8B74] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B6E5E] transition"
                >
                  Đến Chặng 3 <ArrowRight className="w-3.5 h-3.5" />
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((entry, idx) => {
            const open = openId === entry.id;
            const bookmarked = bookmarks.includes(entry.id);
            const related = relates.includes(entry.id);
            const isFomo = branch === "fomo";
            const num = String(idx + 1).padStart(2, "0");
            const quote = QUOTES[entry.category][idx % QUOTES[entry.category].length];
            const chips = CATEGORY_CHIPS[entry.category];
            const firstSentence = (entry.content[0] ?? "").split(/(?<=[.!?…])\s/)[0] ?? "";
            const lastPara = entry.content[entry.content.length - 1] ?? "";
            const tipSentence = (lastPara.split(/(?<=[.!?…])\s/).pop() ?? lastPara).trim();
            return (
              <div key={entry.id} className="flip-scene h-[250px]">
                <div className={`flip-inner ${open ? "flipped" : ""}`}>
                  {/* Mặt trước — thẻ bóc bẫy đầy đặn */}
                  <button
                    onClick={() => setOpenId(open ? null : entry.id)}
                    className={`flip-face card !p-4 text-left transition hover:shadow-md overflow-hidden ${
                      isFomo ? "!bg-[#FDF1EC]" : "!bg-[#EDF7F3]"
                    }`}
                    style={{ borderTop: `4px solid ${isFomo ? "#F06438" : "#0F8B74"}` }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className={`font-mono text-4xl font-extrabold leading-none ${isFomo ? "text-[#F06438]/15" : "text-[#0F8B74]/15"}`}>{num}</span>
                        <h3 className="font-bold text-slate-800 leading-snug mt-1">{entry.title}</h3>
                      </div>
                      <span className="shrink-0 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/70 text-slate-500 border border-slate-200">
                        {ENC_CATEGORIES.find((c) => c.id === entry.category)?.label}
                      </span>
                    </div>
                    <div className={`mt-2 rounded-xl px-3 py-2 text-[13px] font-medium leading-snug ${
                      isFomo ? "bg-[#FDEEE7] text-[#8a3a1e]" : "bg-[#DFF5EE] text-[#0B6E5E]"
                    }`}>
                      “{quote}”
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {chips.map((c) => (
                        <span key={c} className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isFomo ? "bg-[#F06438]/10 text-[#F06438]" : "bg-[#0F8B74]/10 text-[#0F8B74]"
                        }`}>{c}</span>
                      ))}
                    </div>
                    <div className="mt-auto pt-2 flex items-center justify-between">
                      <button
                        onClick={(e) => { e.stopPropagation(); toggleRelate(entry.id); }}
                        className={`chip !text-[11px] ${related ? "bg-[#FFF3D6] border-[#F7B731] text-[#7a5200]" : "bg-white/80 border-slate-200 text-slate-500"}`}
                      >
                        {related ? "✓ Mình hay gặp" : "+ Mình hay gặp"}
                      </button>
                      <span className="text-[10px] text-slate-400">Bấm thẻ để lật →</span>
                    </div>
                  </button>
                  {/* Mặt sau — nền đậm tương phản */}
                  <div
                    className={`flip-face flip-back !p-4 overflow-hidden ${
                      isFomo ? "bg-[#B8431F] text-white" : "bg-[#0B6E5E] text-white"
                    }`}
                  >
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/60">Giải mã nhanh</p>
                    <div className="mt-2 space-y-2.5 text-[13px] leading-snug">
                      <p className="line-clamp-3"><span className="font-bold text-[#F7B731]">Vì sao dễ dính?</span> {firstSentence}</p>
                      <p className="line-clamp-3"><span className="font-bold text-[#F7B731]">Mẹo gỡ trong 10 giây:</span> {tipSentence}</p>
                    </div>
                    <div className="mt-auto pt-2 flex items-center justify-between">
                      <button
                        onClick={() => toggleBookmark(entry.id)}
                        className={`chip !text-[11px] ${bookmarked ? "bg-[#FFF3D6] border-[#F7B731] text-[#7a5200]" : "bg-white/15 border-white/30 text-white"}`}
                      >
                        <Bookmark className={`w-3 h-3 ${bookmarked ? "fill-[#F7B731]" : ""}`} />
                        {bookmarked ? "Đã nhớ" : "Ghi nhớ"}
                      </button>
                      <button onClick={() => setOpenId(null)} className="text-[11px] font-bold text-white/70 hover:text-white">Lật lại</button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Thành phần C — thử thách nhanh 30 giây */}
      <QuickQuiz />

      {/* Bộ lọc 3 câu hỏi vàng — chuyển tiếp sang Chặng 3 */}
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

const SLIDER_METRICS = [
  { label: "Giấc ngủ", fomo: "01:30 — mệt mỏi", jomo: "22:30 — ngủ sâu" },
  { label: "Tập trung", fomo: "Ngắt quãng 5 phút/lần", jomo: "Học sâu 45 phút" },
  { label: "Tâm trạng", fomo: "Bồn chồn, so sánh", jomo: "Nhẹ đầu, tự tin" },
  { label: "Kết nối", fomo: "Lướt story một mình", jomo: "Trò chuyện trực tiếp" },
];

function FomoJomoSlider() {
  const [val, setVal] = useState(50);
  const jomoSide = val >= 50;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <p className="text-sm font-extrabold text-[#F06438]">Bị FOMO dẫn dắt</p>
        <p className="text-sm font-extrabold text-[#0F8B74]">Làm chủ JOMO</p>
      </div>
      <input
        type="range" min={0} max={100} value={val}
        onChange={(e) => setVal(Number(e.target.value))}
        className="w-full accent-[#0F8B74] cursor-pointer"
        aria-label="Kéo từ FOMO sang JOMO"
      />
      <div className="flex justify-between text-[10px] font-bold mt-1">
        <span className="text-[#F06438]">FOMO 0%</span>
        <span className={jomoSide ? "text-[#0F8B74]" : "text-slate-400"}>JOMO {val}%</span>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mt-4">
        {SLIDER_METRICS.map((m) => (
          <div key={m.label} className="rounded-xl border border-slate-100 bg-[#FBF9F4] px-3 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{m.label}</p>
            <div className="mt-1.5 h-1.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${val}%`, background: jomoSide ? "#0F8B74" : "#F06438" }}
              />
            </div>
            <p className={`text-[11px] font-semibold mt-1.5 leading-snug transition-colors ${jomoSide ? "text-[#0B6E5E]" : "text-[#B8431F]"}`}>
              {jomoSide ? m.jomo : m.fomo}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function QuickQuiz() {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<"fomo" | "jomo" | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const q = QUIZ[idx];

  const pick = (c: "fomo" | "jomo") => {
    if (picked) return;
    setPicked(c);
    if (c === q.a) setScore((s) => s + 1);
  };
  const next = () => {
    if (idx >= QUIZ.length - 1) setDone(true);
    else { setIdx((i) => i + 1); setPicked(null); }
  };
  const reset = () => { setIdx(0); setPicked(null); setScore(0); setDone(false); };

  return (
    <div className="rounded-2xl border border-[#3B82F6]/25 bg-[#E8F0FE]/50 p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-extrabold text-[#1e40af]">Phân biệt nhanh: Bẫy FOMO hay Chất JOMO?</p>
        <span className="text-[11px] font-mono font-bold text-[#3B82F6] num">{done ? `Điểm: ${score}/5` : `Câu ${idx + 1}/5 • ${score}đ`}</span>
      </div>
      {done ? (
        <div className="text-center py-4">
          <p className="text-lg font-extrabold text-slate-800">{score}/5</p>
          <p className="text-xs text-slate-500 mt-1">{score === 5 ? "Xuất sắc — em nhận diện cực chuẩn!" : score >= 3 ? "Khá tốt — ôn lại Bách khoa thêm chút nhé." : "Đọc kỹ lại các thẻ Bóc bẫy rồi thử lại!"}</p>
          <button onClick={reset} className="mt-3 chip bg-white border-[#3B82F6]/40 text-[#1e40af]">Chơi lại</button>
        </div>
      ) : (
        <div>
          <p className="text-sm text-slate-700 leading-relaxed bg-white rounded-xl border border-slate-200 px-4 py-3">“{q.s}”</p>
          <div className="grid grid-cols-2 gap-2.5 mt-3">
            <button
              onClick={() => pick("fomo")}
              className={`rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition ${
                picked == null ? "border-[#F06438]/40 bg-white text-[#F06438] hover:bg-[#FDEEE7]"
                : q.a === "fomo" ? "border-[#F06438] bg-[#F06438] text-white"
                : picked === "fomo" ? "border-[#F06438]/50 bg-[#FDEEE7] text-[#F06438] opacity-70"
                : "border-slate-200 bg-white text-slate-400"
              }`}
            >Bẫy FOMO</button>
            <button
              onClick={() => pick("jomo")}
              className={`rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition ${
                picked == null ? "border-[#0F8B74]/40 bg-white text-[#0F8B74] hover:bg-[#DFF5EE]"
                : q.a === "jomo" ? "border-[#0F8B74] bg-[#0F8B74] text-white"
                : picked === "jomo" ? "border-[#0F8B74]/50 bg-[#DFF5EE] text-[#0F8B74] opacity-70"
                : "border-slate-200 bg-white text-slate-400"
              }`}
            >Chất JOMO</button>
          </div>
          {picked && (
            <div className="mt-3 flex items-center gap-3">
              <p className={`text-xs font-bold ${picked === q.a ? "text-[#0F8B74]" : "text-[#F06438]"}`}>
                {picked === q.a ? "Đúng rồi!" : "Chưa đúng —"} {q.why}
              </p>
              <button onClick={next} className="ml-auto chip bg-white border-[#3B82F6]/40 text-[#1e40af] shrink-0">Câu tiếp →</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
