import { useState } from "react";
import { Podcast, Video, ExternalLink, Headphones } from "lucide-react";
import { SectionTitle } from "./ui";

const AUDIO_ITEMS = [
  {
    title: "Tập 1: FOMO là gì? Vì sao não mình 'nghiện' tin tức",
    desc: "Nhóm tác giả trò chuyện về cơ chế tâm lý phía sau hội chứng sợ bị bỏ lỡ và cách não bộ phản ứng với thông báo.",
    dur: "12 phút",
  },
  {
    title: "Tập 2: Từ doomscrolling đến JOMO — câu chuyện của một ngày bình yên",
    desc: "Một ngày thực tế của học sinh THCS khi bắt đầu thực hành tắt thông báo và sống chậm lại.",
    dur: "15 phút",
  },
  {
    title: "Tập 3: Nói KHÔNG với trào lưu — giữ giá trị của riêng mình",
    desc: "Vì sao không cần tham gia mọi cuộc vui trên mạng để có giá trị, và cách từ chối khéo léo.",
    dur: "10 phút",
  },
];

const VIDEO_ITEMS = [
  { title: "Phóng sự: 21 ngày không 'cày' mạng xã hội", desc: "Hành trình thực tế của nhóm bạn trong 3 tuần thực hành JOMO.", dur: "8 phút" },
  { title: "Kể chuyện: Đêm khuya và chiếc điện thoại cám dỗ", desc: "Tình huống quen thuộc của học sinh THCS trước khi ngủ.", dur: "6 phút" },
  { title: "Hướng dẫn: Cài đặt 'Vùng Không Điện thoại' trong 5 phút", desc: "Các bước cụ thể để thiết lập ranh giới thiết bị số cho gia đình.", dur: "5 phút" },
];

function MediaCard({ title, desc, dur, kind }: { title: string; desc: string; dur: string; kind: "audio" | "video" }) {
  const Icon = kind === "audio" ? Headphones : Video;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-11 h-11 rounded-xl bg-[#EAF5F1] border border-[#2D7A68]/20 flex items-center justify-center">
          <Icon className="w-5 h-5 text-[#2D7A68]" />
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{dur}</p>
          <p className="font-bold text-slate-800 text-sm leading-snug">{title}</p>
        </div>
      </div>
      <p className="text-xs text-slate-500 leading-relaxed flex-1">{desc}</p>
      <div className="mt-4 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-center">
        <p className="text-[11px] font-bold text-amber-700">Sắp ra mắt — Đang hoàn thiện sản xuất bởi nhóm tác giả</p>
      </div>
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
              tab === id ? "bg-[#2D7A68] text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-[#2D7A68]"
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((it) => <MediaCard key={it.title} {...it} kind={tab} />)}
      </div>

      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-6 text-center">
        <p className="text-sm text-slate-500">
          Nhóm tác giả sẽ cập nhật file âm thanh/video thật vào thư mục <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">public/media/</code> — khi có file, các thẻ này sẽ tự phát được ngay trên trang.
        </p>
        <a
          href="https://heyzine.com/flip-book/e97b50fc14.html"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 mt-3 text-sm font-bold text-[#2D7A68] hover:underline"
        >
          Đọc Cẩm nang FOMO bản lật trang trước <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
