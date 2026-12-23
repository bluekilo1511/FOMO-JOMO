import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, CheckCircle2, Circle, Printer, Trophy } from "lucide-react";
import { JOMO_DAYS, JOMO_PHASES, REFLECTION_QUESTIONS } from "../data/jomo";
import type { JomoDayRecord } from "../types";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { Modal, SectionTitle, DisclaimerBanner } from "./ui";

export default function JomoJourney({
  jumpDay,
  onJumpHandled,
}: {
  jumpDay?: number | null;
  onJumpHandled?: () => void;
}) {
  const [records, setRecords] = useLocalStorage<Record<number, JomoDayRecord>>("fomo_jomo", {});
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [answers, setAnswers] = useState<[string, string, string, string]>(["", "", "", ""]);
  const [showSummary, setShowSummary] = useState(false);

  const doneCount = Object.values(records).filter((r) => r.done).length;
  const pct = Math.round((doneCount / 21) * 100);

  const openDay = (day: number) => {
    setSelectedDay(day);
    const existing = records[day];
    setAnswers(existing?.answers ?? ["", "", "", ""]);
  };

  const saveDay = (done: boolean) => {
    if (selectedDay === null) return;
    setRecords((prev) => ({
      ...prev,
      [selectedDay]: { day: selectedDay, done, answers },
    }));
    setSelectedDay(null);
  };

  const summary = useMemo(() => {
    const doneDays = Object.values(records)
      .filter((r) => r.done)
      .sort((a, b) => a.day - b.day)
      .map((r) => JOMO_DAYS.find((d) => d.day === r.day));
    return { doneDays, records: Object.values(records).filter((r) => r.done) };
  }, [records]);

  // deep-link: open a specific day's reflection modal (e.g. from the game epilogue)
  useEffect(() => {
    if (jumpDay != null) {
      openDay(jumpDay);
      onJumpHandled?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpDay]);

  const selected = selectedDay ? JOMO_DAYS.find((d) => d.day === selectedDay) : null;

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Hành trình 21 ngày JOMO"
        subtitle="21 ngày nhỏ để nuôi dưỡng niềm vui khi được làm chủ thời gian của mình — từng ngày một, không vội."
        icon={<CalendarCheck className="w-5 h-5" />}
      />
      <DisclaimerBanner compact />

      {/* Progress */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <p className="text-sm font-semibold text-teal-800">
              Tiến độ: <span className="text-teal-600 font-extrabold">{doneCount}/21 ngày</span>
            </p>
            <p className="text-xs text-teal-500 mt-0.5">
              {pct === 100 ? "Hoàn thành hành trình! Em thật tuyệt vời!" : pct >= 50 ? "Đang đi rất tốt!" : "Mỗi ngày một bước nhỏ nhé!"}
            </p>
          </div>
          <button onClick={() => setShowSummary(true)} className="btn-amber !py-2 !px-4 text-xs" disabled={doneCount === 0}>
            <Printer className="w-4 h-4" /> Tổng kết hành trình
          </button>
        </div>
        <div className="h-4 bg-teal-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-teal-500 to-indigo-500 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Phases */}
      {JOMO_PHASES.map((phase) => {
        const days = JOMO_DAYS.filter((d) => d.phase === phase.phase);
        const phaseDone = days.filter((d) => records[d.day]?.done).length;
        return (
          <div key={phase.phase} className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-extrabold" style={{ backgroundColor: phase.color }}>
                {phase.phase}
              </div>
              <div>
                <h3 className="font-bold text-teal-900">{phase.label}</h3>
                <p className="text-xs text-teal-600">{phase.days} • {phase.description}</p>
              </div>
              <span className="ml-auto chip bg-white border-teal-200 text-teal-700">{phaseDone}/{days.length}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {days.map((d) => {
                const rec = records[d.day];
                const isDone = rec?.done;
                return (
                  <button
                    key={d.day}
                    onClick={() => openDay(d.day)}
                    className={`card p-4 text-left transition hover:border-teal-400 hover:shadow-soft ${isDone ? "border-teal-300 bg-teal-50/50" : ""}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-extrabold text-teal-500">NGÀY {d.day}</span>
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-teal-600" />
                      ) : (
                        <Circle className="w-5 h-5 text-teal-200" />
                      )}
                    </div>
                    <p className="text-sm font-semibold text-teal-900 leading-snug">{d.title}</p>
                    <p className="text-xs text-teal-600 mt-1 line-clamp-2">{d.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Day reflection modal */}
      <Modal open={selectedDay !== null} onClose={() => setSelectedDay(null)} title={selected ? `Ngày ${selected.day}: ${selected.title}` : ""} wide>
        {selected && (
          <div className="space-y-5">
            <div className="rounded-xl bg-teal-50 border border-teal-200 p-4">
              <p className="text-xs font-bold text-teal-600 uppercase tracking-wide mb-1">{selected.phaseLabel} • {JOMO_PHASES[selected.phase - 1].label}</p>
              <p className="text-sm text-teal-800">{selected.description}</p>
            </div>
            <div className="space-y-4">
              {REFLECTION_QUESTIONS.map((q, i) => (
                <div key={i}>
                  <label className="label">{i + 1}. {q}</label>
                  <textarea
                    className="input min-h-[70px] resize-y"
                    placeholder="Em suy nghĩ gì?"
                    value={answers[i]}
                    onChange={(e) => {
                      const n = [...answers] as [string, string, string, string];
                      n[i] = e.target.value;
                      setAnswers(n);
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <button onClick={() => saveDay(true)} className="btn-primary flex-1">
                <CheckCircle2 className="w-4 h-4" /> Đánh dấu hoàn thành
              </button>
              <button onClick={() => saveDay(false)} className="btn-secondary flex-1">
                Lưu nháp
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Summary modal */}
      <Modal open={showSummary} onClose={() => setShowSummary(false)} title="Tổng kết hành trình JOMO" wide>
        <div className="space-y-4" id="jomo-summary">
          <div className="text-center py-4">
            <Trophy className="w-12 h-12 text-amber-500 mx-auto mb-2" />
            <p className="font-extrabold text-teal-900 text-xl">Chứng nhận hành trình JOMO</p>
            <p className="text-sm text-teal-600">Hoàn thành {doneCount}/21 ngày • {pct}%</p>
          </div>
          <div className="h-3 bg-teal-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-teal-500 to-indigo-500" style={{ width: `${pct}%` }} />
          </div>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {summary.records.map((r) => {
              const d = JOMO_DAYS.find((x) => x.day === r.day);
              return (
                <div key={r.day} className="rounded-xl border border-teal-100 p-3">
                  <p className="text-sm font-bold text-teal-900">Ngày {r.day}: {d?.title}</p>
                  {r.answers.some((a) => a.trim()) && (
                    <div className="mt-2 space-y-1">
                      {REFLECTION_QUESTIONS.map((q, i) =>
                        r.answers[i]?.trim() ? (
                          <p key={i} className="text-xs text-teal-700">
                            <span className="font-semibold">{q.split("?")[0]}?</span> {r.answers[i]}
                          </p>
                        ) : null
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <button onClick={() => window.print()} className="btn-primary w-full no-print">
            <Printer className="w-4 h-4" /> In / Lưu PDF tổng kết
          </button>
          <p className="text-xs text-teal-500 text-center no-print">
            * Dữ liệu hành trình được lưu trên thiết bị của em. Hãy in hoặc lưu lại để làm kỷ niệm!
          </p>
        </div>
      </Modal>
    </div>
  );
}
