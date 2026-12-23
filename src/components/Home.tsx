import { ArrowRight, BookOpen, CalendarCheck, Podcast, LibraryBig, ClipboardCheck, GraduationCap } from "lucide-react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import type { TabId, JomoDayRecord, AssessmentRecord } from "../types";

const STEPS: { id: TabId; num: string; title: string; desc: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "fomo", num: "01", title: "Bách khoa FOMO & JOMO", desc: "Hiểu cơ chế sợ bỏ lỡ và niềm vui khi làm chủ thời gian số.", icon: BookOpen },
  { id: "jomo", num: "02", title: "Trải nghiệm 21 ngày JOMO", desc: "Sổ tay thực hành 3 tuần cùng nhật ký tự phản chiếu mỗi ngày.", icon: CalendarCheck },
  { id: "media", num: "03", title: "Podcast & Video", desc: "Âm thanh và góc nhìn FOMO → JOMO từ nhóm tác giả.", icon: Podcast },
  { id: "guide", num: "04", title: "Cẩm nang tổng kết", desc: "Sách lật trang trực quan và tài liệu tổng hợp in được.", icon: LibraryBig },
  { id: "evaluate", num: "05", title: "Đánh giá sau trải nghiệm", desc: "20 câu hỏi giúp em nhìn lại mức độ tự chủ và năng lực hành vi số sau trải nghiệm.", icon: ClipboardCheck },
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
      {/* Hero: học sinh là trung tâm, thông tin đề tài xếp gọn bên cạnh */}
      <section className="rounded-3xl border border-slate-200 bg-white overflow-hidden">
        <div className="grid lg:grid-cols-5">
          <div className="lg:col-span-3 p-6 sm:p-10 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-5">
              <img src="/assets/school-logo.jpg" alt="Logo Trường THCS Chu Văn An – Ea Kar" className="h-12 w-12 rounded-full object-cover border border-slate-200" />
              <img src="/logo.png" alt="Rùa JOMO" className="h-12 w-12 rounded-full object-contain bg-[#EBF4F1] border border-[#236B5B]/20 p-0.5" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                Dự án KHKT • THCS Chu Văn An – Ea Kar
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
              Vượt bẫy FOMO – JOMO Journey
            </h1>
            <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Hiểu cảm xúc của mình trước mạng xã hội, thực hành 21 ngày sống chủ động và tận hưởng cuộc sống thực tế.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => onNavigate("fomo")}
                className="inline-flex items-center gap-2 rounded-full bg-[#236B5B] px-6 py-3 text-sm font-bold text-white hover:bg-[#256B5C] transition"
              >
                Bắt đầu Chặng 01 <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate("jomo")}
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-6 py-3 text-sm font-bold text-slate-700 hover:border-[#236B5B] hover:text-[#236B5B] transition"
              >
                Tiếp tục Sổ tay {doneDays > 0 ? `(Ngày ${Math.min(doneDays + 1, 21)}/21)` : "(Ngày 1/21)"}
              </button>
            </div>
          </div>
          <div className="lg:col-span-2 border-t lg:border-t-0 lg:border-l border-slate-200 bg-[#F8F6F1] p-6 sm:p-8 flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-3">
              <GraduationCap className="w-4 h-4 text-[#236B5B]" />
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#236B5B]">Đề tài nghiên cứu KHKT</p>
            </div>
            <p className="text-sm sm:text-[15px] font-semibold text-slate-800 leading-snug italic">
              "Từ FOMO đến JOMO: Đánh giá tác động của 'Hội chứng sợ bị bỏ lỡ' và xây dựng mô hình can thiệp phát triển năng lực hành vi số ở học sinh bậc THCS"
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4">
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Tác giả</dt>
                <dd className="text-sm text-slate-700 mt-0.5 leading-snug">Nguyễn Bùi Minh Tuấn<br />Phan Lê Hoàng Bách</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-400">GVHD</dt>
                <dd className="text-sm text-slate-700 mt-0.5 leading-snug">Võ Thị Kim Anh</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Đơn vị</dt>
                <dd className="text-sm text-slate-700 mt-0.5 leading-snug">THCS Chu Văn An – Ea Kar</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Lĩnh vực & Đối tượng</dt>
                <dd className="text-sm text-slate-700 mt-0.5 leading-snug">Xã hội và Hành vi • HS lớp 6–9 • 2025–2026</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Roadmap: 3 thẻ trên + 2 thẻ rộng dưới, nút luôn thẳng hàng ở đáy */}
      <section>
        <h2 className="text-xl font-extrabold text-slate-800 mb-1">Lộ trình 5 chặng trải nghiệm</h2>
        <p className="text-sm text-slate-500 mb-5">Bắt đầu từ hiểu bản thân, thực hành 21 ngày, rồi tổng kết và tự đánh giá năng lực số của em.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const meta = stepMeta(s.id);
            const wide = i >= 3;
            return (
              <button
                key={s.id}
                onClick={() => onNavigate(s.id)}
                className={`group text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-teal-400 hover:shadow-md transition flex flex-col justify-between h-full ${wide ? "sm:col-span-2 lg:col-span-3" : "lg:col-span-2"}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xl font-extrabold text-slate-200 group-hover:text-teal-600 transition">{s.num}</span>
                    <Icon className="w-5 h-5 text-teal-700" />
                  </div>
                  <p className="font-bold text-slate-800 leading-snug">{s.title}</p>
                  <p className="text-sm text-slate-500 mt-1.5 leading-snug">{s.desc}</p>
                  {meta && (
                    <p className="mt-3 inline-flex items-center rounded-full bg-[#EBF4F1] px-2.5 py-1 text-[11px] font-semibold text-[#236B5B]">
                      {meta}
                    </p>
                  )}
                </div>
                <p className="text-sm font-bold text-teal-700 mt-4 flex items-center gap-1 group-hover:gap-2 transition-all">
                  Vào chặng {s.num} <ArrowRight className="w-4 h-4" />
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Teaser FOMO / JOMO */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#B84E28]/30 bg-[#FAF0EB] p-6">
          <h3 className="font-extrabold text-[#B84E28] text-lg">FOMO — Sợ bị bỏ lỡ</h3>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Fear of Missing Out: nỗi lo rằng người khác đang có trải nghiệm hay hơn mình, khiến em kiểm tra điện thoại liên tục, so sánh bản thân và khó tập trung.
          </p>
          <button onClick={() => onNavigate("fomo")} className="mt-3 text-sm font-bold text-[#B84E28] hover:underline flex items-center gap-1">
            Tìm hiểu ở Chặng 01 <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="rounded-2xl border border-[#236B5B]/30 bg-[#EBF4F1] p-6">
          <h3 className="font-extrabold text-[#236B5B] text-lg">JOMO — Vui khi được chọn</h3>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Joy of Missing Out: niềm vui khi chủ động lựa chọn và không lệ thuộc mạng xã hội — không phải cực đoan tắt máy, mà là làm chủ công nghệ.
          </p>
          <button onClick={() => onNavigate("jomo")} className="mt-3 text-sm font-bold text-[#236B5B] hover:underline flex items-center gap-1">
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
