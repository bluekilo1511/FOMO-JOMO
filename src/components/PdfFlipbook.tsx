import { useCallback, useEffect, useRef, useState } from "react";
import HTMLFlipBook from "react-pageflip";
import * as pdfjsLib from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import {
  ChevronLeft, ChevronRight, X, Maximize2, Minimize2, Download,
  Volume2, VolumeX, FileUp, ZoomIn, ZoomOut,
} from "lucide-react";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

const PLACEHOLDER_NOTE = "Đang chờ nạp file PDF chính thức";

function PlaceholderPages({ title, sub }: { title: string; sub: string }) {
  const base = "h-full w-full flex flex-col items-center justify-center text-center p-8 select-none";
  return (
    <>
      <div className={`${base} bg-[#0F8B74] text-white`}>
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/60">Trường THCS Chu Văn An – Ea Kar</p>
        <h3 className="font-display text-2xl sm:text-3xl font-bold mt-3 leading-tight">{title}</h3>
        <p className="text-sm text-white/75 mt-2">{sub}</p>
        <div className="w-14 h-px bg-white/30 my-5" />
        <p className="text-[11px] text-white/50">Vượt bẫy FOMO – JOMO Journey • Năm học 2025 – 2026</p>
      </div>
      {[1, 2, 3].map((i) => (
        <div key={i} className={`${base} bg-[#FDFBF7] text-[#0F172A]`}>
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#0F8B74]">Mục {i}</p>
          <div className="w-10 h-10 rounded-full border-2 border-[#DFF5EE] flex items-center justify-center my-4">
            <span className="font-mono text-sm font-bold text-[#0F8B74]">{i}</span>
          </div>
          <p className="text-sm font-semibold">{PLACEHOLDER_NOTE}</p>
          <p className="text-xs text-slate-400 mt-2 max-w-[220px] leading-relaxed">
            Nhóm tác giả sẽ thả file PDF vào thư mục <code className="bg-slate-100 px-1 rounded">public/pdfs/</code> — sách sẽ tự động lật trang bản thật.
          </p>
        </div>
      ))}
    </>
  );
}

async function pdfToImages(
  data: ArrayBuffer,
  maxPages = 60
): Promise<{ images: string[]; ratio: number }> {
  const pdf = await pdfjsLib.getDocument({ data }).promise;
  const out: string[] = [];
  const n = Math.min(pdf.numPages, maxPages);
  let ratio = 0.707;
  const renderScale = Math.max(2, window.devicePixelRatio || 1);
  for (let i = 1; i <= n; i++) {
    const page = await pdf.getPage(i);
    const base = page.getViewport({ scale: 1 });
    if (i === 1) ratio = base.width / base.height;
    const vp = page.getViewport({ scale: renderScale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(vp.width);
    canvas.height = Math.floor(vp.height);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvas, viewport: vp } as any).promise;
    out.push(canvas.toDataURL("image/jpeg", 0.85));
  }
  return { images: out, ratio };
}

