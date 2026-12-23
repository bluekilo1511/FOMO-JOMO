export interface JomoDay {
  day: number;
  phase: 1 | 2 | 3;
  phaseLabel: string;
  title: string;
  description: string;
}

export const JOMO_PHASES = [
  {
    phase: 1 as const,
    label: "Giai đoạn 1: Nhận diện bản thân",
    days: "Ngày 1–7",
    description: "Làm quen với thói quen của mình và nhận diện những 'tín hiệu' FOMO.",
    color: "#6366F1",
  },
  {
    phase: 2 as const,
    label: "Giai đoạn 2: Thực hành tự chủ",
    days: "Ngày 8–14",
    description: "Chủ động chọn cách dùng mạng xã hội, rèn kỹ năng từ chối và tập trung.",
    color: "#14B8A6",
  },
  {
    phase: 3 as const,
    label: "Giai đoạn 3: Nuôi dưỡng JOMO",
    days: "Ngày 15–21",
    description: "Xây dựng niềm vui khi được ở trọn vẹn với bản thân và kết nối thật.",
    color: "#F59E0B",
  },
];

export const JOMO_DAYS: JomoDay[] = [
  // Phase 1
  { day: 1, phase: 1, phaseLabel: "Giai đoạn 1", title: "Ghi lại thói quen sử dụng điện thoại", description: "Ghi lại trong ngày em đã mở điện thoại bao nhiêu lần và vì lý do gì." },
  { day: 2, phase: 1, phaseLabel: "Giai đoạn 1", title: "Nhận diện những tình huống khiến mình lo sợ bị bỏ lỡ", description: "Viết ra 2-3 tình huống cụ thể khiến em cảm thấy FOMO." },
  { day: 3, phase: 1, phaseLabel: "Giai đoạn 1", title: "Ghi lại cảm xúc khi không được cập nhật mạng xã hội", description: "Thử không kiểm tra MXH 1 giờ và ghi lại cảm xúc của em." },
  { day: 4, phase: 1, phaseLabel: "Giai đoạn 1", title: "Nhận diện một lần bản thân so sánh với người khác", description: "Ghi lại một khoảnh khắc em so sánh mình với ai đó trên mạng." },
  { day: 5, phase: 1, phaseLabel: "Giai đoạn 1", title: "Xác định những thông báo không thực sự cần thiết", description: "Liệt kê các thông báo em có thể tắt ngay lập tức." },
  { day: 6, phase: 1, phaseLabel: "Giai đoạn 1", title: "Dành thời gian cho một hoạt động yêu thích ngoài mạng xã hội", description: "Chọn một hoạt động không cần điện thoại và làm trong 30 phút." },
  { day: 7, phase: 1, phaseLabel: "Giai đoạn 1", title: "Tự đánh giá những điều đã nhận ra về bản thân", description: "Viết ra 3 điều em học được về cách mình dùng công nghệ." },
  // Phase 2
  { day: 8, phase: 2, phaseLabel: "Giai đoạn 2", title: "Tắt những thông báo không cần thiết", description: "Thực hiện tắt thông báo cho ít nhất 3 ứng dụng không cần thiết." },
  { day: 9, phase: 2, phaseLabel: "Giai đoạn 2", title: "Thực hành một khoảng thời gian học tập không bị gián đoạn", description: "Học tập 45 phút liên tục không mở điện thoại." },
  { day: 10, phase: 2, phaseLabel: "Giai đoạn 2", title: "Không sử dụng điện thoại trong một bữa ăn", description: "Để điện thoại ở phòng khác trong suốt bữa ăn tối." },
  { day: 11, phase: 2, phaseLabel: "Giai đoạn 2", title: "Dành thời gian trò chuyện trực tiếp với người thân", description: "Trò chuyện trực tiếp (không qua màn hình) với người thân ít nhất 20 phút." },
  { day: 12, phase: 2, phaseLabel: "Giai đoạn 2", title: "Chủ động từ chối một nội dung không phù hợp", description: "Từ chối lịch sự một lời rủ hoặc nội dung em thấy không phù hợp." },
  { day: 13, phase: 2, phaseLabel: "Giai đoạn 2", title: "Tham gia một hoạt động thể thao hoặc sáng tạo", description: "Tham gia hoạt động thể thao, vẽ, nhạc, hoặc bất kỳ sở thích sáng tạo nào." },
  { day: 14, phase: 2, phaseLabel: "Giai đoạn 2", title: "Tự đánh giá khả năng kiểm soát hành vi số", description: "Đánh giá mức độ em kiểm soát được việc dùng điện thoại trong ngày." },
  // Phase 3
  { day: 15, phase: 3, phaseLabel: "Giai đoạn 3", title: "Đọc sách hoặc thực hiện một sở thích cá nhân", description: "Dành 30 phút cho sách hoặc sở thích cá nhân mà em yêu thích." },
  { day: 16, phase: 3, phaseLabel: "Giai đoạn 3", title: "Dành thời gian trải nghiệm thiên nhiên", description: "Đi dạo, ngắm cây, hoặc trải nghiệm thiên nhiên ít nhất 20 phút." },
  { day: 17, phase: 3, phaseLabel: "Giai đoạn 3", title: "Viết ra ba điều khiến mình biết ơn", description: "Ghi lại 3 điều em biết ơn trong cuộc sống (không liên quan MXH)." },
  { day: 18, phase: 3, phaseLabel: "Giai đoạn 3", title: "Ghi nhận một tiến bộ của bản thân thay vì so sánh", description: "Viết về một tiến bộ em đã đạt được gần đây." },
  { day: 19, phase: 3, phaseLabel: "Giai đoạn 3", title: "Dành một khoảng thời gian kết nối trực tiếp với bạn bè", description: "Gặp mặt hoặc trò chuyện trực tiếp với bạn bè ít nhất 30 phút." },
  { day: 20, phase: 3, phaseLabel: "Giai đoạn 3", title: "Chủ động lựa chọn nội dung số có ích", description: "Tìm và xem một nội dung trên mạng mang lại giá trị (học tập, cảm hứng...)." },
  { day: 21, phase: 3, phaseLabel: "Giai đoạn 3", title: "Viết thông điệp gửi bản thân về cách dùng công nghệ", description: "Viết một lời nhắn cho bản thân về cách em muốn dùng công nghệ trong tương lai." },
];

