import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, CheckCircle2, Circle, Printer, User, PenLine, X } from "lucide-react";
import { JOMO_DAYS, JOMO_WEEKS, DAY21_COMMITMENT } from "../data/jomo";
import type { JomoDayRecord, JomoProfile } from "../types";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { Modal, SectionTitle, DisclaimerBanner } from "./ui";
import { useJourney, priorityDays } from "../context/JourneyContext";

const SOCIALS = ["Facebook", "TikTok", "Zalo", "Instagram", "YouTube", "Khác"];

/** Trích số đầu tiên (giờ/phút/điểm) từ câu trả lời nhật ký để vẽ biểu đồ. */
function parseMetric(text: string | undefined): number | null {
  if (!text) return null;
  const m = text.match(/(\d+(?:[.,]\d+)?)/);
  return m ? parseFloat(m[1].replace(",", ".")) : null;
}

function ProgressChart({ records }: { records: Record<number, JomoDayRecord> }) {
  // Chuỗi ngày hoàn thành tích lũy + các chỉ số tự phản chiếu nếu học sinh có nhập số
  const days = JOMO_DAYS.map((d) => d.day);
  const cumulative = days.map((day) => {
    let c = 0;
    for (const dd of days) if (dd <= day && records[dd]?.done) c++;
    return c;
  });
  const screenHours = days.map((day) => (day === 1 ? parseMetric(records[1]?.answers[0]) : null));
  const peaceScore = days.map((day) => {
    if (day === 13) return parseMetric(records[13]?.answers[1]);
    if (day === 4) return parseMetric(records[4]?.answers[0]);
    return null;
  });

  const W = 560, H = 160, PAD = 28;
  const maxY = 21;
  const x = (i: number) => PAD + (i / (days.length - 1)) * (W - PAD * 2);
  const y = (v: number) => H - PAD - (v / maxY) * (H - PAD * 2);

  const cumLine = days.map((_, i) => `${x(i)},${y(cumulative[i])}`).join(" ");
  const hasMetrics = screenHours.some(Boolean) || peaceScore.some(Boolean);

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-sm font-bold text-slate-800">Biểu đồ tiến bộ thực hành</p>
        <div className="flex items-center gap-4 text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5"><span className="w-4 h-0.5 bg-[#236B5B] inline-block" /> Ngày hoàn thành (tích lũy)</span>
          {hasMetrics && <span className="flex items-center gap-1.5"><span className="w-4 h-0.5 bg-[#B84E28] inline-block" /> Chỉ số tự đánh giá (giờ/điểm)</span>}
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-40">
        {[0, 7, 14, 21].map((v) => (
          <g key={v}>
            <line x1={PAD} x2={W - PAD} y1={y(v)} y2={y(v)} stroke="#E6E2D8" strokeWidth="1" />
            <text x={PAD - 6} y={y(v) + 3} textAnchor="end" fontSize="9" fill="#8A939B" className="num">{v}</text>
          </g>
        ))}
        <polyline points={cumLine} fill="none" stroke="#236B5B" strokeWidth="2.5" strokeLinejoin="round" />
        {hasMetrics && (
          <>
            {screenHours.map((v, i) => v != null && (
              <circle key={`s${i}`} cx={x(i)} cy={H - PAD - (Math.min(v, 12) / 12) * (H - PAD * 2)} r="3.5" fill="#B84E28" />
            ))}
            {peaceScore.map((v, i) => v != null && (
              <circle key={`p${i}`} cx={x(i)} cy={H - PAD - (Math.min(v, 10) / 10) * (H - PAD * 2)} r="3.5" fill="#B8860B" />
            ))}
          </>
        )}
        {[1, 7, 14, 21].map((d) => (
          <text key={d} x={x(days.indexOf(d))} y={H - 8} textAnchor="middle" fontSize="9" fill="#8A939B" className="num">N{d}</text>
        ))}
      </svg>
      <p className="text-[11px] text-slate-400 mt-1">
        {hasMetrics
          ? "Chấm cam = chỉ số em tự ghi trong nhật ký (giờ màn hình Ngày 1, điểm FOMO/bình an)."
          : "Hoàn thành thêm ngày và nhập số liệu vào nhật ký để biểu đồ hiển thị chỉ số của em."}
      </p>
    </div>
  );
}

