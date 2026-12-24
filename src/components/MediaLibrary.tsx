import { useState } from "react";
import { Podcast, Video, Headphones, Play } from "lucide-react";
import { SectionTitle } from "./ui";
import { AUDIO_ITEMS, VIDEO_ITEMS, type MediaItem } from "../data/mediaContent";
import { useJourney } from "../context/JourneyContext";

function MediaCard({ item, kind }: { item: MediaItem; kind: "audio" | "video" }) {
  const Icon = kind === "audio" ? Headphones : Video;
  const { track, isPlaying, playTrack, togglePlay } = useJourney();
  const isCurrent = track?.id === item.id;
  const playable = kind === "audio" && !!item.src;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-11 h-11 rounded-xl bg-[#E3F5F0] border border-[#0D7A68]/20 flex items-center justify-center">
          <Icon className="w-5 h-5 text-[#0D7A68]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{item.dur}</p>
          <p className="font-bold text-slate-800 text-sm leading-snug">{item.title}</p>
        </div>
        {playable && (
          <button
            onClick={() => (isCurrent ? togglePlay() : playTrack({ id: item.id, title: item.title, src: item.src }))}
            className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition ${
              isCurrent && isPlaying ? "bg-[#0D7A68] text-white" : "border border-[#0D7A68]/30 text-[#0D7A68] hover:bg-[#E3F5F0]"
            }`}
            aria-label={isCurrent && isPlaying ? "Tạm dừng" : "Phát"}
          >
            <Play className="w-4 h-4" />
          </button>
        )}
      </div>
      <p className="text-xs text-slate-500 leading-relaxed flex-1">{item.desc}</p>
      {!playable && (
        <div className="mt-4 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-center">
          <p className="text-[11px] font-bold text-amber-700">
            {kind === "audio" ? "Đang hoàn thiện âm thanh" : "Đang hoàn thiện video"} — nhóm tác giả
          </p>
        </div>
      )}
    </div>
  );
}

export default function MediaLibrary() {
  const [tab, setTab] = useState<"audio" | "video">("audio");
  const items = tab === "audio" ? AUDIO_ITEMS : VIDEO_ITEMS;

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Góc Podcast & Video — Âm thanh & Góc nhìn FOMO → JOMO"
        subtitle="Nội dung audio/video do nhóm tác giả sản xuất, giúp em hiểu FOMO và thực hành JOMO qua những câu chuyện gần gũi."
        icon={<Podcast className="w-5 h-5" />}
      />

      <div className="flex gap-2">
        {([["audio", "Bài hát & Podcast", Headphones], ["video", "Video ngắn", Video]] as const).map(([id, label, Icon]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold transition ${
              tab === id ? "bg-[#0D7A68] text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-[#0D7A68]"
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((it) => <MediaCard key={it.id} item={it} kind={tab} />)}
      </div>

      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-6 text-center">
        <p className="text-sm text-slate-500">
          Nhóm tác giả sẽ cập nhật file âm thanh/video thật vào thư mục <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">public/media/</code> — khi có file, các thẻ này sẽ tự phát được ngay trên trang và mini-player sẽ phát tiếp khi em chuyển sang mục khác.
        </p>
      </div>
    </div>
  );
}
