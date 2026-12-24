import { ArrowRight, Gamepad2 } from "lucide-react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import type { TabId, JomoDayRecord, AssessmentRecord } from "../types";

const STEPS: { id: TabId; num: string; title: string; desc: string }[] = [
  { id: "fomo", num: "01", title: "Bách khoa", desc: "Nhận diện dấu hiệu và thoát bẫy." },
  { id: "jomo", num: "02", title: "Sổ tay 21 ngày", desc: "Thực hành 3 tuần kèm nhật ký." },
  { id: "media", num: "03", title: "Podcast & Video", desc: "Âm thanh và chuyện FOMO → JOMO." },
  { id: "guide", num: "04", title: "Cẩm nang", desc: "Hai cuốn sách lật trang thật." },
  { id: "evaluate", num: "05", title: "Đánh giá", desc: "20 câu nhìn lại năng lực số." },
];

const STEP_COLORS = [
  { num: "text-[#F06438]", band: "bg-[#FDEEE7] border-[#F06438]/25", arrow: "text-[#F06438] group-hover:gap-2" },
  { num: "text-[#0F8B74]", band: "bg-[#DFF5EE] border-[#0F8B74]/25", arrow: "text-[#0F8B74] group-hover:gap-2" },
  { num: "text-[#3B82F6]", band: "bg-[#E8F0FE] border-[#3B82F6]/25", arrow: "text-[#3B82F6] group-hover:gap-2" },
  { num: "text-[#B8860B]", band: "bg-[#FFF3D6] border-[#F7B731]/50", arrow: "text-[#B8860B] group-hover:gap-2" },
  { num: "text-[#8B5CF6]", band: "bg-[#F0EBFE] border-[#8B5CF6]/25", arrow: "text-[#8B5CF6] group-hover:gap-2" },
];

