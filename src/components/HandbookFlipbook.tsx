import { useRef, useState } from "react";
import HTMLFlipBook from "react-pageflip";
import {
  ChevronLeft, ChevronRight, Maximize2, Printer, List,
} from "lucide-react";
import { JOMO_WEEKS, JOMO_DAYS, DAY21_COMMITMENT } from "../data/jomo";

const INK = "#1E293B";
const JOMO = "#2D7A68";
const JOMO_DARK = "#225D4F";
const FOMO = "#C85A32";
const PAPER = "#FDFBF7";

const FOMO_SIGNS = [
  "Kiểm tra điện thoại liên tục một cách vô thức",
  "Bồn chồn, bất an khi không có mạng hoặc thông báo",
  "So sánh bản thân qua story, điểm số, chuyến đi của bạn bè",
  "Sợ lạc hậu trào lưu (trend) và sợ bị loại khỏi nhóm",
  "Lướt tin tiêu cực (doomscrolling) trước khi ngủ",
];

const FOMO_IMPACTS = [
  ["Giấc ngủ", "Thức khuya lướt máy, ngủ không sâu, sáng dậy mệt mỏi"],
  ["Học tập", "Mất tập trung, khó ghi nhớ bài, thành tích giảm sút"],
  ["Cảm xúc", "Tự ti, lo âu, áp lực phải luôn 'online' và được công nhận"],
  ["Kết nối", "Xa cách gia đình, bạn bè ngoài đời thực dù vẫn nhắn tin"],
];

const JOMO_SIGNS = [
  "Tắt thông báo không khẩn cấp, kiểm tra máy theo giờ tự đặt",
  "Đặt 'vùng không điện thoại': phòng ngủ, bàn học, giờ ăn cơm",
  "Tận hưởng đời thực mà không cần check-in hay chụp ảnh đăng mạng",
  "Biết nói 'KHÔNG' với trào lưu vô bổ, xu hướng tiêu cực",
  "Hài lòng với tiến bộ của chính mình thay vì so sánh người khác",
];

const JOMO_BENEFITS = [
  "Tâm trí bình an — ít bị kéo vào vòng lặp so sánh",
  "Học tập sâu và hiệu quả hơn nhờ khả năng tập trung",
  "Ngủ ngon hơn khi điện thoại sạc xa giường",
  "Gắn kết chiều sâu với gia đình và bạn bè ngoài đời",
  "Năng lực hành vi số an toàn, trưởng thành",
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

const FOMO_VS_JOMO: [string, string, string][] = [
  ["Khi bị FOMO dẫn dắt", "Kiểm tra điện thoại mỗi vài phút, sợ bỏ lỡ tin tức", "Thấy bạn bè vui mà mình không có mặt → tự ti, ghen tị"],
  ["Khi chủ động sống JOMO", "Dùng máy theo mục đích và khung giờ tự đặt", "Tập trung việc đang làm, tận hưởng khoảnh khắc hiện tại"],
  ["Giấc ngủ & học tập", "Thức khuya doomscrolling, sáng khó tập trung", "Ngủ sớm, dậy sớm, học tập sâu và nhớ lâu hơn"],
  ["Cảm xúc", "Bồn chồn, áp lực phải luôn 'online'", "Bình an, tự chủ, hài lòng với chính mình"],
];

const TOTAL_PAGES = 10;

function PageShell({ n, children, dark = false }: { n: number; children: React.ReactNode; dark?: boolean }) {
  return (
    <div
      className="relative h-full w-full overflow-hidden p-7 sm:p-9 flex flex-col"
      style={{ background: dark ? JOMO_DARK : PAPER, color: dark ? "#F3EDE2" : INK }}
    >
      {children}
      <p className={`absolute bottom-3 right-5 text-[10px] font-semibold tracking-wide ${dark ? "text-[#F3EDE2]/60" : "text-slate-400"}`}>
        {n} / {TOTAL_PAGES}
      </p>
    </div>
  );
}

function Cover({ page = 1 }: { page?: number }) {
  return (
    <PageShell n={page} dark>
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-5">
        <div className="flex items-center gap-4">
          <img src="/assets/school-logo.jpg" alt="Trường THCS Chu Văn An – Ea Kar" className="h-16 w-16 rounded-full object-cover border-2 border-[#E5A93B]/70" />
          <img src="/logo.png" alt="Rùa JOMO" className="h-14 w-14 rounded-full object-contain bg-white/10 p-1" />
        </div>
        <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5A93B]">Trường THCS Chu Văn An – Ea Kar</p>
        <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">CẨM NANG VƯỢT BẪY FOMO<br />SỐNG CHẤT JOMO</h2>
        <p className="text-sm text-[#F3EDE2]/80 max-w-xs">Làm chủ thế giới số dành cho học sinh THCS</p>
        <div className="w-16 h-px bg-[#E5A93B]/60" />
        <p className="text-[11px] text-[#F3EDE2]/60 leading-relaxed">
          Tác giả: Nguyễn Bùi Minh Tuấn, Phan Lê Hoàng Bách<br />
          Giáo viên hướng dẫn: Võ Thị Kim Anh<br />
          Năm học 2025 – 2026
        </p>
      </div>
    </PageShell>
  );
}