export default function JomoJourney({
  jumpDay,
  onJumpHandled,
}: {
  jumpDay?: number | null;
  onJumpHandled?: () => void;
}) {
  const [records, setRecords] = useLocalStorage<Record<number, JomoDayRecord>>("fomo_jomo", {});
  const { signs } = useJourney();
  const prioDays = useMemo(() => priorityDays(signs), [signs]);
  const [profile, setProfile] = useLocalStorage<JomoProfile>("fomo_profile", {
    name: "", grade: "", school: "", social: "", goal: "",
  });
  const [profileOpen, setProfileOpen] = useState(false);
  const [pDraft, setPDraft] = useState<JomoProfile>(profile);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [weekTab, setWeekTab] = useState<1 | 2 | 3>(1);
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

      {/* Biểu đồ tiến bộ thực tế */}
      {doneCount > 0 && <ProgressChart records={records} />}

      {/* Sổ tay — tab đánh dấu tuần */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {JOMO_WEEKS.map((w) => {
          const active = weekTab === w.week;
          const palette =
            w.week === 1
              ? active ? "bg-amber-100 border-amber-400 text-amber-900" : "bg-white border-slate-200 text-slate-500 hover:border-amber-300"
              : w.week === 2
                ? active ? "bg-teal-100 border-teal-400 text-teal-900" : "bg-white border-slate-200 text-slate-500 hover:border-teal-300"
                : active ? "bg-[#EBF4F1] border-[#236B5B] text-[#1C252C]" : "bg-white border-slate-200 text-slate-500 hover:border-[#236B5B]/40";
          const done = JOMO_DAYS.filter((d) => d.week === w.week && records[d.day]?.done).length;
          return (
            <button
              key={w.week}
              onClick={() => setWeekTab(w.week)}
              className={`shrink-0 rounded-t-xl rounded-b-md border px-4 py-2.5 text-left transition ${palette}`}
            >
              <p className="text-xs font-extrabold leading-tight">Tuần {w.week}</p>
              <p className="text-[10px] font-semibold opacity-75 leading-tight mt-0.5">{done}/7 ngày</p>
            </button>
          );
        })}
      </div>
      {(() => {
        const week = JOMO_WEEKS.find((w) => w.week === weekTab)!;
        const days = JOMO_DAYS.filter((d) => d.week === week.week);
        return (
          <div className="rounded-b-2xl rounded-tr-2xl border border-slate-200 bg-[#FDFBF7] p-4 sm:p-5">
            <div className="flex items-baseline justify-between mb-4 border-b border-dashed border-slate-300 pb-3">
              <div>
                <h3 className="font-extrabold text-slate-800 text-sm">{week.label}</h3>
                <p className="text-[11px] text-slate-400">{week.subtitle} • {week.days}</p>
              </div>
              <span className="text-[11px] font-bold text-[#236B5B]">{days.filter((d) => records[d.day]?.done).length}/7 hoàn thành</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {days.map((d) => {
                const rec = records[d.day];
                const isDone = rec?.done;
                return (
                  <button
                    key={d.day}
                    onClick={() => openDay(d.day)}
                    className={`relative text-left rounded-xl border p-4 pt-5 transition hover:shadow-md bg-white ${
                      isDone ? "border-[#236B5B]/40" : "border-slate-200 hover:border-teal-300"
                    }`}
                  >
                    {isDone && (
                      <span className="absolute -top-2.5 right-3 rotate-[-6deg] inline-flex items-center gap-1 rounded-full border-2 border-[#236B5B] bg-[#EBF4F1] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-[#236B5B]">
                        <CheckCircle2 className="w-3 h-3" /> Hoàn thành
                      </span>
                    )}
                    {prioDays.has(d.day) && (
                      <span className="absolute -top-2.5 left-3 rotate-[4deg] inline-flex items-center rounded-full border border-[#B84E28]/50 bg-[#FAF0EB] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-[#B84E28]">
                        Ưu tiên cho bạn
                      </span>
                    )}
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${isDone ? "bg-[#236B5B] text-white" : "bg-slate-100 text-slate-500"}`}>
                        Ngày {d.day}
                      </span>
                      {isDone ? <CheckCircle2 className="w-4 h-4 text-[#236B5B]" /> : <Circle className="w-4 h-4 text-slate-300" />}
                    </div>
                    <p className="font-bold text-slate-800 text-sm leading-snug">{d.title}</p>
                    <p className="text-xs text-[#236B5B] italic mt-1.5 leading-snug">"{d.message}"</p>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Day detail — sổ tay mở 2 trang */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-6"
          onClick={() => setSelectedDay(null)}
        >
          <div
            className="w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl grid md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Trang trái — chủ đề & thử thách */}
            <div className="bg-[#FDFBF7] p-6 sm:p-7 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#236B5B] text-white">
                  Ngày {selected.day}
                </span>
                <button onClick={() => setSelectedDay(null)} className="text-slate-400 hover:text-slate-600 p-1" aria-label="Đóng"><X className="w-4 h-4" /></button>
              </div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#236B5B] mb-1">
                {JOMO_WEEKS.find((w) => w.week === selected.week)?.label}
              </p>
              <h3 className="font-extrabold text-slate-800 text-lg leading-snug">{selected.title}</h3>
              <blockquote className="mt-4 border-l-[3px] border-[#E5A93B] pl-4">
                <p className="text-sm sm:text-[15px] italic text-slate-600 leading-relaxed">"{selected.message}"</p>
              </blockquote>
              <div className="mt-5 rounded-xl border border-dashed border-[#236B5B]/40 bg-[#EBF4F1]/50 p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#236B5B] mb-1.5">Thử thách JOMO trong ngày</p>
                <p className="text-sm text-slate-700 leading-relaxed">{selected.challenge}</p>
              </div>
              <p className="mt-auto pt-5 text-[10px] text-slate-400 leading-relaxed">
                Trường THCS Chu Văn An – Ea Kar • Sổ tay Vượt bẫy FOMO – JOMO Journey
              </p>
            </div>

            {/* Trang phải — nhật ký kẻ dòng */}
            <div className="notebook-lines bg-[#FDFBF7] p-6 sm:p-7 flex flex-col border-t md:border-t-0 md:border-l border-slate-200/70">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-1.5">
                <PenLine className="w-3.5 h-3.5" /> Nhật ký tự phản chiếu
              </p>
              <div className="space-y-4 flex-1">
                {selected.journal.map((q, i) => (
                  <div key={i}>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">{q}</label>
                    <input
                      className="w-full bg-transparent border-b border-slate-300 focus:border-[#236B5B] focus:outline-none text-sm text-slate-800 py-1.5 placeholder:text-slate-300"
                      placeholder="Em ghi lại tại đây…"
                      value={answers[i] ?? ""}
                      onChange={(e) => setAnswers((a) => { const n = [...a]; n[i] = e.target.value; return n; })}
                    />
                  </div>
                ))}
                {selected.day === 21 && (
                  <div className="rounded-xl border-2 border-amber-300 bg-amber-50/70 p-4 space-y-2.5">
                    <p className="text-[10px] font-bold text-amber-800 uppercase tracking-widest">Lời cam kết hành vi số</p>
                    <p className="text-xs text-slate-700 italic leading-relaxed">"{DAY21_COMMITMENT}"</p>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <input type="checkbox" checked={commit} onChange={(e) => setCommit(e.target.checked)} className="w-4 h-4 accent-[#236B5B]" />
                      Em đồng ý và ký cam kết
                    </label>
                    {commit && (
                      <input className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" placeholder="Ký tên" value={sign} onChange={(e) => setSign(e.target.value)} />
                    )}
                  </div>
                )}
              </div>
              <div className="flex gap-2 mt-5">
                <button onClick={() => saveDay(true)} className="flex-1 rounded-xl bg-[#236B5B] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#256B5C] transition flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Hoàn thành ngày {selected.day}
                </button>
                <button onClick={() => saveDay(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 transition">
                  Lưu nháp
                </button>
              </div>
            </div>
          </div>
        </div>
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
