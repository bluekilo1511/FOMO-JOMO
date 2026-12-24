import { useMemo, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Cell,
} from "recharts";
import { Mail, NotebookPen, Send, Heart, ChevronDown, Inbox, Sparkles } from "lucide-react";
import { askJomoCoach } from "./JomoCoach";
import { EMOTION_OPTIONS, TRIGGER_OPTIONS } from "../data/assessment";
import { MAILBOX_SEED } from "../data/jomo";
import { useLocalStorage } from "../hooks/useLocalStorage";
import type { JournalEntry, MailboxPost } from "../types";
import { SectionTitle, DisclaimerBanner } from "./ui";

const TRIGGER_COLORS: Record<string, string> = {
  "So sánh xã hội": "#6366F1",
  "Thông báo": "#14B8A6",
  "Áp lực bạn bè": "#F2A922",
  "Khác": "#8B5CF6",
};

const EMPATHY_TIPS: Record<string, string> = {
  "So sánh xã hội":
    "Bạn không hề 'kém' — bạn chỉ đang so sánh hậu trường của mình với sân khấu của người khác. Mỗi người đều có câu chuyện riêng.",
  "Thông báo":
    "Thông báo chỉ là thông tin, không phải mệnh lệnh. Bạn có quyền chọn khi nào xem — và có thể tắt bớt để giữ sự bình yên.",
  "Áp lực bạn bè":
    "Từ chối khéo là một kỹ năng. Bạn có thể nói ngắn gọn: 'Mình thấy chưa phù hợp, mình chơi trò khác nha?' — bạn bè tử tế sẽ hiểu.",
  "Khác":
    "Cảm xúc của bạn là hoàn toàn hợp lệ. Hãy thử hít thở sâu, đặt điện thoại xuống và nghĩ xem điều gì thực sự quan trọng với bạn lúc này.",
};

export default function Journal() {
  const [tab, setTab] = useState<"journal" | "mailbox">("journal");
  return (
    <div className="space-y-6">
      <SectionTitle
        title="Nhật ký & Hộp thư"
        subtitle="Ghi lại cảm xúc số của em và đọc những chia sẻ ẩn danh từ các bạn cùng trang lứa."
        icon={<NotebookPen className="w-5 h-5" />}
      />
      <DisclaimerBanner compact />

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setTab("journal")}
          className={`chip !px-5 !py-2.5 text-sm ${tab === "journal" ? "bg-teal-600 border-teal-600 text-white" : "bg-white border-teal-200 text-teal-700"}`}
        >
          <NotebookPen className="w-4 h-4" /> Nhật ký cảm xúc số
        </button>
        <button
          onClick={() => setTab("mailbox")}
          className={`chip !px-5 !py-2.5 text-sm ${tab === "mailbox" ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-indigo-200 text-indigo-700"}`}
        >
          <Inbox className="w-4 h-4" /> Hộp thư FOMO ẩn danh
        </button>
      </div>

      {tab === "journal" ? <JournalTab /> : <MailboxTab />}
    </div>
  );
}

