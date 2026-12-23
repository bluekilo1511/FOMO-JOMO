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

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-teal-700">
            <img src="/logo.png" alt="Logo rùa" className="h-8 w-8 rounded-lg object-contain bg-white border border-teal-100" />
            <Heart className="w-4 h-4 text-rose-500" />
            <span>FOMO CHECK – JOMO JOURNEY • Hiểu mình, làm chủ thế giới số</span>
          </div>
          <button onClick={onToggleDemo} className="btn-secondary !py-2 !px-4 text-xs">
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
