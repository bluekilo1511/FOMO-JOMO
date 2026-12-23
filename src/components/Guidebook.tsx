import { useMemo } from "react";
import { Printer, ExternalLink, BookOpen, CalendarCheck, HelpCircle, Award } from "lucide-react";
import { SectionTitle } from "./ui";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { JOMO_DAYS } from "../data/jomo";
import { DAY21_COMMITMENT } from "../data/jomo";
import type { JomoDayRecord, JomoProfile } from "../types";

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

export default function Guidebook() {
  const [records] = useLocalStorage<Record<number, JomoDayRecord>>("fomo_jomo", {});
  const [profile] = useLocalStorage<JomoProfile>("fomo_profile", { name: "", grade: "", school: "", social: "", goal: "" });

  const doneDays = useMemo(() => Object.values(records).filter((r) => r.done).length, [records]);
  const commitment = records[21]?.answers[records[21].answers.length - 1];
  const signed = commitment?.startsWith("signed:") ? commitment.slice(7) : null;

  return (
    <div className="space-y-8">
      <SectionTitle
        title="Cẩm nang tổng kết FOMO – JOMO"
        subtitle="Tài liệu khoa học cô đọng toàn bộ hành trình — có thể in hoặc lưu PDF để đọc lại bất cứ lúc nào."
        icon={<BookOpen className="w-5 h-5" />}
      />

      {/* Heyzine flipbook */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-100">
          <p className="text-sm font-bold text-slate-800">Cẩm nang FOMO – Bản sách lật trang trực quan</p>
          <a
            href="https://heyzine.com/flip-book/e97b50fc14.html"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:underline"
          >
            Mở toàn màn hình <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
        <iframe
          src="https://heyzine.com/flip-book/e97b50fc14.html"
          className="w-full border-0"
          style={{ height: "min(70vh, 600px)", minHeight: 480 }}
          allowFullScreen
          loading="lazy"
          title="Cẩm nang FOMO – JOMO flipbook"
        />
      </div>

      {/* FOMO vs JOMO table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="font-extrabold text-slate-800">Bảng đối chiếu nhanh FOMO – JOMO</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-left">
                <th className="px-5 py-3 font-bold text-slate-500 text-xs uppercase w-32">Tiêu chí</th>
                <th className="px-5 py-3 font-bold text-[#C85A32] text-xs uppercase">FOMO</th>
                <th className="px-5 py-3 font-bold text-[#2D7A68] text-xs uppercase">JOMO</th>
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

      {/* 3-week roadmap */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="font-extrabold text-slate-800 mb-4 flex items-center gap-2"><CalendarCheck className="w-5 h-5 text-teal-700" /> Sơ đồ lộ trình chuyển đổi 3 tuần</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {WEEK_LABELS.map((w, i) => {
            const weekDays = JOMO_DAYS.filter((d) => d.week === i + 1);
            const done = weekDays.filter((d) => records[d.day]?.done).length;
            return (
              <div key={w} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-bold text-slate-800 text-sm">{w}</p>
                  <span className="text-xs font-bold text-teal-700">{done}/7</span>
                </div>
                <ul className="text-xs text-slate-500 space-y-1">
                  {weekDays.slice(0, 3).map((d) => <li key={d.day}>• {d.title}</li>)}
                  <li className="text-slate-400">… và {weekDays.length - 3} ngày nữa</li>
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* Golden rules + principles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="font-extrabold text-slate-800 mb-3 flex items-center gap-2"><HelpCircle className="w-5 h-5 text-[#2D7A68]" /> Quy tắc 3 câu hỏi vàng</h3>
          <ol className="space-y-2.5">
            {GOLDEN_RULES.map((q, i) => (
              <li key={i} className="flex gap-3 text-sm text-slate-600">
                <span className="w-6 h-6 rounded-full bg-[#EAF5F1] text-[#2D7A68] font-extrabold text-xs flex items-center justify-center shrink-0">{i + 1}</span>
                {q}
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="font-extrabold text-slate-800 mb-3">5 nguyên tắc vàng làm chủ thế giới số</h3>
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

      {/* Personal mark */}
      <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/60 p-6">
        <h3 className="font-extrabold text-slate-800 mb-3 flex items-center gap-2"><Award className="w-5 h-5 text-amber-600" /> Dấu ấn hành trình cá nhân</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="rounded-xl bg-white border border-slate-200 p-3">
            <p className="text-2xl font-extrabold text-teal-700">{doneDays}/21</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Ngày đã hoàn thành</p>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-3">
            <p className="text-2xl font-extrabold text-teal-700">{profile.name || "—"}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Người thực hành</p>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-3 col-span-2">
            <p className="text-xs text-slate-600 italic leading-relaxed">
              {signed ? `"${DAY21_COMMITMENT}" — ${signed}` : "Lời cam kết Ngày 21 sẽ xuất hiện tại đây sau khi em hoàn thành hành trình."}
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <button onClick={() => window.print()} className="btn-primary">
          <Printer className="w-4 h-4" /> In / Lưu PDF Cẩm nang
        </button>
      </div>
    </div>
  );
}