/* ================= JOURNAL TAB ================= */
function JournalTab() {
  const [entries, setEntries] = useLocalStorage<JournalEntry[]>("fomo_journal", []);
  const [situation, setSituation] = useState("");
  const [emotion, setEmotion] = useState("");
  const [behavior, setBehavior] = useState("");
  const [trigger, setTrigger] = useState("");

  const stats = useMemo(() => {
    const counts: Record<string, number> = {};
    entries.forEach((e) => {
      counts[e.trigger] = (counts[e.trigger] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value, fill: TRIGGER_COLORS[name] ?? "#8B5CF6" }))
      .sort((a, b) => b.value - a.value);
  }, [entries]);

  const submit = () => {
    if (!situation.trim() || !emotion) return;
    setEntries((prev) => [
      {
        id: Date.now().toString(),
        situation: situation.trim(),
        emotion,
        behavior: behavior.trim(),
        trigger: trigger || "Khác",
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    setSituation(""); setEmotion(""); setBehavior(""); setTrigger("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Form */}
      <div className="card p-6 space-y-4 lg:col-span-2 h-fit">
        <h3 className="font-bold text-teal-900">Ghi lại một khoảnh khắc</h3>
        <div>
          <label className="label">Tình huống gặp phải trên MXH</label>
          <textarea
            className="input min-h-[80px] resize-y"
            placeholder="Ví dụ: Thấy bạn bè đi chơi mà không rủ mình..."
            value={situation}
            onChange={(e) => setSituation(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Cảm xúc của em</label>
          <div className="flex flex-wrap gap-2">
            {EMOTION_OPTIONS.map((o) => (
              <button
                key={o.label}
                onClick={() => setEmotion(o.emoji + " " + o.label)}
                className={`chip ${emotion === o.emoji + " " + o.label ? "bg-teal-600 border-teal-600 text-white" : "bg-white border-teal-200 text-teal-700 hover:border-teal-400"}`}
              >
                {o.emoji} {o.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="label">Hành vi em đã làm</label>
          <input
            className="input"
            placeholder="Ví dụ: Mở điện thoại xem story liên tục..."
            value={behavior}
            onChange={(e) => setBehavior(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Tác nhân kích hoạt</label>
          <div className="flex flex-wrap gap-2">
            {TRIGGER_OPTIONS.map((t) => (
              <button
                key={t}
                onClick={() => setTrigger(t)}
                className={`chip ${trigger === t ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-indigo-200 text-indigo-700 hover:border-indigo-400"}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <button onClick={submit} disabled={!situation.trim() || !emotion} className="btn-primary w-full disabled:opacity-40">
          <Send className="w-4 h-4" /> Lưu vào nhật ký
        </button>
      </div>

      {/* Stats + list */}
      <div className="lg:col-span-3 space-y-6">
        <div className="card p-6">
          <h3 className="font-bold text-teal-900 mb-1">Tác nhân kích hoạt thường gặp</h3>
          <p className="text-sm text-teal-600 mb-4">Những gì khiến em dễ bị FOMO nhất — hãy nhận diện để kiểm soát tốt hơn.</p>
          {stats.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-teal-500 text-sm border-2 border-dashed border-teal-200 rounded-xl">
              Chưa có dữ liệu — hãy ghi nhật ký đầu tiên nhé!
            </div>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#D9F2EA" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: "#146552" }} />
                  <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11, fill: "#146552" }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #B3E5D5", fontSize: 12 }} />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                    {stats.map((s) => (
                      <Cell key={s.name} fill={s.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h3 className="font-bold text-teal-900">Nhật ký gần đây ({entries.length})</h3>
          {entries.length === 0 && (
            <div className="card p-8 text-center text-teal-500 text-sm">
              Nhật ký còn trống. Mỗi lần cảm thấy FOMO, hãy ghi lại để hiểu bản thân hơn nhé!
            </div>
          )}
          {entries.map((e) => (
            <div key={e.id} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-semibold text-teal-900">{e.situation}</p>
                <span className="text-xs text-teal-400 shrink-0">
                  {new Date(e.createdAt).toLocaleDateString("vi-VN")}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {e.emotion && <span className="chip bg-teal-50 border-teal-200 text-teal-700 !py-1 !px-2.5 text-[11px]">{e.emotion}</span>}
                {e.trigger && <span className="chip bg-indigo-50 border-indigo-200 text-indigo-700 !py-1 !px-2.5 text-[11px]">{e.trigger}</span>}
                {e.behavior && <span className="chip bg-amber-50 border-amber-200 text-amber-700 !py-1 !px-2.5 text-[11px]">{e.behavior}</span>}
              </div>
            </div>
          ))}
          {entries.length > 0 && (
            <button
              onClick={() => {
                const e = entries[0];
                askJomoCoach(
                  "journal_reflect",
                  `Nhật ký gần nhất của mình: tình huống "${e.situation}", cảm xúc "${e.emotion}", hành vi "${e.behavior}", tác nhân "${e.trigger}". Mình đã có ${entries.length} mục nhật ký. Hãy phản hồi và gợi ý giúp mình.`
                );
              }}
              className="btn-secondary w-full !py-2.5 text-sm"
            >
              <Sparkles className="w-4 h-4" /> Nhờ Rùa JOMO phản hồi nhật ký của mình
            </button>
          )}
          {entries.length > 0 && (
            <button onClick={() => setEntries([])} className="text-xs text-teal-500 hover:text-rose-500 underline">
              Xóa toàn bộ nhật ký
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ================= MAILBOX TAB ================= */
function MailboxTab() {
  const [posts, setPosts] = useLocalStorage<MailboxPost[]>("fomo_mailbox", []);
  const [situation, setSituation] = useState("");
  const [feelings, setFeelings] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const allPosts: MailboxPost[] = useMemo(() => {
    const seeds: MailboxPost[] = MAILBOX_SEED.map((s) => ({ ...s, mine: false }));
    return [...posts, ...seeds];
  }, [posts]);

  const submit = () => {
    if (!situation.trim()) return;
    setPosts((prev) => [
      {
        id: "u-" + Date.now(),
        situation: situation.trim(),
        feelings: feelings.trim() || "Không rõ",
        createdAt: Date.now(),
        mine: true,
      },
      ...prev,
    ]);
    setSituation(""); setFeelings(""); setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Submit form */}
      <div className="card p-6 space-y-4 h-fit">
        <h3 className="font-bold text-teal-900 flex items-center gap-2">
          <Send className="w-4 h-4 text-indigo-600" /> Gửi tâm sự ẩn danh
        </h3>
        <p className="text-xs text-teal-600">
          Chia sẻ một tình huống khiến em lo lắng hoặc áp lực trên mạng xã hội. Không cần tên — chỉ là một lá thư gửi đến các bạn cùng trang lứa.
        </p>
        <div>
          <label className="label">Tình huống của em</label>
          <textarea
            className="input min-h-[90px] resize-y"
            placeholder="Chuyện gì đã xảy ra? Em cảm thấy thế nào?"
            value={situation}
            onChange={(e) => setSituation(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Cảm xúc chính (tùy chọn)</label>
          <input
            className="input"
            placeholder="Ví dụ: lo lắng, tự ti, bồn chồn..."
            value={feelings}
            onChange={(e) => setFeelings(e.target.value)}
          />
        </div>
        <button onClick={submit} disabled={!situation.trim()} className="btn-primary w-full disabled:opacity-40">
          <Mail className="w-4 h-4" /> Gửi ẩn danh
        </button>
        {submitted && (
          <p className="text-xs text-teal-600 font-semibold flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-rose-500" /> Đã gửi! Cảm ơn em đã chia sẻ.
          </p>
        )}
      </div>

      {/* Posts board */}
      <div className="lg:col-span-2 space-y-3">
        <h3 className="font-bold text-teal-900">Bảng tin ẩn danh ({allPosts.length})</h3>
        {allPosts.map((p) => {
          const open = openId === p.id;
          return (
            <button
              key={p.id}
              onClick={() => setOpenId(open ? null : p.id)}
              className={`w-full text-left card p-4 transition ${open ? "border-indigo-300" : "hover:border-indigo-200"}`}
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-teal-900 leading-relaxed">{p.situation}</p>
                  <div className="flex items-center gap-2 mt-2">
                    {p.feelings && p.feelings !== "Không rõ" && (
                      <span className="chip bg-rose-50 border-rose-200 text-rose-700 !py-0.5 !px-2 text-[11px]">{p.feelings}</span>
                    )}
                    {p.mine && <span className="chip bg-teal-600 border-teal-600 text-white !py-0.5 !px-2 text-[11px]">Của em</span>}
                    <span className="text-[11px] text-teal-400 ml-auto flex items-center gap-1">
                      Ẩn danh <ChevronDown className={`w-3 h-3 transition-transform ${open ? "rotate-180" : ""}`} />
                    </span>
                  </div>
                </div>
              </div>
              {open && (
                <div className="mt-3 rounded-xl bg-indigo-50 border border-indigo-200 p-4 text-sm text-indigo-900">
                  <p className="font-bold mb-1 flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-rose-500" /> Góc nhìn đồng cảm & Gợi ý ứng phó
                  </p>
                  <p className="leading-relaxed">{EMPATHY_TIPS[triggerGuess(p.situation)]}</p>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function triggerGuess(text: string): string {
  const t = text.toLowerCase();
  if (t.includes("so sánh") || t.includes("kém") || t.includes("tự ti") || t.includes("đẹp") || t.includes("giàu") || t.includes("nghèo")) return "So sánh xã hội";
  if (t.includes("thông báo") || t.includes("rung") || t.includes("like") || t.includes("tin nhắn") || t.includes("tin mới")) return "Thông báo";
  if (t.includes("bạn bè") || t.includes("rủ") || t.includes("nhóm") || t.includes("trend") || t.includes("tụt hậu")) return "Áp lực bạn bè";
  return "Khác";
}
