export interface AssessmentDimension {
  id: string;
  label: string;
  shortLabel: string;
  icon: string;
  color: string;
  questions: string[];
}

export const ASSESSMENT_DIMENSIONS: AssessmentDimension[] = [
  {
    id: "A",
    label: "Nhóm A – Nhận thức & Thái độ về sự ngắt kết nối",
    shortLabel: "Nhóm A",
    icon: "Brain",
    color: "#1C252C",
    questions: [
      "Em cảm thấy thoải mái và bình tĩnh ngay cả khi không kiểm tra điện thoại/mạng xã hội trong nhiều giờ liền.",
      "Em không cảm thấy lo lắng hay bất an khi thấy bạn bè tham gia các hoạt động hoặc sự kiện mà em không có mặt.",
      "Em nhận thức rõ ràng rằng những hình ảnh lung linh trên mạng xã hội chỉ là một phần nhỏ của thực tế.",
      "Em sẵn sàng tắt thông báo điện thoại khi cần tập trung học tập hoặc thư giãn mà không sợ bị 'bỏ lỡ' tin tức.",
      "Em cảm thấy hài lòng với cuộc sống thực tế của bản thân thay vì so sánh mình với người khác trên mạng.",
    ],
  },
  {
    id: "B",
    label: "Nhóm B – Khả năng Tự kiểm soát & Quản lý thời gian số",
    shortLabel: "Nhóm B",
    icon: "Timer",
    color: "#236B5B",
    questions: [
      "Em tự chủ động giới hạn thời gian sử dụng mạng xã hội hàng ngày (ví dụ: đặt hẹn giờ ứng dụng, tắt máy trước khi ngủ).",
      "Em không bị lôi kéo vào việc lướt mạng xã hội liên tục (doomscrolling) khi đang làm bài tập hoặc ôn thi.",
      "Em có thói quen để điện thoại xa tầm tay khi ăn cơm cùng gia đình hoặc khi đi ngủ.",
      "Em biết cách từ chối tham gia các cuộc thảo luận hoặc trào lưu tiêu cực, không bổ ích trên không gian mạng.",
      "Em tuân thủ nghiêm túc các quy tắc sử dụng thiết bị số do gia đình và nhà trường đề ra.",
    ],
  },
  {
    id: "C",
    label: "Nhóm C – Trải nghiệm & Kết nối cuộc sống thực tế",
    shortLabel: "Nhóm C",
    icon: "Users",
    color: "#B84E28",
    questions: [
      "Em ưu tiên dành thời gian trò chuyện trực tiếp, chơi thể thao hoặc tham gia câu lạc bộ hơn là nhắn tin trên mạng.",
      "Em có thể tận hưởng trọn vẹn một chuyến đi chơi/buổi tiệc mà không cần phải chụp ảnh đăng mạng liên tục.",
      "Em duy trì các sở thích cá nhân không liên quan đến màn hình số (đọc sách, vẽ tranh, chơi nhạc cụ, vận động...).",
      "Em cảm thấy gắn kết và tìm thấy niềm vui thật sự từ những cuộc gặp gỡ trực tiếp với bạn bè và gia đình.",
      "Em biết cách tìm kiếm sự hỗ trợ trực tiếp từ thầy cô, cha mẹ khi gặp khó khăn thay vì chỉ chia sẻ lên mạng.",
    ],
  },
  {
    id: "D",
    label: "Nhóm D – Năng lực Hành vi số & An toàn tâm lý số",
    shortLabel: "Nhóm D",
    icon: "ShieldCheck",
    color: "#E5A93B",
    questions: [
      "Em biết cách chọn lọc nội dung lành mạnh, tích cực để theo dõi trên không gian mạng.",
      "Em chủ động hủy theo dõi (unfollow) hoặc ẩn (mute) các trang/bản tin gây áp lực tâm lý hoặc cảm xúc tiêu cực.",
      "Em suy nghĩ kỹ về hậu quả và tính xác thực trước khi chia sẻ hoặc bình luận bất kỳ thông tin nào trên mạng.",
      "Em biết cách bảo vệ thông tin cá nhân và tôn trọng sự riêng tư của người khác khi tương tác trực tiếp hay trực tuyến.",
      "Em có khả năng lan tỏa lối sống tích cực, ứng xử văn minh và hướng dẫn bạn bè cùng thực hành JOMO.",
    ],
  },
];

export const SCALE_LABELS = [
  "1 – Hoàn toàn không đúng",
  "2 – Ít khi đúng",
  "3 – Đúng một phần",
  "4 – Thường xuyên đúng",
  "5 – Hoàn toàn đúng",
];

export const RESULT_LEVELS = [
  {
    min: 20,
    max: 49,
    level: "Mức độ Thấp",
    tag: "Nguy cơ FOMO cao",
    color: "#B84E28",
    advice:
      "Em đang phụ thuộc nhiều vào mạng xã hội và dễ lo âu khi bỏ lỡ thông tin. Hãy tham gia trọn vẹn mô hình can thiệp và thực hành Cẩm nang FOMO CHECK – JOMO JOURNEY — bắt đầu từ Tuần 1 của Sổ tay 21 ngày.",
  },
  {
    min: 50,
    max: 74,
    level: "Mức độ Trung bình",
    tag: "Đang chuyển đổi",
    color: "#E5A93B",
    advice:
      "Em đã có nhận thức ban đầu về JOMO nhưng khả năng tự kiểm soát chưa ổn định. Cần rèn luyện thêm kỹ năng quản lý thời gian số và thiết lập ranh giới thiết bị — tập trung Tuần 2 của hành trình.",
  },
  {
    min: 75,
    max: 100,
    level: "Mức độ Cao",
    tag: "Thực hành JOMO tốt",
    color: "#236B5B",
    advice:
      "Em có năng lực hành vi số vững vàng, tự chủ trong sử dụng công nghệ và tận hưởng cuộc sống thực tế tốt. Em có thể đảm nhận vai trò Đại sứ JOMO — hãy thử Ngày 20: lan tỏa tinh thần JOMO cho bạn bè!",
  },
];

// legacy exports kept for unused Journal.tsx
export const EMOTION_OPTIONS = [
  { emoji: "😰", label: "Bồn chồn" },
  { emoji: "😔", label: "Buồn / Tủi" },
  { emoji: "😤", label: "Bực mình" },
  { emoji: "😴", label: "Mệt mỏi" },
  { emoji: "😌", label: "Bình yên" },
  { emoji: "😊", label: "Vui vẻ" },
];

export const TRIGGER_OPTIONS = [
  "So sánh xã hội",
  "Thông báo",
  "Áp lực bạn bè",
  "Khác",
];
