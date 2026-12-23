import { useState } from "react";
import { GraduationCap, Home as HomeIcon, Printer, Plus, Trash2, Eye, EyeOff, Users } from "lucide-react";
import { SectionTitle } from "./ui";
import { useLocalStorage } from "../hooks/useLocalStorage";
import type { MailboxPost } from "../types";

const LESSON_PLAN = [
  { phase: "Khởi động", time: "5 phút", title: "Mình đang kết nối hay đang bị MXH điều khiển?", desc: "Chiếu câu hỏi lên bảng, học sinh giơ tay hoặc viết nhanh cảm nhận 1 câu vào sổ." },
  { phase: "Trải nghiệm nhận diện", time: "15 phút", title: "Săn dấu hiệu FOMO của chính mình", desc: "Học sinh dùng Bách khoa FOMO (Chặng 01) tick các dấu hiệu mình hay gặp — hệ thống gợi ý ưu tiên ngày thực hành." },
  { phase: "Thảo luận Hộp thư FOMO", time: "15 phút", title: "Mở thư ẩn danh, thảo luận chung", desc: "Giáo viên mở chế độ 'Chiếu lớp' để đọc các tình huống ẩn danh, lớp cùng nhận diện cơ chế FOMO và cách ứng phó." },
  { phase: "Cam kết hành vi", time: "10 phút", title: "Ký cam kết 21 ngày JOMO", desc: "Học sinh bắt đầu Sổ tay 21 ngày (Chặng 02), ghi nhớ Ngày 21 sẽ ký Lời cam kết hành vi số." },
];

const PARENT_PRINCIPLES = [
  "Lắng nghe trước khi khuyên — hỏi con 'con thấy thế nào?' thay vì 'sao con lại như vậy?'",
  "Đặt thỏa thuận vùng không điện thoại cùng nhau, không áp đặt một chiều",
  "Làm gương: bố mẹ cũng cất điện thoại trong bữa cơm và trước giờ ngủ",
  "Khen nỗ lực nhỏ mỗi ngày thay vì chỉ chú ý thành tích hay điểm số",
  "Cho con quyền nói 'KHÔNG' với trào lưu — tôn trọng ranh giới của con",
];

const AGREEMENT_CLAUSES = [
  "Phòng ngủ của con là vùng không điện thoại sau 21h30 — điện thoại sạc ở phòng khách.",
  "Bữa cơm tối cả nhà không dùng điện thoại — kể cho nhau nghe 1 điều vui trong ngày.",
  "Con được dùng điện thoại đúng mục đích học tập và liên lạc khẩn cấp trong giờ quy định.",
  "Hai bên cùng nhau rà soát và điều chỉnh thỏa thuận sau mỗi 2 tuần.",
];

