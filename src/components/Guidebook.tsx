import { useMemo, useState } from "react";
import { Printer, BookOpen, BookOpenText } from "lucide-react";
import { SectionTitle } from "./ui";
import PdfFlipbook from "./PdfFlipbook";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useJourney, FOMO_SIGNS } from "../context/JourneyContext";
import { JOMO_DAYS, DAY21_COMMITMENT } from "../data/jomo";
import { FOMO_PDF_URL, JOMO_PDF_URL } from "../data/handbookConfig";
import type { JomoDayRecord, JomoProfile, AssessmentRecord } from "../types";

const FOMO_VS_JOMO: [string, string, string][] = [
  ["Khái niệm", "Fear of Missing Out — sợ bị bỏ lỡ, lo lắng khi không cập nhật", "Joy of Missing Out — vui khi chủ động chọn, không lệ thuộc MXH"],
  ["Dấu hiệu / Biểu hiện", "Kiểm tra điện thoại liên tục, so sánh bản thân, sợ lạc hậu trend, doomscrolling", "Tắt thông báo không khẩn cấp, đặt vùng không điện thoại, tận hưởng đời thực, nói được 'KHÔNG'"],
  ["Tác động", "Suy giảm tập trung, rối loạn giấc ngủ, tự ti, giảm kết nối ngoài đời", "Tâm trí bình an, học tập sâu hơn, ngủ ngon, gắn kết gia đình & bạn bè"],
];

const GOLDEN_RULES = [
  "Việc này có thực sự cần thiết ngay bây giờ không?",
  "Nó có phù hợp với mục tiêu và thời gian hiện tại của em không?",
  "Em có thể dành thời gian cho điều gì ý nghĩa hơn không?",
];

const PRINCIPLES = [
  "Làm chủ công nghệ, không để công nghệ làm chủ mình",
  "Đo lường được thì mới quản lý được",
  "Ranh giới rõ ràng tạo nên tự do thực sự",
  "Kết nối chiều sâu quan trọng hơn số lượng tương tác",
  "Niềm vui nhân đôi khi được chia sẻ — hãy lan tỏa JOMO",
];

const WEEK_LABELS = ["Tuần 1: Tỉnh thức số", "Tuần 2: Ranh giới số", "Tuần 3: Tận hưởng & Lan tỏa"];

const SECTIONS = [
  { id: "map", label: "Bản đồ FOMO – JOMO" },
  { id: "rules", label: "3 câu hỏi vàng & 5 nguyên tắc" },
  { id: "journey", label: "Lộ trình 3 tuần" },
  { id: "mark", label: "Dấu ấn cá nhân" },
];

const BOOKS = [
  {
    key: "fomo",
    title: "Cẩm nang FOMO",
    sub: "Nhận diện dấu hiệu & thoát bẫy bỏ lỡ",
    pdf: FOMO_PDF_URL,
    bg: "#E05A2B",
    bgDark: "#0F172A",
    spine: "#B8431F",
  },
  {
    key: "jomo",
    title: "Cẩm nang JOMO",
    sub: "Sống chủ động & tận hưởng đời thực",
    pdf: JOMO_PDF_URL,
    bg: "#0D7A68",
    bgDark: "#0A5C4F",
    spine: "#0A5C4F",
  },
] as const;

