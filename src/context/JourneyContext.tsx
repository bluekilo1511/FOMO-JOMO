import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { Pause, Play, Square, Music } from "lucide-react";
import { useLocalStorage } from "../hooks/useLocalStorage";

export interface FomoSign {
  id: string;
  label: string;
  hint: string;
  /** Ngày trong Sổ tay 21 ngày liên quan trực tiếp */
  days: number[];
}

export const FOMO_SIGNS: FomoSign[] = [
  { id: "check-phone", label: "Kiểm tra điện thoại liên tục", hint: "Cứ vài phút lại mở máy 'xem có gì mới không'", days: [3, 11, 12] },
  { id: "compare", label: "So sánh bản thân qua story, điểm số", hint: "Thấy bạn bè khoe thành tích hay chuyến đi mà thấy mình thua kém", days: [4, 10, 14] },
  { id: "late-night", label: "Thức khuya lướt clip, tin tức", hint: "Hứa 'xem nốt 1 clip' rồi trôi qua 1–2 tiếng", days: [5, 8] },
  { id: "group-pressure", label: "Áp lực nhóm chat, trào lưu", hint: "Sợ bị loại khỏi nhóm, FOMO khi không tham gia trend", days: [2, 9, 20] },
  { id: "negative-news", label: "Đọc tin tiêu cực, drama", hint: "Doomscrolling tin giật gân, mâu thuẫn học đường trước khi ngủ", days: [13, 3] },
];

export function priorityDays(signs: string[]): Set<number> {
  const set = new Set<number>();
  signs.forEach((id) => FOMO_SIGNS.find((s) => s.id === id)?.days.forEach((d) => set.add(d)));
  return set;
}

export interface Track {
  id: string;
  title: string;
  src: string;
}

interface JourneyCtx {
  signs: string[];
  toggleSign: (id: string) => void;
  relates: string[];
  toggleRelate: (id: string) => void;
  track: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playTrack: (t: Track) => void;
  togglePlay: () => void;
  stopTrack: () => void;
  seek: (t: number) => void;
}

const Ctx = createContext<JourneyCtx | null>(null);

export function useJourney(): JourneyCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useJourney must be used inside JourneyProvider");
  return ctx;
}

export function JourneyProvider({ children }: { children: ReactNode }) {
  const [signs, setSigns] = useLocalStorage<string[]>("fomo_signs", []);
  const [relates, setRelates] = useLocalStorage<string[]>("fomo_relates", []);
  const [track, setTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const toggleSign = useCallback((id: string) => {
    setSigns((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
  }, [setSigns]);

  const toggleRelate = useCallback((id: string) => {
    setRelates((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
  }, [setRelates]);

  const ensureAudio = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.addEventListener("timeupdate", () => setCurrentTime(audioRef.current!.currentTime));
      audioRef.current.addEventListener("loadedmetadata", () => setDuration(audioRef.current!.duration || 0));
      audioRef.current.addEventListener("ended", () => setIsPlaying(false));
      audioRef.current.addEventListener("pause", () => setIsPlaying(false));
      audioRef.current.addEventListener("play", () => setIsPlaying(true));
    }
    return audioRef.current;
  };

  const playTrack = useCallback((t: Track) => {
    const a = ensureAudio();
    if (track?.id === t.id) { a.play().catch(() => {}); return; }
    setTrack(t);
    setCurrentTime(0);
    a.src = t.src;
    a.play().catch(() => setIsPlaying(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track]);

  const togglePlay = useCallback(() => {
    const a = ensureAudio();
    if (!track) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track]);

  const stopTrack = useCallback(() => {
    audioRef.current?.pause();
    setTrack(null);
    setIsPlaying(false);
    setCurrentTime(0);
  }, []);

  const seek = useCallback((t: number) => {
    const a = audioRef.current;
    if (a) { a.currentTime = t; setCurrentTime(t); }
  }, []);

  const value = useMemo<JourneyCtx>(() => ({
    signs, toggleSign, relates, toggleRelate, track, isPlaying, currentTime, duration,
    playTrack, togglePlay, stopTrack, seek,
  }), [signs, toggleSign, relates, toggleRelate, track, isPlaying, currentTime, duration, playTrack, togglePlay, stopTrack, seek]);

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  return (
    <Ctx.Provider value={value}>
      {children}
      {/* Persistent audio mini-player */}
      {track && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0 z-40 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-slate-200 bg-white/95 backdrop-blur shadow-lg px-4 py-3 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#DFF5EE] border border-[#0F8B74]/20 flex items-center justify-center shrink-0">
              <Music className="w-4 h-4 text-[#0F8B74]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">{track.title}</p>
              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.1}
                value={currentTime}
                onChange={(e) => seek(parseFloat(e.target.value))}
                className="w-full h-1 mt-1 accent-[#0F8B74]"
              />
              <p className="text-[10px] text-slate-400 num">{fmt(currentTime)} / {fmt(duration)}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button onClick={togglePlay} className="p-2 rounded-full bg-[#0F8B74] text-white hover:bg-[#0B6E5E] transition" aria-label={isPlaying ? "Tạm dừng" : "Phát"}>
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button onClick={stopTrack} className="p-2 rounded-full border border-slate-200 text-slate-500 hover:bg-slate-50 transition" aria-label="Tắt">
                <Square className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}
