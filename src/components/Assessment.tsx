import { useMemo, useState } from "react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell,
} from "recharts";
import { ClipboardCheck, History, Play, RotateCcw, Sparkles, Send, Printer } from "lucide-react";
import { ASSESSMENT_DIMENSIONS, SCALE_LABELS, RESULT_LEVELS } from "../data/assessment";
import type { AssessmentRecord } from "../types";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { DataIcon, SectionTitle, DisclaimerBanner } from "./ui";
import { askJomoCoach } from "./JomoCoach";

const ALL_QUESTIONS = ASSESSMENT_DIMENSIONS.flatMap((d, di) =>
  d.questions.map((q) => ({ dim: di, q }))
);

export default function Assessment() {
  const [step, setStep] = useState(-1); // -1 intro, 0..19 questions, 20 result
  const [answers, setAnswers] = useState<number[]>([]);
  const [records, setRecords] = useLocalStorage<AssessmentRecord[]>("fomo_assessments", []);
  const [feedback, setFeedback] = useLocalStorage<string>("fomo_eval_feedback", "");
  const [feedbackDraft, setFeedbackDraft] = useState("");

  const dimScores = useMemo(() => {
    return ASSESSMENT_DIMENSIONS.map((d, di) => {
      const qs = answers.slice(di * 5, di * 5 + 5);
      const avg = qs.length === 5 ? qs.reduce((a, b) => a + b, 0) / 5 : 0;
      return { ...d, score: Math.round((avg / 5) * 100) };
    });
  }, [answers]);

  const total = answers.reduce((a, b) => a + b, 0); // 20-100
  const level = RESULT_LEVELS.find((l) => total >= l.min && total <= l.max) ?? RESULT_LEVELS[0];

  const finish = (finalAnswers: number[]) => {
    setRecords((prev) => [
      { id: Date.now().toString(), date: Date.now(), scores: finalAnswers },
      ...prev,
    ]);
    setStep(20);
  };

  const pick = (v: number) => {
    const next = [...answers, v];
    setAnswers(next);
    if (next.length === 20) finish(next);
    else setStep(next.length);
  };

  const reset = () => { setAnswers([]); setStep(-1); };

  const radarData = dimScores.map((d) => ({ dim: d.shortLabel, score: d.score }));
  const barData = dimScores.map((d) => ({ name: d.shortLabel, value: d.score, fill: d.color }));
  const current = step >= 0 && step < 20 ? ALL_QUESTIONS[step] : null;

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Đánh giá Thực hành JOMO & Năng lực Hành vi số"
        subtitle="(Sau trải nghiệm dự án) — 20 câu hỏi chính thức từ Phụ lục 3. Thang điểm 1–5, hoàn toàn tự nguyện và bảo mật trên máy của em."
        icon={<ClipboardCheck className="w-5 h-5" />}
      />
      <DisclaimerBanner compact />

      {step === -1 && (
        <div className="card max-w-2xl mx-auto p-6 sm:p-8 text-center space-y-4">
          <p className="text-sm text-slate-600 leading-relaxed">
            Bộ câu hỏi gồm <strong>20 câu</strong> chia 4 nhóm năng lực: Nhận thức & Thái độ ngắt kết nối (A),
            Tự kiểm soát & Quản lý thời gian số (B), Trải nghiệm cuộc sống thực tế (C), và Năng lực Hành vi số & An toàn tâm lý (D).
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {ASSESSMENT_DIMENSIONS.map((d) => (
              <div key={d.id} className="rounded-xl border p-3" style={{ borderColor: d.color + "55", background: d.color + "0d" }}>
                <p className="font-bold" style={{ color: d.color }}>{d.shortLabel}</p>
                <p className="text-slate-500 mt-0.5">{d.questions.length} câu</p>
              </div>
            ))}
          </div>
          <button onClick={() => setStep(0)} className="btn-primary">
            <Play className="w-4 h-4" /> Bắt đầu đánh giá
          </button>
          {records.length > 0 && (
            <p className="text-xs text-slate-400">Em đã làm bài này {records.length} lần trước đó.</p>
          )}
        </div>
      )}

      {current && (
        <div className="card max-w-2xl mx-auto p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide" style={{ color: ASSESSMENT_DIMENSIONS[current.dim].color }}>
              Câu {step + 1}/20 — {ASSESSMENT_DIMENSIONS[current.dim].shortLabel}
            </span>
            <div className="w-32 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-teal-600 rounded-full transition-all" style={{ width: `${((step + 1) / 20) * 100}%` }} />
            </div>
          </div>
          <h3 className="text-lg font-bold text-slate-800 leading-relaxed">{current.q}</h3>
          <div className="space-y-2">
            {SCALE_LABELS.map((label, i) => (
              <button
                key={i}
                onClick={() => pick(i + 1)}
                className="w-full text-left rounded-xl border-2 border-slate-100 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:border-teal-400 hover:bg-teal-50/50 transition"
              >
                <span className="inline-flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center">{i + 1}</span>
                  {label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 20 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="font-bold text-slate-800 mb-1">Tổng điểm của em</h3>
              <p className="text-4xl font-extrabold tabular-nums" style={{ color: level.color }}>{total}<span className="text-base text-slate-400 font-semibold">/100</span></p>
              <div className="h-72 mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData} outerRadius="72%">
                    <PolarGrid stroke="#d7ddd9" />
                    <PolarAngleAxis dataKey="dim" tick={{ fontSize: 11, fill: "#1C252C", fontWeight: 600 }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar dataKey="score" stroke="#236B5B" fill="#236B5B" fillOpacity={0.3} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card p-6 space-y-4">
              <div className="rounded-2xl border-2 p-5" style={{ borderColor: level.color + "66", background: level.color + "10" }}>
                <p className="text-xs font-bold uppercase tracking-wide" style={{ color: level.color }}>{level.level}</p>
                <p className="font-extrabold text-slate-800 text-lg">{level.tag}</p>
                <p className="text-sm text-slate-600 leading-relaxed mt-2">{level.advice}</p>
              </div>
              <div className="space-y-2">
                {dimScores.map((d) => (
                  <div key={d.id} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0" style={{ backgroundColor: d.color }}>
                      <DataIcon name={d.icon} className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span className="text-slate-700">{d.shortLabel}</span>
                        <span className="text-slate-500">{d.score}%</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${d.score}%`, backgroundColor: d.color }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} layout="vertical" margin={{ left: 8, right: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef1ee" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} tick={false} axisLine={false} />
                    <YAxis type="category" dataKey="name" width={52} tick={{ fontSize: 11, fill: "#1C252C" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #d7ddd9", fontSize: 12 }} />
                    <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                      {barData.map((b) => <Cell key={b.name} fill={b.fill} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="card p-6 space-y-4">
            <h3 className="font-bold text-slate-800">Cảm nhận của em sau trải nghiệm</h3>
            <textarea
              className="input min-h-[80px] resize-y"
              placeholder="Em cảm thấy điều gì sau khi hoàn thành 21 ngày JOMO?"
              value={feedbackDraft}
              onChange={(e) => setFeedbackDraft(e.target.value)}
            />
            <button
              onClick={() => setFeedback(feedbackDraft.trim())}
              disabled={!feedbackDraft.trim()}
              className="btn-secondary !py-2 text-sm"
            >
              <Send className="w-4 h-4" /> Lưu cảm nhận
            </button>
            {feedback && (
              <p className="text-sm text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-100 italic">"{feedback}"</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 justify-center">
            <button
              onClick={() =>
                askJomoCoach(
                  "assessment_advice",
                  `Kết quả đánh giá Phụ lục 3 của mình: tổng ${total}/100 — ${level.level} (${level.tag}). Điểm 4 nhóm: A=${dimScores[0].score}%, B=${dimScores[1].score}%, C=${dimScores[2].score}%, D=${dimScores[3].score}%. Hãy gợi ý lộ trình riêng cho mình.`
                )
              }
              className="btn-primary"
            >
              <Sparkles className="w-4 h-4" /> Nhờ Rùa JOMO phân tích chuyên sâu
            </button>
            <button onClick={() => window.print()} className="btn-secondary">
              <Printer className="w-4 h-4" /> In / Lưu phiếu kết quả
            </button>
            <button onClick={reset} className="btn-secondary">
              <RotateCcw className="w-4 h-4" /> Làm lại
            </button>
          </div>
        </div>
      )}

      {records.length > 0 && step !== 20 && (
        <div className="card p-6">
          <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
            <History className="w-5 h-5 text-teal-600" /> Lịch sử đánh giá ({records.length})
          </h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[...records].reverse().slice(0, 10)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef1ee" />
                <XAxis dataKey="date" tickFormatter={(t) => new Date(t).toLocaleDateString("vi-VN")} tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip labelFormatter={(t) => new Date(t as number).toLocaleDateString("vi-VN")} />
                <Bar dataKey="scores" name="Tổng" fill="#236B5B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">* Biểu đồ hiển thị lần đánh giá gần nhất (điểm trung bình các câu trả lời).</p>
        </div>
      )}
    </div>
  );
}
