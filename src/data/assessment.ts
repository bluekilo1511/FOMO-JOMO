export interface AssessmentDimension {
  id: string;
  label: string;
  icon: string;
  color: string;
  questions: string[];
}

export const ASSESSMENT_DIMENSIONS: AssessmentDimension[] = [
  {
    id: "info",
    label: "Sợ bỏ lỡ thông tin",
    icon: "Newspaper",
    color: "#6366F1",
    questions: [
      "Em lo mình sẽ bỏ lỡ tin tức hoặc thông tin quan trọng nếu không cập nhật mạng xã hội thường xuyên.",
      "Em cảm thấy bồn chồn khi không biết bạn bè đang nói gì trên mạng.",
      "Em thường kiểm tra điện thoại để xem có tin nhắn hay cập nhật mới nào không.",
    ],
  },
  {
    id: "compare",
    label: "So sánh xã hội",
    icon: "Scale",
    color: "#F59E0B",
    questions: [
      "Em thường so sánh bản thân với người khác qua những gì họ đăng trên mạng.",
      "Khi thấy bạn bè khoe thành tích hoặc đồ vật, em cảm thấy mình kém hơn.",
      "Em đôi khi cảm thấy ghen tị khi thấy người khác có cuộc sống 'vui vẻ hơn'.",
    ],
  },
  {
    id: "notify",
    label: "Áp lực phản hồi & thông báo",
    icon: "BellRing",
    color: "#14B8A6",
    questions: [
      "Em cảm thấy cần phải đăng bài hoặc tương tác để 'không bị quên'.",
      "Em thường xuyên kiểm tra like, comment sau khi đăng nội dung.",
      "Tiếng thông báo trên điện thoại khiến em muốn mở máy ngay lập tức.",
    ],
  },
  {
    id: "focus",
    label: "Ảnh hưởng đến tập trung & nghỉ ngơi",
    icon: "Moon",
    color: "#8B5CF6",
    questions: [
      "Em khó tập trung học hoặc làm việc vì nghĩ đến điện thoại/mạng xã hội.",
      "Em thường ngủ muộn hơn dự định vì lướt mạng xã hội.",
      "Em cảm thấy mệt mỏi hoặc 'cháy máy' sau khi dùng mạng xã hội quá lâu.",
    ],
  },
];

export const SCALE_LABELS = [
  "Không bao giờ",
  "Hiếm khi",
  "Thỉnh thoảng",
  "Thường xuyên",
  "Rất thường xuyên",
];

export interface Suggestion {
  keywords: string[];
  title: string;
  description: string;
  icon: string;
}

export const SUGGESTIONS: Suggestion[] = [
  {
    keywords: ["info", "notify"],
    title: "Thiết lập 'giờ vàng' không màn hình",
    description:
      "Chọn 1-2 khung giờ cố định mỗi ngày (ví dụ: 19h-20h) để tắt thông báo MXH. Trong thời gian này, hãy làm một việc khác: đọc sách, thể thao, hoặc trò chuyện với gia đình.",
    icon: "Timer",
  },
  {
    keywords: ["compare"],
    title: "Luyện 'nhìn thấy điểm sáng của mình'",
    description:
      "Mỗi tối, ghi lại 1 điều em đã làm tốt hoặc biết ơn trong ngày. So sánh bản thân với 'em của hôm qua' thay vì so sánh với người khác trên mạng.",
    icon: "Star",
  },
  {
    keywords: ["focus"],
    title: "Thử Pomodoro 25 phút",
    description:
      "Đặt hẹn giờ 25 phút tập trung hoàn toàn (không điện thoại), nghỉ 5 phút. Sau 4 vòng, nghỉ dài hơn. Cách này giúp não 'tập trung' như một cơ bắp.",
    icon: "Focus",
  },
  {
    keywords: ["notify"],
    title: "Giảm 'tiếng gọi' của ứng dụng",
    description:
      "Vào Cài đặt điện thoại → Thông báo, TẮT thông báo của MXH và game. Chỉ giữ lại tin nhắn gia đình và trường học. Em sẽ bất ngờ vì điện thoại 'yên' hơn nhiều.",
    icon: "BellOff",
  },
  {
    keywords: ["info"],
    title: "Hỏi 3 câu trước khi mở máy",
    description:
      "Trước khi mở MXH, tự hỏi: (1) Mình cần gì? (2) Có cách nào khác để biết không? (3) Nếu không xem ngay có sao không? — 90% thời gian câu trả lời là 'không sao'.",
    icon: "ListChecks",
  },
  {
    keywords: ["compare", "focus"],
    title: "Tìm hoạt động thay thế 'ngoài màn hình'",
    description:
      "Lập danh sách 5 hoạt động em thích làm không cần điện thoại: đá bóng, vẽ, đọc truyện, nấu ăn, đi dạo... Đặt danh sách này trên bàn học để khi thôi thúc đến, em có sẵn lựa chọn.",
    icon: "RefreshCw",
  },
  {
    keywords: ["info", "compare", "notify", "focus"],
    title: "Trao đổi với người lớn đáng tin cậy",
    description:
      "Nếu cảm giác áp lực trên mạng quá lớn, hãy nói chuyện với bố mẹ hoặc thầy cô em tin tưởng. Người lớn có kinh nghiệm và có thể giúp em tìm giải pháp phù hợp.",
    icon: "ShieldCheck",
  },
];

export const EMOTION_OPTIONS = [
  { emoji: "😰", label: "Lo lắng" },
  { emoji: "😔", label: "Tự ti" },
  { emoji: "😤", label: "Bồn chồn" },
  { emoji: "😵‍💫", label: "Mất tập trung" },
  { emoji: "😌", label: "Bình tĩnh" },
  { emoji: "😊", label: "Vui vẻ" },
];

export const TRIGGER_OPTIONS = [
  "So sánh xã hội",
  "Thông báo",
  "Áp lực bạn bè",
  "Khác",
];