export default function Guidebook() {
  const [openBook, setOpenBook] = useState<(typeof BOOKS)[number] | null>(null);
  const [records] = useLocalStorage<Record<number, JomoDayRecord>>("fomo_jomo", {});
  const [profile] = useLocalStorage<JomoProfile>("fomo_profile", { name: "", grade: "", school: "", social: "", goal: "" });
  const [assessments] = useLocalStorage<AssessmentRecord[]>("fomo_assessments", []);
  const { signs } = useJourney();

  const doneDays = useMemo(() => Object.values(records).filter((r) => r.done).length, [records]);
  const commitment = records[21]?.answers[records[21].answers.length - 1];
  const signed = commitment?.startsWith("signed:") ? commitment.slice(7) : null;
  const last = assessments[assessments.length - 1];
  const lastScore = last ? last.scores.reduce((a, b) => a + b, 0) : null;

  return (
    <div className="space-y-8">
      <SectionTitle
        title="Cẩm nang tổng kết FOMO – JOMO"
        subtitle="Bản cẩm nang điện tử biên tập — đọc trên màn hình hoặc in ra giấy như một ấn phẩm nhỏ của riêng em."
        icon={<BookOpen className="w-5 h-5" />}
      />

      {/* 2 cuốn cẩm nang PDF lật trang 3D */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-8">
        {BOOKS.map((b) => (
          <button
            key={b.key}
            onClick={() => setOpenBook(b)}
            className="group relative text-left rounded-r-2xl rounded-l-md overflow-hidden shadow-lg hover:-translate-y-1.5 hover:shadow-2xl transition-all duration-300"
            style={{ background: b.bg, perspective: "1200px" }}
          >
            {/* gáy sách */}
            <div className="absolute left-0 top-0 bottom-0 w-4 sm:w-5" style={{ background: b.spine }} />
            <div className="absolute left-4 sm:left-5 top-0 bottom-0 w-px bg-black/20" />
            <div className="pl-8 sm:pl-10 pr-6 py-8 sm:py-10 min-h-[220px] flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/60">Trường THCS Chu Văn An – Ea Kar</p>
                <h3 className="font-display text-2xl sm:text-[28px] font-bold text-white leading-tight mt-2">{b.title}</h3>
                <p className="text-sm text-white/75 mt-2 leading-snug">{b.sub}</p>
              </div>
              <div className="mt-6 inline-flex items-center gap-2 self-start rounded-full bg-white/15 border border-white/25 px-4 py-2 text-xs font-bold text-white group-hover:bg-white group-hover:text-[#0F172A] transition">
                <BookOpenText className="w-4 h-4" /> Mở sách lật trang
              </div>
            </div>
          </button>
        ))}
      </div>
      <p className="text-[11px] text-slate-400 -mt-4">
        Sách sẽ tự động hiển thị bản PDF chính thức khi nhóm tác giả thả file vào <code className="bg-slate-100 px-1 rounded">public/pdfs/</code>.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-8 items-start">
        {/* Mục lục sticky */}
        <nav className="hidden lg:block sticky top-24 space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2 px-3">Mục lục</p>
          {SECTIONS.map((s, i) => (
            <a key={s.id} href={`#gb-${s.id}`} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-[#E3F5F0] hover:text-[#0D7A68] transition">
              <span className="font-mono text-[11px] text-slate-400">{String(i + 1).padStart(2, "0")}</span>
              {s.label}
            </a>
          ))}
        </nav>

        <div className="space-y-10 min-w-0">
          {/* 1. Bản đồ FOMO vs JOMO */}
          <section id="gb-map" className="scroll-mt-24">
            <h3 className="font-display text-xl font-bold text-slate-800 mb-1">Bản đồ FOMO – JOMO</h3>
            <p className="text-sm text-slate-500 mb-4">Hai mặt của cùng một chiếc điện thoại — khác nhau ở chỗ ai là người cầm lái.</p>
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-left">
                      <th className="px-5 py-3 font-bold text-slate-500 text-xs uppercase w-32">Tiêu chí</th>
                      <th className="px-5 py-3 font-bold text-[#E05A2B] text-xs uppercase">FOMO</th>
                      <th className="px-5 py-3 font-bold text-[#0D7A68] text-xs uppercase">JOMO</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FOMO_VS_JOMO.map(([k, f, j]) => (
                      <tr key={k} className="border-t border-slate-100 align-top">
                        <td className="px-5 py-3.5 font-bold text-slate-700 text-xs">{k}</td>
                        <td className="px-5 py-3.5 text-slate-600 text-[13px] leading-relaxed">{f}</td>
                        <td className="px-5 py-3.5 text-slate-600 text-[13px] leading-relaxed">{j}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* 2. Quy tắc & nguyên tắc */}
          <section id="gb-rules" className="scroll-mt-24">
            <h3 className="font-display text-xl font-bold text-slate-800 mb-4">3 câu hỏi vàng & 5 nguyên tắc làm chủ thế giới số</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h4 className="font-bold text-slate-800 mb-3">Quy tắc 3 câu hỏi vàng</h4>
                <ol className="space-y-2.5">
                  {GOLDEN_RULES.map((q, i) => (
                    <li key={i} className="flex gap-3 text-sm text-slate-600">
                      <span className="w-6 h-6 rounded-full bg-[#E3F5F0] text-[#0D7A68] font-extrabold text-xs flex items-center justify-center shrink-0">{i + 1}</span>
                      {q}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h4 className="font-bold text-slate-800 mb-3">5 nguyên tắc vàng</h4>
                <ol className="space-y-2.5">
                  {PRINCIPLES.map((p, i) => (
                    <li key={i} className="flex gap-3 text-sm text-slate-600">
                      <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 font-extrabold text-xs flex items-center justify-center shrink-0">{i + 1}</span>
                      {p}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          {/* 3. Lộ trình 3 tuần */}
          <section id="gb-journey" className="scroll-mt-24">
            <h3 className="font-display text-xl font-bold text-slate-800 mb-1">Lộ trình chuyển đổi 3 tuần</h3>
            <p className="text-sm text-slate-500 mb-4">Tỉnh thức số → Ranh giới số → Tận hưởng & Lan tỏa.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {WEEK_LABELS.map((w, i) => {
                const weekDays = JOMO_DAYS.filter((d) => d.week === i + 1);
                const done = weekDays.filter((d) => records[d.day]?.done).length;
                return (
                  <div key={w} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-bold text-slate-800 text-sm">{w}</p>
                      <span className="font-mono text-xs font-bold text-[#0D7A68]">{done}/7</span>
                    </div>
                    <ul className="text-xs text-slate-500 space-y-1">
                      {weekDays.map((d) => (
                        <li key={d.day} className="flex gap-1.5">
                          <span className="font-mono text-slate-300">N{d.day}</span>
                          <span className="truncate">{d.title}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 4. Dấu ấn cá nhân động */}
          <section id="gb-mark" className="scroll-mt-24">
            <h3 className="font-display text-xl font-bold text-slate-800 mb-1">Báo cáo dấu ấn cá nhân</h3>
            <p className="text-sm text-slate-500 mb-4">Tự tổng hợp từ hành trình của em trên website — Chặng 1, 2 và 5.</p>
            <div className="rounded-2xl border-2 border-amber-300/70 bg-amber-50/50 p-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl bg-white border border-slate-200 p-3 text-center">
                  <p className="font-mono text-2xl font-extrabold text-[#0D7A68]">{doneDays}<span className="text-sm">/21</span></p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Ngày JOMO hoàn thành</p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 p-3 text-center">
                  <p className="font-mono text-2xl font-extrabold text-[#0D7A68]">{lastScore ?? "—"}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Điểm đánh giá gần nhất</p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 p-3 col-span-2">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Dấu hiệu FOMO em đã chọn (Chặng 1)</p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {signs.length === 0
                      ? "Chưa tick dấu hiệu nào — quay lại Chặng 01 để tự nhận diện."
                      : FOMO_SIGNS.filter((s) => signs.includes(s.id)).map((s) => s.label).join(" • ")}
                  </p>
                </div>
              </div>
              <div className="mt-4 rounded-xl bg-white border border-slate-200 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wide text-amber-700 mb-1.5 flex items-center gap-1.5">
                  Lời cam kết hành vi số — Ngày 21
                </p>
                <p className="text-sm italic text-slate-600 leading-relaxed">"{DAY21_COMMITMENT}"</p>
                {signed ? (
                  <p className="text-right text-sm font-bold text-slate-800 mt-2">— {signed}{profile.name ? ` (${profile.name})` : ""}</p>
                ) : (
                  <p className="text-xs text-slate-400 mt-2">Chưa ký — cam kết sẽ xuất hiện tại đây sau khi em hoàn thành hành trình 21 ngày.</p>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>

      <div className="flex justify-center no-print">
        <button onClick={() => window.print()} className="btn-primary">
          <Printer className="w-4 h-4" /> In / Lưu PDF Cẩm nang cá nhân
        </button>
      </div>
      <p className="text-center text-[11px] text-slate-400 -mt-4 print:hidden">
        Mẹo: dùng Ctrl+P / ⌘P → "Lưu dưới dạng PDF" để giữ một bản cẩm nang riêng của em.
      </p>

      {openBook && (
        <PdfFlipbook
          title={openBook.title}
          sub={openBook.sub}
          pdfUrl={openBook.pdf}
          onClose={() => setOpenBook(null)}
        />
      )}
    </div>
  );
}