function FomoIntro() {
  return (
    <PageShell n={2}>
      <p className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: FOMO }}>Phần 1 — Nhận diện FOMO</p>
      <h3 className="text-xl font-extrabold mt-2">FOMO là gì?</h3>
      <p className="text-[13px] leading-relaxed mt-2 text-slate-600">
        FOMO (Fear of Missing Out) — <em>Hội chứng sợ bị bỏ lỡ</em> — là cảm giác lo lắng, bồn chồn
        khi nghĩ rằng người khác đang có trải nghiệm vui vẻ, thông tin mới hoặc cơ hội mà mình đang bỏ lỡ.
        Nó thường xuất hiện khi lướt mạng xã hội: thấy bạn bè đi chơi, khoe thành tích, tham gia trào lưu —
        và đột nhiên cảm thấy "mình đang lỡ mất gì đó".
      </p>
      <p className="mt-3 rounded-lg bg-[#FDF1EC] border border-[#D96B43]/25 px-4 py-3 text-[13px] leading-relaxed" style={{ color: FOMO }}>
        FOMO không phải là bệnh hay lỗi của em. Đây là phản ứng tâm lý tự nhiên khi não được
        "huấn luyện" bởi thiết kế của các ứng dụng.
      </p>
      <h4 className="text-sm font-extrabold mt-5 mb-2">5 dấu hiệu cốt lõi</h4>
      <ol className="space-y-1.5">
        {FOMO_SIGNS.map((s, i) => (
          <li key={i} className="flex gap-2.5 text-[12.5px] leading-snug text-slate-700">
            <span className="shrink-0 w-5 h-5 rounded-full bg-[#FDF1EC] border border-[#D96B43]/30 text-[#C85A32] text-[10px] font-extrabold flex items-center justify-center">{i + 1}</span>
            {s}
          </li>
        ))}
      </ol>
    </PageShell>
  );
}

function FomoImpacts() {
  return (
    <PageShell n={3}>
      <p className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: FOMO }}>Phần 1 — Tác động</p>
      <h3 className="text-xl font-extrabold mt-2">FOMO ảnh hưởng thế nào đến học sinh THCS?</h3>
      <div className="grid grid-cols-1 gap-3 mt-5">
        {FOMO_IMPACTS.map(([k, v]) => (
          <div key={k} className="rounded-xl border border-[#D96B43]/25 bg-[#FDF1EC]/60 px-4 py-3">
            <p className="text-sm font-extrabold" style={{ color: FOMO }}>{k}</p>
            <p className="text-[12.5px] text-slate-600 leading-relaxed mt-1">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-auto pt-5 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <p className="text-[12px] text-slate-500 leading-relaxed">
          <strong className="text-slate-700">Câu hỏi tự vấn:</strong> "Khi không có điện thoại 1 giờ,
          em cảm thấy thế nào?" — Câu trả lời của em chính là điểm khởi đầu để làm chủ bản thân.
        </p>
      </div>
    </PageShell>
  );
}

function JomoIntro() {
  return (
    <PageShell n={4}>
      <p className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: JOMO }}>Phần 2 — Chìa khóa sống JOMO</p>
      <h3 className="text-xl font-extrabold mt-2">JOMO là gì?</h3>
      <p className="text-[13px] leading-relaxed mt-2 text-slate-600">
        JOMO (Joy of Missing Out) — <em>Niềm vui khi chủ động lựa chọn</em> — là trạng thái tâm lý
        bình an khi em <strong>tự quyết định</strong> mình muốn dùng công nghệ như thế nào,
        thay vì bị các ứng dụng và trào lưu kéo đi.
      </p>
      <p className="mt-3 rounded-lg bg-[#EAF5F1] border border-[#2D7A68]/25 px-4 py-3 text-[13px] leading-relaxed" style={{ color: JOMO }}>
        JOMO không có nghĩa là tắt máy 0 giờ mỗi ngày — mà là <strong>làm chủ công nghệ</strong>:
        dùng đúng lúc, đúng việc, và vẫn tận hưởng trọn vẹn cuộc sống thực tế.
      </p>
      <h4 className="text-sm font-extrabold mt-5 mb-2">Biểu hiện của người sống JOMO</h4>
      <ul className="space-y-1.5">
        {JOMO_SIGNS.map((s, i) => (
          <li key={i} className="flex gap-2.5 text-[12.5px] leading-snug text-slate-700">
            <span className="shrink-0 w-5 h-5 rounded-full bg-[#EAF5F1] border border-[#2D7A68]/30 text-[#2D7A68] text-[10px] font-extrabold flex items-center justify-center">{i + 1}</span>
            {s}
          </li>
        ))}
      </ul>
    </PageShell>
  );
}

