import { useState } from "react";
import { BookOpenText } from "lucide-react";
import { SectionTitle } from "./ui";
import PdfFlipbook from "./PdfFlipbook";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { FOMO_PDF_URL, JOMO_PDF_URL } from "../data/handbookConfig";
import type { JomoDayRecord } from "../types";

const BOOKS = [
  {
    key: "fomo",
    title: "Cẩm nang FOMO",
    sub: "Nhận diện dấu hiệu & thoát bẫy bỏ lỡ",
    pdf: FOMO_PDF_URL,
    bg: "#F06438",
    spine: "#B8431F",
  },
  {
    key: "jomo",
    title: "Cẩm nang JOMO",
    sub: "Sống chủ động & tận hưởng đời thực",
    pdf: JOMO_PDF_URL,
    bg: "#0F8B74",
    spine: "#0B6E5E",
  },
] as const;

export default function Guidebook() {
  const [openBook, setOpenBook] = useState<(typeof BOOKS)[number] | null>(null);
  const [records] = useLocalStorage<Record<number, JomoDayRecord>>("fomo_jomo", {});
  const doneDays = Object.values(records).filter((r) => r.done).length;

  return (
    <div className="space-y-6">
      <SectionTitle title="Cẩm nang FOMO – JOMO" subtitle="Hai cuốn sách điện tử lật trang — mở ra và đọc như sách thật." />

      {/* Kệ gỗ ấm + 2 bìa sách 3D */}
      <div className="rounded-3xl bg-[#8B5E3C] p-5 sm:p-8 shadow-inner">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10 items-end">
          {BOOKS.map((b) => (
            <button
              key={b.key}
              onClick={() => setOpenBook(b)}
              className="group relative text-left rounded-r-2xl rounded-l-md overflow-hidden shadow-lg hover:-translate-y-2 hover:shadow-2xl transition-all duration-300"
              style={{ background: b.bg, perspective: "1200px" }}
            >
              {/* gáy sách */}
              <div className="absolute left-0 top-0 bottom-0 w-4 sm:w-5" style={{ background: b.spine }} />
              <div className="absolute left-4 sm:left-5 top-0 bottom-0 w-px bg-black/20" />
              <div className="pl-8 sm:pl-10 pr-6 py-8 sm:py-10 min-h-[200px] flex flex-col justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/60">Trường THCS Chu Văn An – Ea Kar</p>
                  <h3 className="font-display text-2xl sm:text-[28px] font-bold text-white leading-tight mt-2">{b.title}</h3>
                  <p className="text-sm text-white/75 mt-2 leading-snug">{b.sub}</p>
                </div>
                <div className="mt-6 inline-flex items-center gap-2 self-start rounded-full bg-white/15 border border-white/25 px-4 py-2 text-xs font-bold text-white group-hover:bg-white group-hover:text-[#0F172A] transition">
                  <BookOpenText className="w-4 h-4" /> Mở sách lật trang
                </div>
              </div>
            </button>
          ))}
        </div>
        {/* mặt kệ */}
        <div className="mt-3 h-3 rounded-full bg-[#6B4429] shadow-[0_6px_12px_rgba(0,0,0,0.35)]" />
      </div>

      <p className="text-xs text-slate-500 text-center">
        Tiến độ của em: <strong className="text-[#0F8B74]">{doneDays}/21 ngày JOMO</strong> — sách Cẩm nang FOMO đã sẵn sàng bản PDF chính thức.
      </p>

      {openBook && (
        <PdfFlipbook
          title={openBook.title}
          sub={openBook.sub}
          pdfUrl={openBook.pdf}
          onClose={() => setOpenBook(null)}
        />
      )}
    </div>
  );
}
