export type EncCategory =
  | "concept"
  | "signs"
  | "triggers"
  | "proscons"
  | "skills";

export interface EncEntry {
  id: string;
  category: EncCategory;
  title: string;
  icon: string;
  summary: string;
  content: string[];
}

export const ENC_CATEGORIES: { id: EncCategory; label: string }[] = [
  { id: "concept", label: "Khái niệm cốt lõi" },
  { id: "signs", label: "Dấu hiệu nhận diện" },
  { id: "triggers", label: "Tác nhân kích hoạt" },
  { id: "proscons", label: "Lợi & rủi ro MXH" },
  { id: "skills", label: "Kỹ năng ứng phó" },
];

export const ENC_ENTRIES: EncEntry[] = [
  // ===== KHÁI NIỆM CỐT LÕI =====
  {
    id: "what-fomo",
    category: "concept",
    title: "FOMO là gì?",
    icon: "HelpCircle",
    summary: "Fear of Missing Out — nỗi sợ bỏ lỡ.",
    content: [
      "FOMO (Fear of Missing Out) là cảm giác lo lắng, bồn chồn khi nghĩ rằng người khác đang có trải nghiệm vui vẻ, thông tin mới hoặc cơ hội mà mình đang bỏ lỡ.",
      "Nó thường xuất hiện khi em lướt mạng xã hội: thấy bạn bè đi chơi, khoe thành tích, hoặc tham gia trào lưu mới — và đột nhiên cảm thấy 'mình đang lỡ mất gì đó'.",
      "FOMO KHÔNG phải là bệnh hay lỗi của em. Đó là một phản ứng tâm lý tự nhiên khi não được 'huấn luyện' bởi thiết kế của các ứng dụng.",
    ],
  },
  {
    id: "what-jomo",
    category: "concept",
    title: "JOMO là gì?",
    icon: "Sparkles",
    summary: "Joy of Missing Out — niềm vui khi được bỏ lỡ.",
    content: [
      "JOMO (Joy of Missing Out) là niềm vui, sự nhẹ nhõm khi em CHỦ ĐỘNG chọn không tham gia một hoạt động trên mạng để dành thời gian cho điều ý nghĩa hơn.",
      "Thay vì cảm giác 'tôi phải xem mới được', JOMO là cảm giác 'tôi không cần xem — tôi có việc của tôi'.",
      "JOMO không phải là né tránh công nghệ, mà là sự tự chủ: em vẫn dùng mạng xã hội, nhưng theo cách em CHỌN, không phải cách app bắt em.",
    ],
  },
  {
    id: "fomo-vs-jomo",
    category: "concept",
    title: "FOMO vs JOMO — So sánh",
    icon: "Scale",
    summary: "Hai cực đối lập của cùng một hành vi.",
    content: [
      "FOMO: 'Tôi phải xem ngay, không xem sẽ bỏ lỡ' → bị động, lo lắng, mất kiểm soát.",
      "JOMO: 'Tôi chọn xem hay không xem, tùy mình' → chủ động, bình yên, tự do.",
      "Cùng một hành động — mở điện thoại xem story — nhưng khác nhau hoàn toàn ở CÁCH em nghĩ và CẢM NHẬN trước khi làm.",
      "Mục tiêu của hành trình này: biến FOMO thành JOMO bằng cách nhận diện cảm xúc và lựa chọn có ý thức.",
    ],
  },

  // ===== DẤU HIỆU NHẬN DIỆN =====
  {
    id: "sign-emotion",
    category: "signs",
    title: "Dấu hiệu ở Cảm xúc",
    icon: "Heart",
    summary: "Những cảm xúc thường gặp khi bị FOMO.",
    content: [
      "Bồn chồn: không ngồi yên được khi không kiểm tra điện thoại.",
      "Lo lắng: sợ mình bỏ lỡ tin quan trọng, tin nhắn nhóm, trào lưu mới.",
      "Ghen tị: thấy bạn bè vui vẻ, thành công, đẹp hơn mình.",
      "Tức giận nhỏ: khi thấy mình 'kém' hơn ai đó trên mạng.",
      "Trống rỗng: sau khi lướt mạng xong mà không thấy vui hơn.",
    ],
  },
  {
    id: "sign-thought",
    category: "signs",
    title: "Dấu hiệu ở Suy nghĩ",
    icon: "Brain",
    summary: "Những suy nghĩ tự động khi bị FOMO.",
    content: [
      "'Mọi người đều biết chuyện này mà mình không' — sợ tụt hậu thông tin.",
      "'Bạn ấy có gì mà mình không có?' — so sánh bản thân.",
      "'Nếu mình không tham gia, sẽ bị bạn bè bỏ rơi' — sợ bị loại khỏi nhóm.",
      "'Mình phải đăng để được chú ý' — phụ thuộc vào phản hồi.",
      "'Đêm nay không xem thì phí quá' — cảm giác lãng phí thời gian.",
    ],
  },
  {
    id: "sign-behavior",
    category: "signs",
    title: "Dấu hiệu ở Hành vi",
    icon: "Eye",
    summary: "Những hành vi dễ nhận thấy nhất.",
    content: [
      "Cầm điện thoại vô thức: mở máy mà không có mục đích cụ thể.",
      "Kiểm tra thông báo liên tục: mỗi rung nhẹ cũng mở máy xem.",
      "Khó tập trung học: cứ 5-10 phút lại nghĩ đến điện thoại.",
      "Ngủ muộn vì lướt video: hứa 'chỉ xem thêm một video nữa'.",
      "Đăng bài xong liên tục xem like: chờ đợi phản hồi.",
      "Thấy bạn bè đi chơi thì tự ti: ảnh hưởng tâm trạng cả ngày.",
    ],
  },

  // ===== TÁC NHÂN KÍCH HOẠT =====
  {
    id: "trigger-compare",
    category: "triggers",
    title: "So sánh xã hội",
    icon: "Users",
    summary: "Vì sao so sánh là 'bẫy' tự nhiên.",
    content: [
      "Não người có xu hướng tự nhiên so sánh mình với người khác — đây là bản năng sinh tồn để biết mình đứng ở đâu trong nhóm.",
      "Nhưng trên MXH, người ta thường chỉ đăng 'khoảnh khắc đẹp' — thành công, vui vẻ, ngoại hình ấn tượng — chứ hiếm khi đăng thất bại hay buồn.",
      "Khi em so sánh 'hậu trường của mình' với 'sân khấu của người khác', em đang so sánh hai thứ không cùng một mặt phẳng — điều này luôn khiến mình thấy 'kém'.",
      "Mẹo: trước khi so sánh, tự hỏi 'Mình đang so sánh điều gì? Có công bằng không?'",
    ],
  },
  {
    id: "trigger-peer",
    category: "triggers",
    title: "Áp lực bạn bè",
    icon: "UsersRound",
    summary: "Khi 'được tham gia' quan trọng hơn 'nên tham gia'.",
    content: [
      "Áp lực bạn bè (peer pressure) là khi em làm theo ý nhóm để không bị 'lạc lõng' — ngay cả khi bản thân không muốn.",
      "Trên MXH, áp lực này còn mạnh hơn vì em THẤY rõ ai đang tham gia, ai không — và sợ mình là 'người duy nhất' không làm.",
      "Từ chối khéo là kỹ năng: nói ngắn gọn, rõ lý do, đề xuất thay thế. 'Trend này em thấy chưa phù hợp, mình chơi trò khác nha?'",
      "Bạn bè thật sự sẽ tôn trọng em khi em dám nói 'không' một cách lịch sự — điều đó còn giúp nhóm bền vững hơn.",
    ],
  },
  {
    id: "trigger-notify",
    category: "triggers",
    title: "Vòng lặp thông báo & Cuộn vô tận",
    icon: "BellRing",
    summary: "Cách ứng dụng 'giữ chân' người dùng.",
    content: [
      "Các ứng dụng được thiết kế để gửi thông báo và đề xuất nội dung 'không bao giờ hết' — kỹ thuật gọi là 'vòng lặp cuộn vô tận' (infinite scroll).",
      "Mỗi lần điện thoại rung, não tiết ra một chút dopamine 'chờ đợi' — cảm giác này khiến em muốn kiểm tra NGAY, ngay cả khi đang học hay đang ngủ.",
      "Cách phá vòng lặp: tắt thông báo không cần thiết, đặt giới hạn thời gian (Screen Time), và thay 'thói quen mở máy' bằng 'thói quen làm việc khác'.",
      "Nhớ: thông báo chỉ là thông tin, không phải mệnh lệnh. Em có quyền quyết định khi nào xem.",
    ],
  },

  // ===== LỢI ÍCH & RỦI RO =====
  {
    id: "proscons",
    category: "proscons",
    title: "Lợi ích & Rủi ro của MXH",
    icon: "Scale",
    summary: "MXH là công cụ — không phải kẻ thù.",
    content: [
      "MXH là CÔNG CỤ: nó có thể giúp em kết nối bạn bè xa, học hỏi điều mới, chia sẻ sở thích — và cũng có thể gây áp lực, so sánh, mất tập trung nếu em dùng không chủ động.",
      "Lợi ích khi dùng có ý thức: kết nối với bạn bè, học thêm kiến thức, tham gia cộng đồng sở thích, thể hiện bản thân sáng tạo.",
      "Rủi ro khi dùng bị động: so sánh tiêu cực, mất ngủ, giảm tập trung học, phụ thuộc vào like/comment.",
      "Mục tiêu KHÔNG phải là bỏ MXH — mà là dùng nó như một công cụ phục vụ em, không phải để nó điều khiển em.",
    ],
  },

  // ===== KỸ NĂNG ỨNG PHÓ =====
  {
    id: "skill-10min",
    category: "skills",
    title: "Quy tắc 10 phút",
    icon: "Timer",
    summary: "Đếm ngược trước khi mở máy.",
    content: [
      "Khi muốn mở điện thoại 'xem một chút', hãy đếm ngược 10 giây trước.",
      "Trong 10 giây đó, tự hỏi: 'Mình thực sự CẦN xem không, hay chỉ MUỐN xem?'",
      "Nếu sau 10 giây vẫn muốn — mở máy. Nếu không — đặt máy xuống, làm việc khác.",
      "Quy tắc này giúp 'khoảng cách' giữa thôi thúc và hành động, cho não em thời gian lựa chọn thay vì phản ứng tự động.",
    ],
  },
  {
    id: "skill-notify",
    category: "skills",
    title: "Tắt thông báo không thiết yếu",
    icon: "BellOff",
    summary: "Giảm 'tiếng gọi' của ứng dụng.",
    content: [
      "Vào Cài đặt → Thông báo trên điện thoại và TẮT thông báo của các ứng dụng không thực sự cần thiết (TikTok, Instagram, game...).",
      "Chỉ giữ thông báo từ: tin nhắn gia đình, trường học, hoặc ứng dụng học tập.",
      "Kết quả: điện thoại ít 'rung' hơn → não em ít bị 'gọi' ra khỏi việc đang làm hơn.",
      "Nếu sợ bỏ lỡ tin quan trọng, hãy hẹn 'giờ xem thông báo' cố định 2-3 lần/ngày thay vì liên tục.",
    ],
  },
  {
    id: "skill-3questions",
    category: "skills",
    title: "Hỏi 3 câu lọc thông minh",
    icon: "ListChecks",
    summary: "Trước khi làm bất cứ điều gì trên mạng.",
    content: [
      "Câu 1: Điều này có THỰC SỰ cần thiết với mình không?",
      "Câu 2: Việc này có PHÙ HỢP với mục tiêu và thời gian hiện tại không?",
      "Câu 3: Nếu không làm, mình có thể dành thời gian cho điều GÌ Ý NGHĨA HƠN không?",
      "Nếu trả lời được câu 3 bằng một hoạt động cụ thể (đọc sách, thể thao, trò chuyện...), hãy thử làm hoạt động đó trước — rồi quay lại quyết định.",
    ],
  },
  {
    id: "skill-alternative",
    category: "skills",
    title: "Tìm hoạt động thay thế",
    icon: "RefreshCw",
    summary: "Lấp đầy khoảng trống bằng điều tốt hơn.",
    content: [
      "Khi muốn lướt mạng 'cho vui', hãy chuẩn bị sẵn danh sách hoạt động thay thế: đọc truyện, vẽ, đá bóng, nấu ăn, nghe nhạc, trò chuyện với người thân...",
      "Bí quyết: đặt danh sách này ở nơi dễ thấy (trên bàn học, trong ví) để khi thôi thúc đến, em có sẵn lựa chọn.",
      "Hoạt động thay thế không cần 'hay' — chỉ cần khiến tay em bận và đầu em rảnh khỏi màn hình.",
      "Sau vài lần thử, em sẽ phát hiện nhiều sở thích mới mà trước đây không có thời gian để khám phá.",
    ],
  },
  {
    id: "skill-trusted",
    category: "skills",
    title: "Chia sẻ với người lớn đáng tin cậy",
    icon: "ShieldCheck",
    summary: "Không phải lúc nào cũng phải tự giải quyết.",
    content: [
      "Nếu em thấy áp lực trên mạng quá lớn, hoặc không biết cách từ chối bạn bè — hãy nói chuyện với bố mẹ, thầy cô, hoặc người lớn em tin tưởng.",
      "Người lớn có kinh nghiệm hơn trong việc xử lý tình huống xã hội và có thể giúp em tìm giải pháp phù hợp.",
      "Chia sẻ KHÔNG phải là 'thua' — mà là một cách khôn ngoan để học hỏi và được hỗ trợ.",
      "Nhớ: mọi cảm xúc của em đều hợp lệ và xứng đáng được lắng nghe.",
    ],
  },
  {
    id: "jomo-signs",
    category: "signs",
    title: "Biểu hiện sống JOMO",
    icon: "BellOff",
    summary: "Những thói quen nhỏ tạo nên sự tự do số.",
    content: [
      "JOMO không phải là bỏ hẳn mạng xã hội — mà là làm chủ công nghệ. Những biểu hiện điển hình: tắt thông báo không khẩn cấp và chỉ kiểm tra điện thoại theo khung giờ em tự đặt.",
      "Đặt 'vùng không điện thoại': phòng ngủ, bàn học, giờ ăn cơm — nơi điện thoại không được phép xuất hiện.",
      "Tận hưởng đời thực mà không cần check-in: chơi thể thao, đọc sách, vẽ, đi dạo — và thấy đủ vui mà không cần đăng lên mạng.",
      "Biết nói 'KHÔNG' với trào lưu vô bổ, biết hài lòng với tiến bộ của chính mình thay vì so sánh với người khác.",
    ],
  },
  {
    id: "jomo-benefits",
    category: "proscons",
    title: "Tác động tích cực của JOMO",
    icon: "Heart",
    summary: "Sống chậm lại — sống sâu hơn.",
    content: [
      "Tâm trí bình an hơn: ít bị kéo vào vòng lặp so sánh, ít bồn chồn khi không có thông báo mới.",
      "Học tập sâu và hiệu quả hơn nhờ khả năng tập trung được rèn luyện mỗi ngày.",
      "Ngủ ngon hơn rõ rệt khi điện thoại được sạc xa giường và màn hình tắt trước giờ ngủ.",
      "Gắn kết chiều sâu với gia đình và bạn bè — những cuộc trò chuyện trực tiếp không thể thay thế bằng tin nhắn.",
      "Phát triển năng lực hành vi số an toàn: biết chọn lọc, biết từ chối, biết tôn trọng bản thân và người khác.",
    ],
  },
];

// Phân nhánh Bách khoa: FOMO (cam) đối xứng JOMO (xanh ngọc). Entry không liệt kê thuộc cả hai.
export const ENC_BRANCH: Record<string, "fomo" | "jomo" | "both"> = {
  "what-fomo": "fomo",
  "what-jomo": "jomo",
  "jomo-signs": "jomo",
  "jomo-benefits": "jomo",
  "sign-emotion": "fomo",
  "sign-thought": "fomo",
  "sign-behavior": "fomo",
  "trigger-compare": "fomo",
  "trigger-peer": "fomo",
  "trigger-notify": "fomo",
};

export function entryBranch(id: string): "fomo" | "jomo" | "both" {
  return ENC_BRANCH[id] ?? "both";
}