function JomoBenefits() {
  return (
    <PageShell n={5}>
      <p className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: JOMO }}>Phần 2 — Lợi ích</p>
      <h3 className="text-xl font-extrabold mt-2">Sống JOMO mang lại điều gì?</h3>
      <div className="grid grid-cols-1 gap-3 mt-5">
        {JOMO_BENEFITS.map((b, i) => (
          <div key={i} className="flex gap-3 rounded-xl border border-[#2D7A68]/20 bg-[#EAF5F1]/50 px-4 py-3">
            <span className="shrink-0 w-6 h-6 rounded-full bg-[#2D7A68] text-white text-[11px] font-extrabold flex items-center justify-center">{i + 1}</span>
            <p className="text-[13px] text-slate-700 leading-relaxed">{b}</p>
          </div>
        ))}
      </div>
      <div className="mt-auto pt-5 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <p className="text-[12px] text-slate-500 leading-relaxed">
          <strong className="text-slate-700">Hành trình 21 ngày</strong> trong Sổ tay JOMO được thiết kế
          để em tự trải nghiệm từng lợi ích trên — không qua lý thuyết suông.
        </p>
      </div>
    </PageShell>
  );
}

function Compare() {
  return (
    <PageShell n={6}>
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">Phần 3 — Đối chiếu</p>
      <h3 className="text-xl font-extrabold mt-2">FOMO vs. JOMO</h3>
      <div className="mt-4 rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="bg-slate-50">
              <th className="px-3 py-2 text-left font-extrabold text-[#C85A32] w-1/3">Bị FOMO dẫn dắt</th>
              <th className="px-3 py-2 text-left font-extrabold text-[#2D7A68] w-1/3">Chủ động sống JOMO</th>
              <th className="px-3 py-2 text-left font-bold text-slate-500 w-1/3">Khía cạnh</th>
            </tr>
          </thead>
          <tbody>
            {FOMO_VS_JOMO.map((row, i) => (
              <tr key={i} className="border-t border-slate-100 align-top">
                <td className="px-3 py-2.5 text-slate-600 leading-snug">{row[0]}</td>
                <td className="px-3 py-2.5 text-slate-700 leading-snug font-medium">{row[1]}</td>
                <td className="px-3 py-2.5 text-slate-400 text-[10.5px] leading-snug">{row[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-auto pt-4 text-[12px] text-slate-500 leading-relaxed">
        Cùng một chiếc điện thoại — khác nhau ở chỗ <strong>ai là người cầm lái</strong>.
      </p>
    </PageShell>
  );
}

function GoldenRules() {
  return (
    <PageShell n={7}>
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">Phần 3 — Bộ lọc thông minh</p>
      <h3 className="text-xl font-extrabold mt-2">3 câu hỏi vàng</h3>
      <p className="text-[13px] text-slate-500 mt-1">Trước khi mở điện thoại — hãy dừng lại 3 giây và hỏi:</p>
      <div className="mt-5 space-y-3">
        {GOLDEN_RULES.map((q, i) => (
          <div key={i} className="flex gap-3 rounded-xl border border-[#2D7A68]/25 bg-[#EAF5F1]/60 px-4 py-3.5">
            <span className="shrink-0 w-7 h-7 rounded-full bg-[#2D7A68] text-white text-xs font-extrabold flex items-center justify-center">{i + 1}</span>
            <p className="text-[13.5px] font-semibold text-slate-800 leading-snug self-center">{q}</p>
          </div>
        ))}
      </div>
      <div className="mt-auto pt-4 rounded-xl bg-[#225D4F] text-[#F3EDE2] px-4 py-3">
        <p className="text-[12.5px] leading-relaxed">
          Nếu cả 3 câu trả lời đều là "chưa cần" — hãy thử hít thở 3 nhịp, làm 15 phút việc chính trước,
          rồi mới quyết định có mở máy hay không.
        </p>
      </div>
    </PageShell>
  );
}

function Principles() {
  return (
    <PageShell n={8}>
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">Phần 4 — Nguyên tắc vàng</p>
      <h3 className="text-xl font-extrabold mt-2">5 nguyên tắc làm chủ thế giới số</h3>
      <ol className="mt-4 space-y-2.5">
        {PRINCIPLES.map((p, i) => (
          <li key={i} className="flex gap-3 text-[13px] text-slate-700 leading-snug">
            <span className="shrink-0 w-6 h-6 rounded-full border border-[#E5A93B] text-[#B8860B] text-[11px] font-extrabold flex items-center justify-center">{i + 1}</span>
            {p}
          </li>
        ))}
      </ol>
      <div className="mt-auto pt-4 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <p className="text-[12px] text-slate-500 leading-relaxed">
          <strong className="text-slate-700">3 tuần chuyển đổi:</strong> Tỉnh thức số → Ranh giới số →
          Tận hưởng & Lan tỏa — đúng lộ trình trong Sổ tay 21 ngày JOMO.
        </p>
      </div>
    </PageShell>
  );
}

function Journey() {
  return (
    <PageShell n={9}>
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">Phần 4 — Lộ trình 21 ngày</p>
      <h3 className="text-xl font-extrabold mt-2">Hành trình JOMO trong 3 tuần</h3>
      <div className="mt-4 space-y-4">
        {JOMO_WEEKS.map((w) => {
          const days = JOMO_DAYS.filter((d) => d.week === w.week);
          return (
            <div key={w.week}>
              <div className="flex items-baseline gap-2 mb-1.5">
                <p className="text-[13px] font-extrabold" style={{ color: JOMO }}>{w.label}</p>
                <p className="text-[10px] text-slate-400">{w.subtitle} • {w.days}</p>
              </div>
              <ul className="grid grid-cols-1 gap-y-1">
                {days.map((d) => (
                  <li key={d.day} className="flex gap-2 text-[11.5px] text-slate-600 leading-snug">
                    <span className="shrink-0 w-8 text-right font-bold text-slate-400">N{d.day}</span>
                    <span className="truncate">{d.title}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </PageShell>
  );
}

function BackCover({
  doneDays, lastScore, signer,
}: { doneDays: number; lastScore: number | null; signer: string | null }) {
  return (
    <PageShell n={10} dark>
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
        <img src="/logo.png" alt="Rùa JOMO" className="h-14 w-14 rounded-full object-contain bg-white/10 p-1" />
        <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5A93B]">Dấu ấn hành trình của em</p>
        <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
          <div className="rounded-xl border border-[#E5A93B]/30 bg-white/5 px-3 py-3">
            <p className="text-2xl font-extrabold text-[#E5A93B]">{doneDays}<span className="text-sm">/21</span></p>
            <p className="text-[10px] text-[#F3EDE2]/60 mt-0.5">Ngày JOMO hoàn thành</p>
          </div>
          <div className="rounded-xl border border-[#E5A93B]/30 bg-white/5 px-3 py-3">
            <p className="text-2xl font-extrabold text-[#E5A93B]">{lastScore != null ? lastScore : "—"}</p>
            <p className="text-[10px] text-[#F3EDE2]/60 mt-0.5">Điểm đánh giá gần nhất</p>
          </div>
        </div>
        <div className="rounded-xl border border-[#E5A93B]/25 bg-white/5 px-4 py-3 max-w-sm">
          <p className="text-[11px] italic text-[#F3EDE2]/80 leading-relaxed">"{DAY21_COMMITMENT}"</p>
          {signer && <p className="text-[11px] font-bold text-[#E5A93B] mt-1.5">— {signer}</p>}
        </div>
        <p className="text-[10px] text-[#F3EDE2]/50 leading-relaxed max-w-xs">
          Từ FOMO đến JOMO — em đã làm chủ chính mình.<br />
          Trường THCS Chu Văn An – Ea Kar • Năm học 2025 – 2026
        </p>
      </div>
    </PageShell>
  );
}

export default function HandbookFlipbook({
  doneDays, lastScore, signer,
}: { doneDays: number; lastScore: number | null; signer: string | null }) {
  const bookRef = useRef<any>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [tocOpen, setTocOpen] = useState(false);

  const PAGES = [
    <Cover key="c" />,
    <FomoIntro key="fi" />,
    <FomoImpacts key="fp" />,
    <JomoIntro key="ji" />,
    <JomoBenefits key="jb" />,
    <Compare key="cmp" />,
    <GoldenRules key="gr" />,
    <Principles key="pr" />,
    <Journey key="j" />,
    <BackCover key="bc" doneDays={doneDays} lastScore={lastScore} signer={signer} />,
  ];

  const goTo = (i: number) => {
    bookRef.current?.turnToPage(i);
    setTocOpen(false);
  };

  const tocLabels = [
    "Bìa", "Nhận diện FOMO", "Tác động FOMO", "Chìa khóa JOMO",
    "Lợi ích JOMO", "Đối chiếu", "3 câu hỏi vàng", "5 nguyên tắc",
    "Lộ trình 21 ngày", "Dấu ấn của em",
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-100">
        <p className="text-sm font-bold text-slate-800">Cẩm nang FOMO – JOMO — sách lật trang tương tác</p>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => wrapRef.current?.requestFullscreen?.()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:border-teal-400 hover:text-teal-700 transition"
          >
            <Maximize2 className="w-3.5 h-3.5" /> Toàn màn hình
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 rounded-lg bg-[#2D7A68] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#256B5C] transition"
          >
            <Printer className="w-3.5 h-3.5" /> In / PDF
          </button>
        </div>
      </div>

      <div ref={wrapRef} className="bg-[#E9E4DA] p-3 sm:p-6">
        <div className="mx-auto" style={{ maxWidth: 980 }}>
          <HTMLFlipBook
            ref={bookRef}
            width={800}
            height={560}
            size="stretch"
            minWidth={300}
            maxWidth={1100}
            minHeight={380}
            maxHeight={760}
            startPage={0}
            startZIndex={0}
            autoSize={false}
            drawShadow
            flippingTime={650}
            usePortrait
            maxShadowOpacity={0.4}
            showCover
            mobileScrollSupport
            clickEventForward
            useMouseEvents
            swipeDistance={30}
            showPageCorners
            disableFlipByClick={false}
            onFlip={(e: any) => setPage(e.data ?? 0)}
            className="w-full"
            style={{}}
          >
            {PAGES}
          </HTMLFlipBook>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-t border-slate-100">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => bookRef.current?.flipPrev()}
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:border-teal-400 hover:text-teal-700 transition disabled:opacity-40"
            disabled={page <= 0}
            aria-label="Trang trước"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => bookRef.current?.flipNext()}
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:border-teal-400 hover:text-teal-700 transition disabled:opacity-40"
            disabled={page >= TOTAL_PAGES - 1}
            aria-label="Trang sau"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold text-slate-500 ml-1">Trang {page + 1} / {TOTAL_PAGES}</span>
        </div>
        <div className="relative">
          <button
            onClick={() => setTocOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:border-teal-400 hover:text-teal-700 transition"
          >
            <List className="w-3.5 h-3.5" /> Mục lục
          </button>
          {tocOpen && (
            <div className="absolute right-0 bottom-full mb-1.5 w-56 rounded-xl border border-slate-200 bg-white shadow-lg py-1.5 z-20">
              {tocLabels.map((t, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i)}
                  className={`w-full text-left px-3.5 py-1.5 text-xs hover:bg-teal-50 ${i === page ? "font-bold text-[#2D7A68]" : "text-slate-600"}`}
                >
                  {i + 1}. {t}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
