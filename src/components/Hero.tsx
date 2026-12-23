import { ArrowDown, BookOpen, Compass, Smartphone, HeartHandshake, ClipboardCheck, CalendarCheck } from "lucide-react";
import type { TabId } from "../types";

export default function Hero({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  return (
    <section className="relative overflow-hidden">
      {/* decorative blobs */}
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-teal-200/40 blur-3xl" />
      <div className="absolute top-40 -left-32 w-80 h-80 rounded-full bg-indigo-200/30 blur-3xl" />
      <div className="absolute bottom-0 right-1/3 w-64 h-64 rounded-full bg-amber-200/30 blur-3xl" />

      <div className="relative max-w-6xl mx-auto px-4 pt-12 pb-10 sm:pt-16 sm:pb-14 text-center">
        <div className="inline-flex items-center gap-2 bg-white border border-amber-200 rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold text-amber-700 shadow-card mb-6">
          <Compass className="w-4 h-4" />
          Dành cho học sinh THCS (11–15 tuổi)
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-teal-900 leading-tight tracking-tight">
          Mình đang <span className="text-teal-600">kết nối</span> hay đang bị
          <br className="hidden sm:block" /> mạng xã hội{" "}
          <span className="text-amber-500">điều khiển</span>?
        </h1>

        <p className="mt-5 max-w-2xl mx-auto text-base sm:text-lg text-teal-800/80 leading-relaxed">
          FOMO CHECK – JOMO JOURNEY là hành trình tự khám phá dành cho em: hiểu FOMO là gì,
          nhận diện cảm xúc của mình, và học cách <strong>chủ động lựa chọn</strong> khi dùng
          thế giới số — không áp lực, không phán xét.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button onClick={() => onNavigate("game")} className="btn-primary text-base px-8 py-3.5 w-full sm:w-auto">
            <Smartphone className="w-5 h-5" />
            Bắt đầu trò chơi tình huống
          </button>
          <button onClick={() => onNavigate("encyclopedia")} className="btn-secondary text-base px-8 py-3.5 w-full sm:w-auto">
            <BookOpen className="w-5 h-5" />
            Đọc Bách khoa FOMO
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto text-left">
          {[
            { icon: HeartHandshake, text: "Sống một ngày trong phòng học ấm cúng: học bài, lướt mạng, đi ngủ" },
            { icon: ClipboardCheck, text: "Tự đánh giá FOMO bằng 12 câu hỏi thân thiện" },
            { icon: CalendarCheck, text: "Hành trình 21 ngày xây dựng JOMO từng bước nhỏ" },
          ].map((f, i) => (
            <div key={i} className="card p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-teal-100 flex items-center justify-center text-teal-700 shrink-0">
                <f.icon className="w-5 h-5" />
              </div>
              <p className="text-sm text-teal-800 font-medium leading-snug">{f.text}</p>
            </div>
          ))}
        </div>

        <button
          onClick={() => onNavigate("game")}
          className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-teal-600 hover:text-teal-800 transition"
        >
          Cuộn xuống để chơi ngay <ArrowDown className="w-4 h-4 animate-bounce" />
        </button>
      </div>
    </section>
  );
}
