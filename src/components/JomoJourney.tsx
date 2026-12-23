import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, CheckCircle2, Circle, Printer, User, PenLine } from "lucide-react";
import { JOMO_DAYS, JOMO_WEEKS, DAY21_COMMITMENT } from "../data/jomo";
import type { JomoDayRecord, JomoProfile } from "../types";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { Modal, SectionTitle, DisclaimerBanner } from "./ui";

const SOCIALS = ["Facebook", "TikTok", "Zalo", "Instagram", "YouTube", "Khác"];

export default function JomoJourney({
  jumpDay,
  onJumpHandled,
}: {
  jumpDay?: number | null;
  onJumpHandled?: () => void;
}) {
  const [records, setRecords] = useLocalStorage<Record<number, JomoDayRecord>>("fomo_jomo", {});
  const [profile, setProfile] = useLocalStorage<JomoProfile>("fomo_profile", {
    name: "", grade: "", school: "", social: "", goal: "",
  });
  const [profileOpen, setProfileOpen] = useState(false);
  const [pDraft, setPDraft] = useState<JomoProfile>(profile);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [commit, setCommit] = useState(false);
  const [sign, setSign] = useState("");
  const [showSummary, setShowSummary] = useState(false);

  const doneCount = Object.values(records).filter((r) => r.done).length;
  const pct = Math.round((doneCount / 21) * 100);
  const day21 = records[21];

  const openDay = (day: number) => {
    setSelectedDay(day);
    const existing = records[day];
    const d = JOMO_DAYS.find((x) => x.day === day)!;
    setAnswers(existing?.answers ?? d.journal.map(() => ""));
    if (day === 21) {
      setCommit(!!existing?.answers[d.journal.length]);
      setSign(profile.name);
    }
  };

  const saveDay = (done: boolean) => {
    if (selectedDay === null) return;
    const d = JOMO_DAYS.find((x) => x.day === selectedDay)!;
    const finalAnswers = [...answers];
    if (selectedDay === 21) {
      finalAnswers[d.journal.length] = commit ? `signed:${sign || profile.name || "Học sinh"}` : "";
    }
    setRecords((prev) => ({ ...prev, [selectedDay]: { day: selectedDay, done, answers: finalAnswers } }));
    setSelectedDay(null);
  };

  useEffect(() => {
    if (jumpDay != null) { openDay(jumpDay); onJumpHandled?.(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpDay]);

  const selected = selectedDay ? JOMO_DAYS.find((d) => d.day === selectedDay) : null;
  const weekStats = useMemo(() =>
    JOMO_WEEKS.map((w) => ({
      ...w,
      done: JOMO_DAYS.filter((d) => d.week === w.week && records[d.day]?.done).length,
    })), [records]);

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Trải nghiệm JOMO — Sổ tay 21 ngày & Nhật ký tự phản chiếu"
        subtitle="Sổ tay thực hành chính thức của đề tài: 3 tuần, 21 thử thách nhỏ — mỗi ngày một bài học, mỗi bài học một dòng nhật ký."
        icon={<CalendarCheck className="w-5 h-5" />}
      />
      <DisclaimerBanner compact />

      {/* Hồ sơ cá nhân */}
      <div className="card p-5">
        <button onClick={() => { setPDraft(profile); setProfileOpen(!profileOpen); }} className="w-full flex items-center gap-3 text-left">
          <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center">
            <User className="w-5 h-5 text-teal-700" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-slate-800 text-sm">
              {profile.name ? `${profile.name}${profile.grade ? ` — Lớp ${profile.grade}` : ""}` : "Hồ sơ thực hành cá nhân"}
            </p>
            <p className="text-xs text-slate-500 truncate">
              {profile.school || "Chưa điền trường"} {profile.social ? `• MXH: ${profile.social}` : ""} {profile.goal ? `• Mục tiêu: ${profile.goal}` : ""}
            </p>
          </div>
          <span className="text-xs font-bold text-teal-700 shrink-0">{profileOpen ? "Đóng" : "Chỉnh sửa"}</span>
        </button>
        {profileOpen && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {([
              ["name", "Họ tên", "Nguyễn Văn A"],
              ["grade", "Lớp", "8"],
              ["school", "Trường THCS", "THCS Chu Văn An"],
              ["social", "MXH dùng nhiều nhất", "TikTok"],
              ["goal", "Mục tiêu cá nhân", "Ngủ sớm hơn, bớt lướt máy"],
            ] as const).map(([k, label, ph]) => (
              <div key={k} className={k === "goal" ? "sm:col-span-2" : ""}>
                <label className="label !text-xs">{label}</label>
                {k === "social" ? (
                  <select className="input" value={pDraft[k]} onChange={(e) => setPDraft({ ...pDraft, [k]: e.target.value })}>
                    <option value="">— Chọn —</option>
                    {SOCIALS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                ) : (
                  <input className="input" placeholder={ph} value={pDraft[k]} onChange={(e) => setPDraft({ ...pDraft, [k]: e.target.value })} />
                )}
              </div>
            ))}
            <button onClick={() => { setProfile(pDraft); setProfileOpen(false); }} className="btn-primary sm:col-span-2 !py-2 text-sm">Lưu hồ sơ</button>
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <p className="text-sm font-semibold text-slate-700">
              Tiến độ: <span className="text-teal-700 font-extrabold">{doneCount}/21 ngày</span>
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {pct === 100 ? "Hoàn thành hành trình! Em thật tuyệt vời!" : pct >= 50 ? "Đang đi rất tốt!" : "Mỗi ngày một bước nhỏ nhé!"}
            </p>
          </div>
          <button onClick={() => setShowSummary(true)} className="btn-secondary !py-2 !px-4 text-xs" disabled={doneCount === 0}>
            <Printer className="w-4 h-4" /> Tổng kết hành trình
          </button>
        </div>
        <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full rounded-full bg-teal-700 transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
        <div className="grid grid-cols-3 gap-3 mt-4">
          {weekStats.map((w) => (
            <div key={w.week} className="rounded-xl border border-slate-200 p-3">
              <p className="text-[11px] font-bold text-slate-500">{w.days}</p>
              <p className="text-xs font-semibold text-slate-700 leading-tight mt-0.5">{w.label}</p>
              <p className="text-sm font-extrabold text-teal-700 mt-1">{w.done}/7 ngày</p>
            </div>
          ))}
        </div>
      </div>

      {/* Weeks */}
      {JOMO_WEEKS.map((week) => {
        const days = JOMO_DAYS.filter((d) => d.week === week.week);
        return (
          <div key={week.week} className="space-y-3">
            <div className="border-l-4 border-teal-700 pl-4">
              <h3 className="font-bold text-slate-800">{week.label}</h3>
              <p className="text-xs text-slate-500">{week.subtitle} • {week.days}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {days.map((d) => {
                const rec = records[d.day];
                const isDone = rec?.done;
                return (
                  <button
                    key={d.day}
                    onClick={() => openDay(d.day)}
                    className={`text-left rounded-2xl border p-4 transition hover:shadow-md ${
                      isDone ? "border-teal-300 bg-teal-50/60" : "border-slate-200 bg-white hover:border-teal-300"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${isDone ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-500"}`}>
                        Ngày {d.day}
                      </span>
                      {isDone ? <CheckCircle2 className="w-4 h-4 text-teal-700" /> : <Circle className="w-4 h-4 text-slate-300" />}
                    </div>
                    <p className="font-bold text-slate-800 text-sm leading-snug">{d.title}</p>
                    <p className="text-xs text-teal-700 italic mt-1.5 leading-snug">"{d.message}"</p>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Day modal */}
      {selected && (
        <Modal open onClose={() => setSelectedDay(null)} title={`Ngày ${selected.day}: ${selected.title}`}>
          <div className="space-y-4">
            <blockquote className="border-l-4 border-teal-600 pl-3 text-sm italic text-slate-600">
              "{selected.message}"
            </blockquote>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">Thử thách hôm nay</p>
              <p className="text-sm text-slate-800 leading-relaxed">{selected.challenge}</p>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                <PenLine className="w-3.5 h-3.5" /> Nhật ký tự phản chiếu
              </p>
              {selected.journal.map((q, i) => (
                <div key={i}>
                  <label className="label !text-xs">{q}</label>
                  <input
                    className="input !py-2 text-sm"
                    value={answers[i] ?? ""}
                    onChange={(e) => setAnswers((a) => { const n = [...a]; n[i] = e.target.value; return n; })}
                  />
                </div>
              ))}
              {selected.day === 21 && (
                <div className="rounded-xl border-2 border-amber-300 bg-amber-50 p-4 space-y-2">
                  <p className="text-xs font-bold text-amber-800 uppercase tracking-wide">Lời cam kết hành vi số</p>
                  <p className="text-sm text-slate-700 italic">"{DAY21_COMMITMENT}"</p>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <input type="checkbox" checked={commit} onChange={(e) => setCommit(e.target.checked)} className="w-4 h-4 accent-teal-700" />
                    Em đồng ý và ký cam kết
                  </label>
                  {commit && (
                    <input className="input !py-2 text-sm" placeholder="Ký tên" value={sign} onChange={(e) => setSign(e.target.value)} />
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button onClick={() => saveDay(true)} className="btn-primary flex-1 !py-2.5 text-sm">
                <CheckCircle2 className="w-4 h-4" /> Hoàn thành ngày {selected.day}
              </button>
              <button onClick={() => saveDay(false)} className="btn-secondary !py-2.5 text-sm">Lưu nháp</button>
            </div>
          </div>
        </Modal>
      )}

      {/* Summary */}
      {showSummary && (
        <Modal open onClose={() => setShowSummary(false)} title="Tổng kết hành trình JOMO">
          <div className="space-y-4 text-sm text-slate-700">
            <p><strong>{profile.name || "Học sinh"}</strong> {profile.grade && `lớp ${profile.grade}`}{profile.school && ` — ${profile.school}`} đã hoàn thành <strong>{doneCount}/21 ngày</strong> của hành trình JOMO.</p>
            {weekStats.map((w) => (
              <p key={w.week} className="flex justify-between border-b border-slate-100 pb-1.5">
                <span>{w.label}</span><strong>{w.done}/7 ngày</strong>
              </p>
            ))}
            {day21?.answers[day21.answers.length - 1]?.startsWith("signed:") && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
                <p className="text-xs font-bold text-amber-800 uppercase tracking-wide mb-1">Lời cam kết Ngày 21</p>
                <p className="italic text-slate-700">"{DAY21_COMMITMENT}"</p>
                <p className="text-right font-bold text-slate-800 mt-2">— {day21.answers[day21.answers.length - 1].slice(7)}</p>
              </div>
            )}
            <p className="text-xs text-slate-400 italic">Từ FOMO đến JOMO — em đã làm chủ chính mình. Hẹn gặp lại ở những hành trình tiếp theo!</p>
          </div>
        </Modal>
      )}
    </div>
  );
}
