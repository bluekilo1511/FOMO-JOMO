import { useMemo, useState } from "react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import { ClipboardCheck, History, Play, RotateCcw, Sparkles } from "lucide-react";
import { askJomoCoach } from "./JomoCoach";
import { ASSESSMENT_DIMENSIONS, SCALE_LABELS, SUGGESTIONS } from "../data/assessment";
import type { AssessmentRecord } from "../types";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { DataIcon, SectionTitle, DisclaimerBanner } from "./ui";

const ALL_QUESTIONS = ASSESSMENT_DIMENSIONS.flatMap((d) => d.questions);

export default function Assessment() {
  const [step, setStep] = useState(0); // 0..12 questions, 13 = intro? use -1 intro
  const [phase, setPhase] = useState<"intro" | "quiz" | "result">("intro");
  const [answers, setAnswers] = useState<number[]>(Array(ALL_QUESTIONS.length).fill(0));
  const [records, setRecords] = useLocalStorage<AssessmentRecord[]>("fomo_assessments", []);

  const currentQ = step < ALL_QUESTIONS.length ? ALL_QUESTIONS[step] : null;
  // find which dimension current question belongs to
  const currentDim = useMemo(() => {
    let idx = 0;
    for (const d of ASSESSMENT_DIMENSIONS) {
      for (const _q of d.questions) {
        if (idx === step) return d;
        idx++;
      }
    }
    return null;
  }, [step]);

  const dimScores = useMemo(() => {
    let offset = 0;
    return ASSESSMENT_DIMENSIONS.map((d) => {
      const avg =
        d.questions.reduce((sum, _, i) => sum + answers[offset + i], 0) /
        d.questions.length;
      offset += d.questions.length;
      return { ...d, score: Math.round((avg / 5) * 100), raw: avg };
    });
  }, [answers]);

  const radarData = dimScores.map((d) => ({ dim: d.label, score: d.score }));

  const sortedDims = useMemo(() => [...dimScores].sort((a, b) => b.score - a.score), [dimScores]);
  const topDims = sortedDims.slice(0, 2).filter((d) => d.score >= 40);
  const suggestions = useMemo(() => {
    const ids = new Set(topDims.map((d) => d.id));
    return SUGGESTIONS.filter((s) => s.keywords.some((k) => ids.has(k))).slice(0, 4);
  }, [topDims]);

  const answer = (v: number) => {
    const next = [...answers];
    next[step] = v;
    setAnswers(next);
    if (step < ALL_QUESTIONS.length - 1) setStep(step + 1);
    else {
      const record: AssessmentRecord = {
        id: Date.now().toString(),
        date: Date.now(),
        scores: next,
      };
      setRecords((prev) => [...prev, record]);
      setPhase("result");
    }
  };

  const reset = () => {
    setAnswers(Array(ALL_QUESTIONS.length).fill(0));
    setStep(0);
    setPhase("intro");
  };

  const progress = phase === "quiz" ? Math.round(((step + 1) / ALL_QUESTIONS.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Tự đánh giá FOMO"
        subtitle="12 câu hỏi ngắn về thói quen sử dụng mạng xã hội. Không có đáp án đúng — chỉ có sự tự nhận thức của em."
        icon={<ClipboardCheck className="w-5 h-5" />}
      />
      <DisclaimerBanner />

      {phase === "intro" && (
        <div className="card max-w-2xl mx-auto p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-teal-100 flex items-center justify-center mx-auto">
            <ClipboardCheck className="w-8 h-8 text-teal-700" />
          </div>
          <h3 className="text-xl font-extrabold text-teal-900">Sẵn sàng tự đánh giá chưa?</h3>
          <ul className="text-left text-sm text-teal-800 space-y-2 max-w-md mx-auto">
            <li>• 12 câu hỏi chia thành 4 nhóm cảm xúc & hành vi</li>
            <li>• Chọn mức độ từ 1 (Không bao giờ) đến 5 (Rất thường xuyên)</li>
            <li>• Mất khoảng 3–4 phút, không cần đăng nhập</li>
            <li>• Kết quả chỉ lưu trên thiết bị của em</li>
          </ul>
          <button onClick={() => { setPhase("quiz"); setStep(0); }} className="btn-primary mt-2">
            <Play className="w-4 h-4" /> Bắt đầu đánh giá
          </button>
        </div>
      )}

      {phase === "quiz" && currentQ && currentDim && (
        <div className="card max-w-2xl mx-auto p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex justify-between text-xs font-semibold text-teal-600 mb-2">
              <span>Câu {step + 1}/{ALL_QUESTIONS.length}</span>
              <span>{currentDim.label}</span>
            </div>
            <div className="h-2 bg-teal-100 rounded-full overflow-hidden">
              <div className="h-full bg-teal-500 transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0" style={{ backgroundColor: currentDim.color }}>
              <DataIcon name={currentDim.icon} className="w-5 h-5" />
            </div>
            <p className="text-base sm:text-lg font-semibold text-teal-900 leading-snug">{currentQ}</p>
          </div>
          <div className="space-y-2">
            {SCALE_LABELS.map((label, i) => {
              const v = i + 1;
              const selected = answers[step] === v;
              return (
                <button
                  key={v}
                  onClick={() => answer(v)}
                  className={`w-full flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition ${
                    selected
                      ? "border-teal-500 bg-teal-50"
                      : "border-teal-100 bg-white hover:border-teal-300"
                  }`}
                >
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                    selected ? "bg-teal-600 text-white" : "bg-teal-100 text-teal-700"
                  }`}>
                    {v}
                  </span>
                  <span className="text-sm font-medium text-teal-900">{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {phase === "result" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Radar chart */}
            <div className="card p-6">
              <h3 className="font-bold text-teal-900 mb-4">Biểu đồ 4 nhóm biểu hiện</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData} outerRadius="75%">
                    <PolarGrid stroke="#B3E5D5" />
                    <PolarAngleAxis dataKey="dim" tick={{ fontSize: 11, fill: "#146552", fontWeight: 600 }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar dataKey="score" stroke="#219B7A" fill="#219B7A" fillOpacity={0.35} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {dimScores.map((d) => (
                  <div key={d.id} className="flex items-center gap-2 text-xs">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="text-teal-800 font-medium truncate">{d.label}</span>
                    <span className="ml-auto font-bold text-teal-900">{d.score}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Interpretation */}
            <div className="card p-6 space-y-4">
              <h3 className="font-bold text-teal-900">Nhận diện của em</h3>
              <p className="text-sm text-teal-800 leading-relaxed">
                Kết quả cho thấy em có một số biểu hiện mà em nên quan tâm điều chỉnh:
              </p>
              <div className="space-y-3">
                {sortedDims.map((d) => (
                  <div key={d.id} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0" style={{ backgroundColor: d.color }}>
                      <DataIcon name={d.icon} className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span className="text-teal-800">{d.label}</span>
                        <span className="text-teal-600">{d.score}%</span>
                      </div>
                      <div className="h-2 bg-teal-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${d.score}%`, backgroundColor: d.color }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-teal-500 italic">
                * Điểm số chỉ phản ánh tần suất em tự nhận thấy các biểu hiện — không phải chẩn đoán hay đánh giá y khoa.
              </p>
            </div>
          </div>

          {/* Suggestions */}
          <div className="card p-6">
            <h3 className="font-bold text-teal-900 mb-1">Gợi ý điều chỉnh hành vi</h3>
            <p className="text-sm text-teal-600 mb-4">Dựa trên nhóm biểu hiện em chọn nhiều nhất:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {suggestions.length === 0 ? (
                <p className="text-sm text-teal-700 col-span-2">Em đang ở trạng thái khá cân bằng! Hãy duy trì các thói quen tốt và khám phá thêm kỹ năng JOMO trong Hành trình 21 ngày.</p>
              ) : (
                suggestions.map((s) => (
                  <div key={s.title} className="rounded-xl border border-teal-100 bg-teal-50/50 p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <DataIcon name={s.icon} className="w-5 h-5 text-teal-600" />
                      <p className="font-bold text-teal-900 text-sm">{s.title}</p>
                    </div>
                    <p className="text-sm text-teal-800 leading-relaxed">{s.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 justify-center">
            <button
              onClick={() =>
                askJomoCoach(
                  "assessment_advice",
                  `Kết quả tự đánh giá FOMO của mình: ${sortedDims
                    .map((d) => `${d.label}: ${d.score}%`)
                    .join(", ")}. Hãy gợi ý lộ trình 3 bước điều chỉnh hành vi riêng cho mình.`
                )
              }
              className="btn-primary"
            >
              <Sparkles className="w-4 h-4" /> Nhờ Rùa JOMO gợi ý lộ trình riêng cho mình
            </button>
            <button onClick={reset} className="btn-secondary">
              <RotateCcw className="w-4 h-4" /> Làm lại
            </button>
          </div>
        </div>
      )}

      {/* History */}
      {records.length > 0 && phase !== "quiz" && (
        <div className="card p-6">
          <h3 className="font-bold text-teal-900 flex items-center gap-2 mb-4">
            <History className="w-5 h-5 text-teal-600" /> Lịch sử tự đánh giá ({records.length})
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[...records].reverse().slice(-8).map((r, i) => ({
                label: `Lần ${i + 1}`,
                info: dimAvg(r.scores, 0),
                compare: dimAvg(r.scores, 3),
                notify: dimAvg(r.scores, 6),
                focus: dimAvg(r.scores, 9),
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#D9F2EA" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#146552" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#146552" }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid #B3E5D5", fontSize: 12 }}
                  formatter={(v, name) => [`${v ?? 0}%`, String(name)]}
                  labelFormatter={(l) => `Đánh giá ${l}`}
                />
                <Bar dataKey="info" name="Sợ bỏ lỡ thông tin" fill="#6366F1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="compare" name="So sánh xã hội" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="notify" name="Áp lực phản hồi" fill="#14B8A6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="focus" name="Tập trung & nghỉ ngơi" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-teal-500 mt-2">
            Biểu đồ so sánh các lần đánh giá — em có thể thấy sự tiến bộ của mình theo thời gian.
          </p>
        </div>
      )}

      {/* Reset data */}
      {records.length > 0 && (
        <div className="text-center">
          <button
            onClick={() => setRecords([])}
            className="text-xs text-teal-500 hover:text-rose-500 underline"
          >
            Xóa lịch sử đánh giá
          </button>
        </div>
      )}
    </div>
  );
}

function dimAvg(scores: number[], offset: number) {
  const slice = scores.slice(offset, offset + 3);
  const avg = slice.reduce((a, b) => a + b, 0) / slice.length;
  return Math.round((avg / 5) * 100);
}