export default function Home({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [jomoRecords] = useLocalStorage<Record<number, JomoDayRecord>>("fomo_jomo", {});
  const [assessments] = useLocalStorage<AssessmentRecord[]>("fomo_assessments", []);

  const doneDays = Object.values(jomoRecords).filter((r) => r.done).length;
  const day21Signed = !!jomoRecords[21]?.done;
  const lastAssessment = assessments[assessments.length - 1];
  const lastScore = lastAssessment ? lastAssessment.scores.reduce((a, b) => a + b, 0) : null;

  const stepMeta = (id: TabId): string | null => {
    if (id === "jomo") return `Đã hoàn thành ${doneDays}/21 ngày`;
    if (id === "guide") return day21Signed ? "Đã ký cam kết Ngày 21" : "Chưa ký cam kết";
    if (id === "evaluate") return lastScore != null ? `Điểm gần nhất: ${lastScore}/100` : "Chưa thực hiện";
    return null;
  };

  return (
    <div className="space-y-10">
      {/* Hero tươi tắn — rùa JOMO bên phải, lộ trình thấy ngay */}
      <section className="rounded-3xl bg-[#DFF5EE] border border-[#0F8B74]/15 px-6 sm:px-10 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 items-center">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src="/assets/school-logo.jpg" alt="Logo Trường THCS Chu Văn An – Ea Kar" className="h-10 w-10 rounded-full object-cover border border-white/70 shadow-sm" />
              <img src="/logo.png" alt="Rùa JOMO" className="h-10 w-10 rounded-full object-contain bg-white/70 p-0.5" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#0B6E5E]/60">
                Dự án KHKT • THCS Chu Văn An – Ea Kar
              </span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
              FOMO CHECK<span className="text-[#F06438]"> – </span>JOMO JOURNEY
            </h1>
            <p className="mt-2.5 text-base sm:text-lg text-slate-600 leading-relaxed">
              Hiểu mình, làm chủ thế giới số.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate("fomo")}
                className="inline-flex items-center gap-2 rounded-full bg-[#F06438] px-6 py-3 text-sm font-bold text-white hover:brightness-95 transition"
              >
                Bắt đầu ngay <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate("jomo")}
                className="inline-flex items-center gap-2 rounded-full bg-white border border-[#0F8B74]/25 px-6 py-3 text-sm font-bold text-[#0B6E5E] hover:border-[#0F8B74] transition"
              >
                Tiếp tục Sổ tay {doneDays > 0 ? `(${Math.min(doneDays + 1, 21)}/21)` : "(Ngày 1/21)"}
              </button>
              <button
                onClick={() => onNavigate("game")}
                className="inline-flex items-center gap-2 rounded-full bg-[#F7B731]/25 border border-[#F7B731] px-5 py-3 text-sm font-bold text-[#9a6b00] hover:bg-[#F7B731]/40 transition"
              >
                <Gamepad2 className="w-4 h-4" /> Chơi Game
              </button>
              <a
                href="#ve-de-tai"
                onClick={(e) => { e.preventDefault(); document.getElementById("ve-de-tai")?.scrollIntoView({ behavior: "smooth" }); }}
                className="ml-auto text-xs font-semibold text-[#0B6E5E]/60 hover:text-[#0F8B74] underline underline-offset-4 transition"
              >
                Về đề tài
              </a>
            </div>
          </div>
          <img
            src="/logo.png"
            alt="Rùa JOMO"
            className="hidden lg:block w-44 h-44 xl:w-52 xl:h-52 object-contain drop-shadow-lg select-none"
          />
        </div>
      </section>

      {/* Roadmap: 3 thẻ trên + 2 thẻ rộng dưới, nút luôn thẳng hàng ở đáy */}
      <section>
        <h2 className="text-xl font-extrabold text-slate-800 mb-1">Lộ trình 5 chặng trải nghiệm</h2>
        <p className="text-sm text-slate-500 mb-5">Bắt đầu từ hiểu bản thân, thực hành 21 ngày, rồi tổng kết và tự đánh giá năng lực số của em.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {STEPS.map((s, i) => {
            const meta = stepMeta(s.id);
            const c = STEP_COLORS[i];
            return (
              <button
                key={s.id}
                onClick={() => onNavigate(s.id)}
                className={`group text-left rounded-2xl border p-5 hover:shadow-md transition flex flex-col justify-between h-full ${c.band}`}
              >
                <div>
                  <span className={`font-mono text-3xl font-extrabold ${c.num}`}>{s.num}</span>
                  <p className="font-bold text-slate-800 leading-snug mt-2">{s.title}</p>
                  <p className="text-sm text-slate-600 mt-1 leading-snug">{s.desc}</p>
                  {meta && (
                    <p className="mt-3 inline-flex items-center rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                      {meta}
                    </p>
                  )}
                </div>
                <p className={`text-sm font-bold mt-4 flex items-center gap-1 transition-all ${c.arrow}`}>
                  Vào chặng {s.num} <ArrowRight className="w-4 h-4" />
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Teaser FOMO / JOMO */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#F06438]/30 bg-[#FDEEE7] p-6">
          <h3 className="font-extrabold text-[#F06438] text-lg">FOMO — Sợ bị bỏ lỡ</h3>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Fear of Missing Out: nỗi lo rằng người khác đang có trải nghiệm hay hơn mình, khiến em kiểm tra điện thoại liên tục, so sánh bản thân và khó tập trung.
          </p>
          <button onClick={() => onNavigate("fomo")} className="mt-3 text-sm font-bold text-[#F06438] hover:underline flex items-center gap-1">
            Tìm hiểu ở Chặng 01 <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="rounded-2xl border border-[#0F8B74]/30 bg-[#DFF5EE] p-6">
          <h3 className="font-extrabold text-[#0F8B74] text-lg">JOMO — Vui khi được chọn</h3>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Joy of Missing Out: niềm vui khi chủ động lựa chọn và không lệ thuộc mạng xã hội — không phải cực đoan tắt máy, mà là làm chủ công nghệ.
          </p>
          <button onClick={() => onNavigate("jomo")} className="mt-3 text-sm font-bold text-[#0F8B74] hover:underline flex items-center gap-1">
            Bắt đầu 21 ngày JOMO <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Góc đồng hành — dự phòng mở rộng */}
      <section className="rounded-2xl border border-dashed border-slate-300 bg-white/60 px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1">
          <p className="text-sm font-bold text-slate-800">Dành cho Giáo viên & Phụ huynh <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">Sắp ra mắt</span></p>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
            Tài liệu hướng dẫn đồng hành cùng học sinh thực hành JOMO tại trường học và gia đình.
          </p>
        </div>
      </section>

      <p className="text-center text-xs text-slate-400">
        Website phục vụ giáo dục kỹ năng sống số cho học sinh THCS — mọi nội dung mang tính tham khảo, không thay thế tư vấn chuyên môn.
      </p>
    </div>
  );
}
