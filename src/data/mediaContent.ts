export interface MediaItem {
  id: string;
  title: string;
  desc: string;
  dur: string;
  /** Đường dẫn file trong public/media/ — để trống khi chưa sản xuất xong */
  src: string;
}

export const AUDIO_ITEMS: MediaItem[] = [
  {
    id: "a1",
    title: "Tập 1: FOMO là gì? Vì sao não mình 'nghiện' tin tức",
    desc: "Nhóm tác giả trò chuyện về cơ chế tâm lý phía sau hội chứng sợ bị bỏ lỡ và cách não bộ phản ứng với thông báo.",
    dur: "12 phút",
    src: "/media/audio/podcast-1.webm",
  },
  {
    id: "a2",
    title: "Tập 2: Từ doomscrolling đến JOMO — một ngày bình yên",
    desc: "Một ngày thực tế của học sinh THCS khi bắt đầu thực hành tắt thông báo và sống chậm lại.",
    dur: "15 phút",
    src: "/media/audio/podcast-2.webm",
  },
  {
    id: "a3",
    title: "Tập 3: Nói KHÔNG với trào lưu — giữ giá trị của riêng mình",
    desc: "Vì sao không cần tham gia mọi cuộc vui trên mạng để có giá trị, và cách từ chối khéo léo.",
    dur: "10 phút",
    src: "/media/audio/podcast-3.webm",
  },
];

export const VIDEO_ITEMS: MediaItem[] = [
  {
    id: "v1",
    title: "Phóng sự: 21 ngày không 'cày' mạng xã hội",
    desc: "Hành trình thực tế của nhóm bạn trong 3 tuần thực hành JOMO.",
    dur: "8 phút",
    src: "",
  },
  {
    id: "v2",
    title: "Kể chuyện: Đêm khuya và chiếc điện thoại cám dỗ",
    desc: "Tình huống quen thuộc của học sinh THCS trước khi ngủ.",
    dur: "6 phút",
    src: "",
  },
  {
    id: "v3",
    title: "Hướng dẫn: Cài đặt 'Vùng Không Điện thoại' trong 5 phút",
    desc: "Các bước cụ thể để thiết lập ranh giới thiết bị số cho gia đình.",
    dur: "5 phút",
    src: "",
  },
];
