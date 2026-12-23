import { ArrowRight, BookOpen, CalendarCheck, Podcast, LibraryBig, ClipboardCheck } from "lucide-react";
import type { TabId } from "../types";

const STEPS: { id: TabId; num: string; title: string; desc: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "fomo", num: "01", title: "Bách khoa FOMO & JOMO", desc: "Hiểu cơ chế sợ bỏ lỡ và niềm vui khi làm chủ thời gian số.", icon: BookOpen },
  { id: "jomo", num: "02", title: "Trải nghiệm 21 ngày JOMO", desc: "Sổ tay thực hành 3 tuần cùng nhật ký tự phản chiếu mỗi ngày.", icon: CalendarCheck },
  { id: "media", num: "03", title: "Podcast & Video", desc: "Âm thanh và góc nhìn FOMO → JOMO từ nhóm tác giả.", icon: Podcast },
  { id: "guide", num: "04", title: "Cẩm nang tổng kết", desc: "Sách lật trang trực quan và tài liệu tổng hợp in được.", icon: LibraryBig },
  { id: "evaluate", num: "05", title: "Đánh giá sau trải nghiệm", desc: "20 câu hỏi Phụ lục 3 đo năng lực hành vi số của em.", icon: ClipboardCheck },
];

export default function Home({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10">
        <div className="flex flex-col md:flex-row items-start gap-6">
          <div className="flex gap-4 shrink-0">
            <img src="/assets/school-logo.jpg" alt="Logo trường THCS Chu Văn An – Ea Kar" className="h-20 w-20 rounded-2xl object-cover border border-slate-200" />
            <img src="/logo.png" alt="Rùa JOMO" className="h-20 w-20 rounded-2xl object-contain bg-teal-50 border border-teal-100 p-1" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Đề tài nghiên cứu KHKT</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight mt-2">
              Từ FOMO đến JOMO: Đánh giá tác động của "Hội chứng sợ bị bỏ lỡ" và xây dựng mô hình can thiệp phát triển năng lực hành vi số ở học sinh bậc THCS
            </h1>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm text-slate-600">
              <p><span className="font-semibold text-slate-800">Tác giả:</span> Nguyễn Bùi Minh Tuấn, Phan Lê Hoàng Bách</p>
              <p><span className="font-semibold text-slate-800">GVHD:</span> Võ Thị Kim Anh</p>
              <p><span className="font-semibold text-slate-800">Đơn vị:</span> THCS Chu Văn An – Ea Kar</p>
            </div>
            <p className="text-xs text-slate-400 mt-3">Lĩnh vực: Xã hội và Hành vi • Đối tượng: Học sinh lớp 6–9 • Năm học 2025–2026</p>
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section>
        <h2 className="text-xl font-extrabold text-slate-800 mb-1">Lộ trình 5 chặng trải nghiệm</h2>
        <p className="text-sm text-slate-500 mb-5">Bắt đầu từ hiểu bản thân, thực hành 21 ngày, rồi tổng kết và tự đánh giá năng lực số của em.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                onClick={() => onNavigate(s.id)}
                className="group text-left rounded-2xl border border-slate-200 bg-white p-4 hover:border-teal-400 hover:shadow-md transition"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl font-extrabold text-slate-200 group-hover:text-teal-600 transition">{s.num}</span>
                  <Icon className="w-5 h-5 text-teal-700" />
                </div>
                <p className="font-bold text-slate-800 text-sm leading-snug">{s.title}</p>
                <p className="text-xs text-slate-500 mt-1.5 leading-snug">{s.desc}</p>
                <p className="text-xs font-bold text-teal-700 mt-3 flex items-center gap-1 group-hover:gap-2 transition-all">
                  Vào chặng {s.num} <ArrowRight className="w-3.5 h-3.5" />
                </p>
                {i < STEPS.length - 1 && <span className="hidden lg:block absolute" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* What is FOMO/JOMO teaser */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#D96B43]/30 bg-[#FDF1EC] p-6">
          <h3 className="font-extrabold text-[#C85A32] text-lg">FOMO — Sợ bị bỏ lỡ</h3>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Fear of Missing Out: nỗi lo rằng người khác đang có trải nghiệm hay hơn mình, khiến em kiểm tra điện thoại liên tục, so sánh bản thân và khó tập trung.
          </p>
          <button onClick={() => onNavigate("fomo")} className="mt-3 text-sm font-bold text-[#C85A32] hover:underline flex items-center gap-1">
            Tìm hiểu ở Chặng 01 <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="rounded-2xl border border-[#2D7A68]/30 bg-[#EAF5F1] p-6">
          <h3 className="font-extrabold text-[#2D7A68] text-lg">JOMO — Vui khi được chọn</h3>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Joy of Missing Out: niềm vui khi chủ động lựa chọn và không lệ thuộc mạng xã hội — không phải cực đoan tắt máy, mà là làm chủ công nghệ.
          </p>
          <button onClick={() => onNavigate("jomo")} className="mt-3 text-sm font-bold text-[#2D7A68] hover:underline flex items-center gap-1">
            Bắt đầu 21 ngày JOMO <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      <p className="text-center text-xs text-slate-400">
        Website phục vụ giáo dục kỹ năng sống số cho học sinh THCS — mọi nội dung mang tính tham khảo, không thay thế tư vấn chuyên môn.
      </p>
    </div>
  );
}
