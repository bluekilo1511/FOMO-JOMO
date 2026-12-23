import { useEffect, useState } from "react";
import { Filter, RotateCcw, CheckCircle2, Play, Pause, Clock, Sparkles } from "lucide-react";
import { SectionTitle, DisclaimerBanner } from "./ui";
import { askJomoCoach } from "./JomoCoach";

const ACTIVITIES = [
  "Lướt TikTok/Reels",
  "Vào xem nhóm chat",
  "Tham gia trend mới",
  "Xem story bạn bè",
];

const Q1 = ["Có", "Phân vân", "Không"];
const Q2 = ["Phù hợp", "Chưa hợp lắm", "Không phù hợp"];
const Q3_CHIPS = [
  "Đọc sách", "Nghe nhạc", "Thể thao", "Trò chuyện với người thân",
  "Nghỉ ngơi", "Học tập tập trung",
];

export default function SmartFilter() {
  const [activity, setActivity] = useState("");
  const [situation, setSituation] = useState("");
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [q1, setQ1] = useState("");
  const [q2, setQ2] = useState("");
  const [q3, setQ3] = useState("");
  const [result, setResult] = useState<"proceed" | "pause" | "choose" | null>(null);
  const [timerOn, setTimerOn] = useState(false);
  const [seconds, setSeconds] = useState(15 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const t = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [timerRunning]);

  const reset = () => {
    setActivity(""); setStep(0); setQ1(""); setQ2(""); setQ3("");
    setResult(null); setTimerOn(false); setTimerRunning(false);
    setSeconds(15 * 60);
  };

  const decide = () => {
    const offline = Q3_CHIPS.includes(q3) && q3 !== "Nghỉ ngơi" && q3 !== "" ? true : q3.trim() !== "";
    if (q1 === "Không" || q2 === "Không phù hợp" || (q1 === "Phân vân" && q2 === "Chưa hợp lắm")) {
      setResult(offline ? "choose" : "pause");
    } else if (q1 === "Phân vân" || q2 === "Chưa hợp lắm") {
      setResult(offline ? "choose" : "pause");
    } else {
      setResult("proceed");
    }
    setStep(3);
  };

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Bộ lọc lựa chọn thông minh"
        subtitle="Trước khi mở mạng xã hội, hãy trả lời 3 câu hỏi đơn giản để kiểm tra xem hành động của em có phù hợp không."
        icon={<Filter className="w-5 h-5" />}
      />
      <DisclaimerBanner compact />

      <div className="card max-w-2xl mx-auto p-6 sm:p-8 space-y-6">
        {step === 0 && (
          <>
            <div>
              <label className="label">Em đang định làm gì trên mạng?</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {ACTIVITIES.map((a) => (
                  <button
                    key={a}
                    onClick={() => setActivity(a)}
                    className={`chip ${activity === a ? "bg-teal-600 border-teal-600 text-white" : "bg-white border-teal-200 text-teal-700 hover:border-teal-400"}`}
                  >
                    {a}
                  </button>
                ))}
              </div>
              <input
                className="input"
                placeholder="Hoặc tự nhập: ví dụ 'xem video nấu ăn'..."
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
              />
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2">
              <p className="text-sm font-bold text-emerald-800 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Phân tích cùng Rùa JOMO
              </p>
              <input
                className="input !bg-white"
                placeholder="Mô tả tình huống thực tế: ví dụ 'Nhóm rủ cày game khuya mai kiểm tra'..."
                maxLength={300}
                value={situation}
                onChange={(e) => setSituation(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && situation.trim()) askJomoCoach("filter", situation.trim());
                }}
              />
              <button
                onClick={() => situation.trim() && askJomoCoach("filter", situation.trim())}
                disabled={!situation.trim()}
                className="btn-secondary !py-2 text-sm w-full disabled:opacity-40"
              >
                Phân tích cùng Rùa JOMO
              </button>
              <p className="text-[11px] text-emerald-700/80">
                Rùa sẽ phân tích theo đúng 3 câu hỏi của bộ lọc và gợi ý 1 hành động cụ thể.
              </p>
            </div>
            <button
              onClick={() => activity.trim() && setStep(1)}
              disabled={!activity.trim()}
              className="btn-primary w-full disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Tiếp tục <CheckCircle2 className="w-4 h-4" />
            </button>
          </>
        )}

        {step === 1 && (
          <>
            <p className="text-xs font-bold text-teal-500 uppercase tracking-wide">Câu hỏi 1/3</p>
            <h3 className="text-lg font-bold text-teal-900">Điều này có thực sự cần thiết với mình không?</h3>
            <p className="text-sm text-teal-600">Với hoạt động: <em>"{activity}"</em></p>
            <div className="grid grid-cols-3 gap-2">
              {Q1.map((o) => (
                <button
                  key={o}
                  onClick={() => { setQ1(o); setStep(2); }}
                  className={`rounded-xl border-2 px-3 py-4 font-semibold text-sm transition ${
                    q1 === o ? "border-teal-500 bg-teal-50 text-teal-800" : "border-teal-100 bg-white text-teal-700 hover:border-teal-300"
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <p className="text-xs font-bold text-teal-500 uppercase tracking-wide">Câu hỏi 2/3</p>
            <h3 className="text-lg font-bold text-teal-900">Việc tham gia có phù hợp với mục tiêu và thời gian hiện tại không?</h3>
            <div className="grid grid-cols-1 gap-2">
              {Q2.map((o) => (
                <button
                  key={o}
                  onClick={() => { setQ2(o); setStep(3); }}
                  className={`rounded-xl border-2 px-4 py-3.5 font-semibold text-sm text-left transition ${
                    q2 === o ? "border-teal-500 bg-teal-50 text-teal-800" : "border-teal-100 bg-white text-teal-700 hover:border-teal-300"
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 3 && !result && (
          <>
            <p className="text-xs font-bold text-teal-500 uppercase tracking-wide">Câu hỏi 3/3</p>
            <h3 className="text-lg font-bold text-teal-900">Nếu không tham gia, mình có thể dành thời gian cho điều gì ý nghĩa hơn?</h3>
            <div className="flex flex-wrap gap-2">
              {Q3_CHIPS.map((c) => (
                <button
                  key={c}
                  onClick={() => setQ3(c)}
                  className={`chip ${q3 === c ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-indigo-200 text-indigo-700 hover:border-indigo-400"}`}
                >
                  {c}
                </button>
              ))}
            </div>
            <input
              className="input"
              placeholder="Hoặc em muốn làm gì khác? (tự nhập)"
              value={q3}
              onChange={(e) => setQ3(e.target.value)}
            />
            <button onClick={decide} className="btn-primary w-full" disabled={!q3.trim()}>
              Nhận kết quả lựa chọn
            </button>
          </>
        )}

        {step === 3 && result && (
          <div className="space-y-4">
            <div className={`rounded-2xl border-2 p-5 ${
              result === "proceed"
                ? "border-teal-300 bg-teal-50"
                : result === "pause"
                  ? "border-amber-300 bg-amber-50"
                  : "border-indigo-300 bg-indigo-50"
            }`}>
              <h3 className="font-extrabold text-teal-900 text-lg mb-2">Lựa chọn chủ động của em</h3>
              {result === "proceed" && (
                <p className="text-sm text-teal-800">
                  Tuyệt vời! Sau 3 câu hỏi, em thấy việc <strong>"{activity}"</strong> phù hợp với mục tiêu và thời gian hiện tại. Hãy tham gia một cách có ý thức và đặt giới hạn thời gian cho mình nhé.
                </p>
              )}
              {result === "pause" && (
                <p className="text-sm text-teal-800">
                  Có vẻ việc <strong>"{activity}"</strong> chưa thực sự cần thiết lúc này. Em có thể <strong>tạm hoãn</strong> và quay lại sau khi hoàn thành việc quan trọng hơn. Đó cũng là một lựa chọn chủ động!
                </p>
              )}
              {result === "choose" && (
                <p className="text-sm text-teal-800">
                  Thay vì <strong>"{activity}"</strong>, em chọn dành thời gian cho <strong>"{q3}"</strong> — một lựa chọn có ý nghĩa hơn. JOMO bắt đầu từ đây!
                </p>
              )}
            </div>

            {result === "choose" && (
              <div className="rounded-xl border border-indigo-200 bg-white p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-indigo-600" />
                    <p className="font-bold text-teal-900 text-sm">Hẹn giờ tập trung 15 phút</p>
                  </div>
                  <button
                    onClick={() => { setTimerOn(!timerOn); if (!timerOn) setSeconds(15 * 60); }}
                    className="chip bg-indigo-100 border-indigo-300 text-indigo-700"
                  >
                    {timerOn ? "Ẩn bộ đếm" : "Bật bộ đếm"}
                  </button>
                </div>
                {timerOn && (
                  <div className="flex items-center gap-4">
                    <div className="text-4xl font-extrabold text-indigo-700 tabular-nums">
                      {mm}:{ss}
                    </div>
                    <button
                      onClick={() => setTimerRunning(!timerRunning)}
                      className="btn-primary !py-2 !px-4 text-xs"
                    >
                      {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {timerRunning ? "Tạm dừng" : "Bắt đầu"}
                    </button>
                    {seconds === 0 && (
                      <span className="text-sm font-bold text-teal-600">Hoàn thành! Tuyệt vời!</span>
                    )}
                  </div>
                )}
              </div>
            )}

            <button onClick={reset} className="btn-secondary w-full">
              <RotateCcw className="w-4 h-4" /> Lọc lựa chọn khác
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
