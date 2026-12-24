import { ShieldCheck, RotateCcw, Sparkles, Heart } from "lucide-react";

export default function Footer({
  demoMode,
  onToggleDemo,
}: {
  demoMode: boolean;
  onToggleDemo: () => void;
}) {
  return (
    <footer className="mt-16 border-t border-teal-100 bg-white">
      <div className="max-w-6xl mx-auto px-4 py-10 space-y-6">
        <div className="rounded-2xl bg-teal-50 border border-teal-200 p-5 flex items-start gap-4">
          <ShieldCheck className="w-8 h-8 text-teal-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-teal-900 mb-1">Nguyên tắc của chúng mình</p>
            <p className="text-sm text-teal-800 leading-relaxed">
              FOMO CHECK – JOMO JOURNEY là công cụ <strong>giáo dục và tự đánh giá</strong> cho học
              sinh THCS. Ứng dụng không chẩn đoán bệnh tâm lý, không dán nhãn, không thu thập dữ
              liệu cá nhân. Mục tiêu không phải bỏ mạng xã hội, mà là giúp em có{" "}
              <strong>khả năng tự chủ và lựa chọn phù hợp</strong>.
            </p>
          </div>
        </div>

        <div id="ve-de-tai" className="rounded-2xl border border-slate-200 bg-[#F8F6F1] p-5 flex flex-col sm:flex-row items-start gap-4 scroll-mt-24">
          <img src="/assets/school-logo.jpg" alt="Logo Trường THCS Chu Văn An – Ea Kar" className="h-16 w-16 rounded-xl object-cover border border-slate-200 shrink-0" />
          <div className="text-sm text-slate-600 leading-relaxed">
            <p className="font-bold text-slate-800 mb-1">Đề tài nghiên cứu khoa học</p>
            <p className="italic text-slate-700">"Từ FOMO đến JOMO: Đánh giá tác động của 'Hội chứng sợ bị bỏ lỡ' và xây dựng mô hình can thiệp phát triển năng lực hành vi số ở học sinh bậc THCS"</p>
            <p className="mt-1">Lĩnh vực: Xã hội và Hành vi • Đối tượng: Học sinh lớp 6–9 • Năm học 2025 – 2026</p>
            <p className="mt-1">Tác giả: <strong>Nguyễn Bùi Minh Tuấn</strong>, <strong>Phan Lê Hoàng Bách</strong> — Giáo viên hướng dẫn: <strong>Võ Thị Kim Anh</strong></p>
            <p>Trường THCS Chu Văn An – Ea Kar</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-teal-700">
            <img src="/logo.png" alt="Logo rùa" className="h-8 w-8 rounded-lg object-contain bg-white border border-teal-100" />
            <Heart className="w-4 h-4 text-rose-500" />
            <span>FOMO CHECK – JOMO JOURNEY • Hiểu mình, làm chủ thế giới số</span>
          </div>
          <button onClick={onToggleDemo} className="btn-secondary !py-2 !px-4 text-xs no-print">
            {demoMode ? <RotateCcw className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            {demoMode ? "Xóa dữ liệu mẫu & dữ liệu của em" : "Bật chế độ dữ liệu mẫu"}
          </button>
        </div>
        <p className="text-center text-xs text-teal-400">
          Dữ liệu lưu trữ cục bộ trên thiết bị • Không cần tài khoản • Dành cho mục đích giáo dục
        </p>
      </div>
    </footer>
  );
}