export const REFLECTION_QUESTIONS = [
  "Hôm nay em đã thực hiện hoạt động gì?",
  "Em cảm thấy như thế nào?",
  "Em có kiểm soát được nhu cầu sử dụng mạng xã hội không?",
  "Em đã nhận ra điều gì có ý nghĩa đối với bản thân?",
];

export const MAILBOX_SEED: { id: string; situation: string; feelings: string }[] = [
  {
    id: "seed-1",
    situation: "Bạn thân đăng story đi chơi với nhóm khác, không rủ mình. Em thấy rất tủi và nghĩ 'chắc mình không quan trọng'.",
    feelings: "Tủi, ghen tị, tự ti",
  },
  {
    id: "seed-2",
    situation: "Nhóm chat lớp có 100 tin nhắn về chuyện cuối tuần. Em đang học thì điện thoại rung liên tục và em không tập trung được.",
    feelings: "Bồn chồn, lo lắng bỏ lỡ",
  },
  {
    id: "seed-3",
    situation: "Một bạn cùng lớp khoe đồng hồ mới đắt tiền. Em so sánh và cảm thấy nhà mình 'nghèo' hơn, buồn cả ngày.",
    feelings: "Tự ti, so sánh, buồn",
  },
  {
    id: "seed-4",
    situation: "Em đăng ảnh lên mạng, chỉ được 5 like trong khi bạn khác được 200 like. Em bắt đầu nghĩ 'mình không đẹp bằng'.",
    feelings: "Lo lắng, mất tự tin",
  },
  {
    id: "seed-5",
    situation: "Đêm 23h em vẫn lướt video vì sợ 'không biết chuyện'. Sáng hôm sau thức dậy mệt và không muốn đi học.",
    feelings: "Mệt mỏi, sợ bỏ lỡ, hối hận",
  },
  {
    id: "seed-6",
    situation: "Bạn bè rủ tham gia trend nhảy theo nhạc mạnh. Em thấy không phù hợp nhưng sợ bị 'tụt hậu' nếu không làm.",
    feelings: "Áp lực, phân vân, sợ bị loại",
  },
];