export default function PartnersHub() {
  const [tab, setTab] = useState<"teacher" | "parent">("teacher");
  const [posts, setPosts] = useLocalStorage<MailboxPost[]>("fomo_mailbox", []);
  const [draft, setDraft] = useState("");
  const [showAll, setShowAll] = useState(false);

  const addPost = () => {
    const text = draft.trim();
    if (!text) return;
    setPosts((prev) => [{
      id: `m${Date.now()}`,
      situation: text,
      feelings: "",
      mine: false,
      createdAt: Date.now(),
    } as MailboxPost & { createdAt: number }, ...prev].slice(0, 50));
    setDraft("");
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Góc Đồng hành — Giáo viên & Phụ huynh"
        subtitle="Tài liệu và công cụ hỗ trợ nhà trường, gia đình đồng hành cùng học sinh thực hành JOMO."
        icon={<Users className="w-5 h-5" />}
      />

      <div className="flex gap-2">
        <button
          onClick={() => setTab("teacher")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold transition ${
            tab === "teacher" ? "bg-[#236B5B] text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-[#236B5B]"
          }`}
        >
          <GraduationCap className="w-4 h-4" /> Dành cho Giáo viên
        </button>
        <button
          onClick={() => setTab("parent")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold transition ${
            tab === "parent" ? "bg-[#236B5B] text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-[#236B5B]"
          }`}
        >
          <HomeIcon className="w-4 h-4" /> Dành cho Phụ huynh
        </button>
      </div>

      {tab === "teacher" && (
        <div className="space-y-6">
          {/* Khung tiết học 45 phút */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h3 className="font-display font-bold text-lg text-slate-800">Tiết sinh hoạt lớp / chuyên đề 45 phút</h3>
            <p className="text-sm text-slate-500 mt-1 italic">"Mình đang kết nối hay đang bị MXH điều khiển?"</p>
            <div className="mt-5 space-y-0 divide-y divide-slate-100">
              {LESSON_PLAN.map((p, i) => (
                <div key={i} className="flex gap-4 py-4">
                  <div className="shrink-0 w-24 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#236B5B]">{p.phase}</p>
                    <p className="font-mono text-sm font-bold text-slate-700 mt-0.5">{p.time}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-800 text-sm">{p.title}</p>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hộp thư FOMO ẩn danh */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <h3 className="font-display font-bold text-lg text-slate-800">Hộp thư FOMO ẩn danh</h3>
              <button
                onClick={() => setShowAll((s) => !s)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#236B5B] hover:underline"
              >
                {showAll ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showAll ? "Ẩn danh" : "Chiếu lớp"}
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Học sinh gõ tình huống gây lo âu/áp lực trên mạng — lưu hoàn toàn trên máy, không gửi đi đâu. Giáo viên dùng chế độ "Chiếu lớp" để mở thảo luận chung.
            </p>
            <div className="flex gap-2">
              <input
                className="input flex-1"
                placeholder="Tình huống của em (vd: thấy bạn bè đi chơi xa không rủ mình…)"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addPost()}
                maxLength={300}
              />
              <button onClick={addPost} className="btn-primary !py-2.5 !px-4 text-sm shrink-0">
                <Plus className="w-4 h-4" /> Gửi ẩn danh
              </button>
            </div>
            {posts.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">Chưa có thư nào — mời học sinh chia sẻ tình huống của em.</p>
            ) : (
              <ul className="mt-4 space-y-2 max-h-72 overflow-y-auto">
                {posts.map((p) => (
                  <li key={p.id} className="rounded-xl border border-slate-100 bg-[#F8F6F1] px-4 py-3 flex items-start gap-3">
                    <span className="text-[10px] font-mono font-bold text-slate-400 shrink-0 mt-0.5">#{p.id.slice(1)}</span>
                    <p className={`text-sm flex-1 leading-relaxed ${showAll ? "text-slate-800" : "text-slate-500"}`}>
                      {showAll ? p.situation : "••••••••••••••••••••••••••••••••"}
                    </p>
                    <button
                      onClick={() => setPosts((prev) => prev.filter((x) => x.id !== p.id))}
                      className="text-slate-300 hover:text-red-500 transition shrink-0"
                      aria-label="Xóa"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {posts.length > 0 && (
              <button onClick={() => setPosts([])} className="mt-3 text-xs font-bold text-red-500 hover:underline">
                Xóa toàn bộ thư
              </button>
            )}
          </div>
        </div>
      )}

      {tab === "parent" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h3 className="font-display font-bold text-lg text-slate-800">5 nguyên tắc đồng hành cùng con tuổi THCS</h3>
            <p className="text-sm text-slate-500 mt-1">Đồng hành — không cấm đoán cực đoan:</p>
            <ol className="mt-4 space-y-2.5">
              {PARENT_PRINCIPLES.map((p, i) => (
                <li key={i} className="flex gap-3 text-sm text-slate-700 leading-relaxed">
                  <span className="shrink-0 w-6 h-6 rounded-full bg-[#EBF4F1] border border-[#236B5B]/30 text-[#236B5B] text-xs font-bold flex items-center justify-center">{i + 1}</span>
                  {p}
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-2xl border-2 border-[#236B5B]/30 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-display font-bold text-lg text-slate-800">Thỏa thuận "Vùng không điện thoại" của gia đình</h3>
                <p className="text-xs text-slate-500 mt-0.5">In ra ký cùng con — cam kết chung, không phải luật áp đặt.</p>
              </div>
              <button onClick={() => window.print()} className="btn-secondary !py-2 !px-4 text-xs">
                <Printer className="w-4 h-4" /> In thỏa thuận
              </button>
            </div>
            <ul className="space-y-2.5">
              {AGREEMENT_CLAUSES.map((c, i) => (
                <li key={i} className="flex gap-3 text-sm text-slate-700 leading-relaxed">
                  <span className="mt-0.5 w-4 h-4 rounded border-2 border-[#236B5B] shrink-0" />
                  {c}
                </li>
              ))}
            </ul>
            <div className="mt-6 grid grid-cols-2 gap-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-6">Con cam kết</p>
                <div className="border-b border-slate-300 pb-1 text-center text-sm italic text-slate-500">(ký tên)</div>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-6">Cha mẹ / Người giám hộ</p>
                <div className="border-b border-slate-300 pb-1 text-center text-sm italic text-slate-500">(ký tên)</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