export default function PdfFlipbook({
  title, sub, pdfUrl, onClose,
}: { title: string; sub: string; pdfUrl: string; onClose: () => void }) {
  const bookRef = useRef<any>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [pages, setPages] = useState<string[] | null>(null);
  const [ratio, setRatio] = useState(0.707);
  const [isMobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);
  const [loading, setLoading] = useState(true);
  const [isPlaceholder, setIsPlaceholder] = useState(false);
  const [page, setPage] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [error, setError] = useState("");

  const swish = useCallback(() => {
    if (muted) return;
    try {
      audioCtxRef.current ??= new AudioContext();
      const ctx = audioCtxRef.current;
      const dur = 0.18;
      const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) {
        const t = i / d.length;
        d[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * 0.25;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1400;
      bp.Q.value = 0.8;
      const g = ctx.createGain();
      g.gain.value = 0.5;
      src.connect(bp).connect(g).connect(ctx.destination);
      src.start();
    } catch { /* audio not available */ }
  }, [muted]);

  const loadFromBuffer = useCallback(async (buf: ArrayBuffer) => {
    setLoading(true);
    setError("");
    try {
      const { images, ratio: r } = await pdfToImages(buf);
      setPages(images);
      setRatio(r);
      setIsPlaceholder(false);
    } catch {
      setError("Không đọc được file PDF này.");
      setPages(null);
      setIsPlaceholder(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch(pdfUrl);
        if (!res.ok) throw new Error("missing");
        const buf = await res.arrayBuffer();
        if (alive) await loadFromBuffer(buf);
      } catch {
        if (alive) { setIsPlaceholder(true); setLoading(false); }
      }
    })();
    return () => { alive = false; };
  }, [pdfUrl, loadFromBuffer]);

  const total = pages?.length ?? 4;
  const goTo = (i: number) => bookRef.current?.turnToPage(Math.max(0, Math.min(i, total - 1)));

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    const buf = await f.arrayBuffer();
    loadFromBuffer(buf);
  };

  useEffect(() => {
    const fn = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", fn);
    return () => document.removeEventListener("fullscreenchange", fn);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") { bookRef.current?.flipNext(); swish(); }
      if (e.key === "ArrowLeft") { bookRef.current?.flipPrev(); swish(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, swish]);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-md flex flex-col" onClick={onClose}>
      {/* Toolbar trên */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 text-white" onClick={(e) => e.stopPropagation()}>
        <div className="min-w-0">
          <p className="font-bold text-sm truncate">{title}</p>
          <p className="text-[11px] text-white/60 truncate">{sub}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button onClick={() => setMuted((m) => !m)} title={muted ? "Bật tiếng lật trang" : "Tắt tiếng lật trang"} className="p-2 rounded-lg hover:bg-white/10 transition">
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={() => { if (document.fullscreenElement) document.exitFullscreen(); else wrapRef.current?.requestFullscreen?.(); }}
            title="Toàn màn hình"
            className="p-2 rounded-lg hover:bg-white/10 transition"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          {!isPlaceholder && (
            <a href={pdfUrl} download className="p-2 rounded-lg hover:bg-white/10 transition" title="Tải PDF">
              <Download className="w-4 h-4" />
            </a>
          )}
          <button onClick={() => fileRef.current?.click()} title="Thử mở file PDF từ máy" className="p-2 rounded-lg hover:bg-white/10 transition">
            <FileUp className="w-4 h-4" />
          </button>
          <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition" aria-label="Đóng">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Sách — kích thước đúng tỉ lệ trang PDF thật */}
      <div className="flex-1 flex items-center justify-center px-3 sm:px-8 pb-4 min-h-0" onClick={(e) => e.stopPropagation()}>
        {(() => {
          const pageHeight = Math.min(Math.floor(window.innerHeight - 150), 760);
          let pageWidth = Math.floor(pageHeight * ratio);
          if (isMobile) {
            pageWidth = Math.min(pageWidth, window.innerWidth - 32);
          } else if (pageWidth * 2 > window.innerWidth - 100) {
            pageWidth = Math.floor((window.innerWidth - 100) / 2);
          }
          return (
        <div ref={wrapRef} className="w-full flex items-center justify-center">
          {loading ? (
            <p className="text-white/70 text-sm">Đang tải trang sách…</p>
          ) : (
            <div style={{ transform: `scale(${zoom})`, transformOrigin: "center" }} className="transition-transform">
              <HTMLFlipBook
                ref={bookRef}
                width={pageWidth}
                height={pageHeight}
                size="fixed"
                minWidth={pageWidth}
                maxWidth={pageWidth}
                minHeight={pageHeight}
                maxHeight={pageHeight}
                autoSize={false}
                style={{}}
                startPage={0}
                startZIndex={0}
                drawShadow
                flippingTime={650}
                usePortrait={isMobile}
                maxShadowOpacity={0.4}
                showCover
                mobileScrollSupport
                clickEventForward
                useMouseEvents
                swipeDistance={30}
                showPageCorners
                disableFlipByClick={false}
                onFlip={() => { setPage(bookRef.current?.getCurrentPageIndex?.() ?? page); swish(); }}
                className="mx-auto"
              >
                {isPlaceholder || !pages ? (
                  <PlaceholderPages title={title} sub={sub} />
                ) : (
                  pages.map((src, i) => (
                    <div key={i} className="h-full w-full bg-white overflow-hidden">
                      <img src={src} alt={`Trang ${i + 1}`} className="h-full w-full object-cover" draggable={false} />
                    </div>
                  ))
                )}
              </HTMLFlipBook>
            </div>
          )}
        </div>
          );
        })()}
      </div>

      {/* Toolbar dưới */}
      <div className="px-4 pb-4 flex flex-wrap items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-1.5 rounded-2xl bg-white/10 backdrop-blur px-2 py-1.5">
          <button onClick={() => { bookRef.current?.flipPrev(); swish(); }} disabled={page <= 0} className="p-1.5 rounded-lg text-white hover:bg-white/15 disabled:opacity-30 transition" aria-label="Trang trước">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold text-white num min-w-[72px] text-center">Trang {page + 1} / {total}</span>
          <button onClick={() => { bookRef.current?.flipNext(); swish(); }} disabled={page >= total - 1} className="p-1.5 rounded-lg text-white hover:bg-white/15 disabled:opacity-30 transition" aria-label="Trang sau">
            <ChevronRight className="w-4 h-4" />
          </button>
          <input
            type="range"
            min={0}
            max={total - 1}
            value={page}
            onChange={(e) => goTo(parseInt(e.target.value))}
            className="w-28 sm:w-40 accent-[#F7B731]"
          />
          <span className="w-px h-5 bg-white/20 mx-1" />
          <button onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))} className="p-1.5 rounded-lg text-white hover:bg-white/15 transition" aria-label="Thu nhỏ">
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-[11px] font-mono text-white/70 w-9 text-center num">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))} className="p-1.5 rounded-lg text-white hover:bg-white/15 transition" aria-label="Phóng to">
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
        {error && <p className="text-[11px] text-red-300">{error}</p>}
      </div>
    </div>
  );
}
