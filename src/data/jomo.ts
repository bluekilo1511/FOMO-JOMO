export interface JomoDay {
  day: number;
  week: 1 | 2 | 3;
  title: string;
  message: string;
  challenge: string;
  journal: string[];
}

export const JOMO_WEEKS = [
  {
    week: 1 as const,
    label: "Tuần 1: Nhận diện & Tỉnh thức số",
    subtitle: "Digital Awareness",
    days: "Ngày 1–7",
  },
  {
    week: 2 as const,
    label: "Tuần 2: Thiết lập Ranh giới & Tự chủ",
    subtitle: "Digital Boundaries",
    days: "Ngày 8–14",
  },
  {
    week: 3 as const,
    label: "Tuần 3: Tận hưởng & Lan tỏa JOMO",
    subtitle: "Joy & Engagement",
    days: "Ngày 15–21",
  },
];

export const JOMO_DAYS: JomoDay[] = [
  // ===== TUẦN 1 =====
  { day: 1, week: 1, title: "Kiểm kê Thời gian Số (Screen Time Audit)", message: "Điều gì đo lường được thì mới quản lý được.", challenge: "Mở Screen Time / Digital Wellbeing, ghi lại tổng số giờ dùng máy và ứng dụng ngốn thời gian nhất hôm nay.", journal: ["Em đã dùng điện thoại/máy tính bao nhiêu giờ hôm nay?", "Ứng dụng nào ngốn thời gian nhất?", "Cảm xúc của em khi nhìn con số đó?", "Bất ngờ / Bình thường / Cần thay đổi ngay"] },
  { day: 2, week: 1, title: "Dọn dẹp Không gian Mạng (Digital Declutter)", message: "Ít hơn để chất lượng hơn.", challenge: "Hủy theo dõi (Unfollow) hoặc ẩn (Mute) ít nhất 5 tài khoản/trang tin gây áp lực so sánh hoặc drama nhảm nhí.", journal: ["Em đã Unfollow/Mute bao nhiêu tài khoản?", "Cảm giác bảng tin sau khi làm sạch thế nào?"] },
  { day: 3, week: 1, title: "Tắt Thông báo Không khẩn cấp", message: "Thông báo là người phục vụ em, không phải ông chủ của em.", challenge: "Tắt toàn bộ thông báo MXH, game, mua sắm — chỉ giữ cuộc gọi và tin nhắn khẩn cấp.", journal: ["Em đã tắt thông báo của những ứng dụng nào?", "2 giờ đầu có cảm thấy bồn chồn không? (Có / Không)"] },
  { day: 4, week: 1, title: "Đo lường Mức độ FOMO cá nhân", message: "Hiểu mình là khởi đầu của sự tự chủ.", challenge: "Tự quan sát: hôm nay em có lo lắng khi thấy bạn bè đi chơi/đạt điểm cao mà không có mình không?", journal: ["Điểm FOMO tự đánh giá hôm nay (thang 1–10)?", "Tình huống nào khiến em FOMO nhất?"] },
  { day: 5, week: 1, title: "Thử thách 1 Giờ Ngắt kết nối tuyệt đối", message: "Yên lặng để lắng nghe bản thân.", challenge: "60 phút hoàn toàn không chạm điện thoại/máy tính/TV — đọc sách, vẽ tranh hoặc đi dạo.", journal: ["Em đã ngắt kết nối trong khung giờ nào?", "Em đã làm gì trong 1 giờ đó?", "Khoảnh khắc tuyệt vời nhất là gì?"] },
  { day: 6, week: 1, title: "Bữa ăn Không thiết bị (No-Screen Meal)", message: "Thưởng thức thức ăn bằng tất cả giác quan.", challenge: "Để điện thoại ở phòng khác khi ăn cùng gia đình, trò chuyện trực tiếp suốt bữa.", journal: ["Em đã hoàn thành bữa ăn không thiết bị? (Rồi / Chưa)", "Điều thú vị nhất em nghe được từ người thân là gì?"] },
  { day: 7, week: 1, title: "Tổng kết Tuần 1 — Tỉnh thức số", message: "Mỗi bước nhỏ đều tạo nên sự chuyển biến lớn.", challenge: "Nhìn lại 6 ngày qua về thời gian dùng máy và cảm xúc của em.", journal: ["Số giờ trung bình Tuần 1 so với Ngày 1 (giảm / tăng)?", "Thay đổi tâm lý lớn nhất: Bớt bồn chồn / Tập trung học tốt hơn / Ngủ ngon hơn", "Lời tự khen ngợi bản thân:"] },
  // ===== TUẦN 2 =====
  { day: 8, week: 2, title: "Thiết lập \"Vùng Không Điện thoại\"", message: "Ranh giới rõ ràng tạo nên tự do thực sự.", challenge: "Phòng ngủ và bàn học không đặt điện thoại sau 21h30 — sạc xa giường ngủ.", journal: ["Em đã sạc điện thoại xa giường chưa? (Rồi / Chưa)", "Em đi ngủ sớm hơn bao nhiêu phút so với tuần trước?"] },
  { day: 9, week: 2, title: "Quy tắc 5 Phút Suy ngẫm trước khi Đăng bài", message: "Hãy để dấu chân số của em mang lại giá trị.", challenge: "Trước khi đăng ảnh/bình luận, dừng 5 phút tự hỏi: nội dung có chân thực và không gây tổn thương ai không?", journal: ["Em đã cân nhắc bao nhiêu bài/bình luận hôm nay?", "Động cơ thật sự của em là gì? (Chia sẻ niềm vui / Muốn kiếm Like / Theo trào lưu)"] },
  { day: 10, week: 2, title: "Nói \"KHÔNG\" với Trào lưu vô bổ", message: "Em không cần phải tham gia mọi cuộc vui để có giá trị.", challenge: "Chủ động lướt qua trend hot vô bổ hoặc tốn thời gian hôm nay.", journal: ["Em đã bỏ qua trào lưu nào?", "Cảm xúc của em lúc đó? (Thoải mái / Tự hào / Hơi tiếc nuối)"] },
  { day: 11, week: 2, title: "Thói quen Màn hình Xám (Grayscale)", message: "Tắt màu sắc ảo để mở màu sắc thực.", challenge: "Chuyển màn hình điện thoại sang chế độ Trắng – Đen để giảm kích thích thị giác.", journal: ["Em đã bật chế độ Grayscale chưa? (Rồi / Chưa)", "Biểu tượng ứng dụng có bớt 'thu hút' mắt em không? (Có / Không)"] },
  { day: 12, week: 2, title: "Thực hành Thay thế Thói quen", message: "Thay vì lướt máy, hãy làm điều em yêu thích.", challenge: "Mỗi khi tiện tay cầm máy lướt vô định, thay bằng: uống 1 ngụm nước, chống đẩy 10 cái hoặc đọc 2 trang sách.", journal: ["Em phát hiện mình lướt vô thức bao nhiêu lần?", "Em đã thay thế bằng hành động tích cực nào?"] },
  { day: 13, week: 2, title: "Hạn chế \"Doomscrolling\" bài tin tiêu cực", message: "Bảo vệ tâm trí khỏi rác thông tin.", challenge: "Dừng ngay việc đọc bài giật gân, tin tai nạn, mâu thuẫn học đường trên mạng.", journal: ["Em đã thoát khỏi doomscrolling trong vòng 10 giây chưa? (Rồi / Chưa)", "Mức độ bình an của tâm trí em (thang 1–10)?"] },
  { day: 14, week: 2, title: "Tổng kết Tuần 2 — Ranh giới số", message: "Em đã trở thành người làm chủ công nghệ.", challenge: "Đánh giá năng lực thiết lập ranh giới của em sau 14 ngày.", journal: ["Ranh giới nào em thực hiện tốt nhất?", "Mức giảm bồn chồn của em? (30% / 50% / >70%)", "Điểm tự tin tự chủ công nghệ của em (/10)?"] },
  // ===== TUẦN 3 =====
  { day: 15, week: 3, title: "Trải nghiệm Đời thực 100%", message: "Cuộc sống thực tế diễn ra bên ngoài màn hình.", challenge: "Ít nhất 2 giờ chơi thể thao, làm thủ công, nấu ăn hoặc chăm cây — không chụp ảnh đăng mạng.", journal: ["Em đã tham gia hoạt động gì?", "Niềm vui thực tế em cảm nhận được là gì?"] },
  { day: 16, week: 3, title: "Kết nối Chiều sâu", message: "Một ánh mắt, một nụ cười thực tế quý giá hơn ngàn lượt Like.", challenge: "Gặp gỡ trò chuyện trực tiếp với bạn thân hoặc ông bà/cha mẹ, lắng nghe trọn vẹn.", journal: ["Em đã kết nối với ai?", "Điều gì em hiểu thêm về họ mà MXH không cho biết?"] },
  { day: 17, week: 3, title: "Nhật ký Lòng biết ơn ngoài đời thực", message: "Trân trọng những gì mình có thay vì thèm muốn những gì người khác khoe.", challenge: "Viết ra 3 điều em biết ơn trong cuộc sống thực tế (không liên quan MXH).", journal: ["Điều biết ơn thứ nhất:", "Điều biết ơn thứ hai:", "Điều biết ơn thứ ba:"] },
  { day: 18, week: 3, title: "Cuối tuần JOMO — Detox số trọn vẹn", message: "F5 tâm hồn bằng không khí tự nhiên.", challenge: "Tắt 4G/Wifi liên tục 4 giờ vào cuối tuần, đi dạo công viên hoặc cắm trại cùng gia đình/bạn bè.", journal: ["Em đã ngắt mạng liên tục bao nhiêu giờ?", "Cảm giác tự do thư thái của em thế nào?"] },
  { day: 19, week: 3, title: "Tôn trọng Ranh giới & Riêng tư của Người khác", message: "Văn hóa số bắt đầu từ sự tôn trọng.", challenge: "Không chụp lén bạn bè làm meme, không đăng ảnh người khác khi chưa được đồng ý.", journal: ["Em đã hỏi ý kiến trước khi đăng ảnh bạn bè chưa? (Đúng / Chưa có dịp)", "Em tự đánh giá mức độ văn minh số của mình? (Rất tốt / Cần cải thiện)"] },
  { day: 20, week: 3, title: "Lan tỏa Tinh thần JOMO", message: "Niềm vui nhân đôi khi được chia sẻ.", challenge: "Chia sẻ trải nghiệm JOMO với ít nhất 1 người bạn và rủ bạn tham gia cùng.", journal: ["Em đã chia sẻ với bạn nào?", "Phản ứng của bạn ấy? (Hào hứng / Tò mò / Muốn thử sức cùng)"] },
  {
    day: 21, week: 3, title: "TỔNG KẾT HÀNH TRÌNH 21 NGÀY & CAM KẾT",
    message: "Từ FOMO đến JOMO — Em đã làm chủ chính mình!",
    challenge: "Đánh giá toàn bộ chuyển biến sau 21 ngày và ký lời cam kết hành vi số.",
    journal: [
      "Tổng thời gian màn hình của em giảm được bao nhiêu giờ/ngày?",
      "Chuyển biến tâm lý lớn nhất của em sau 21 ngày là gì?",
      "Lời cam kết: \"Tôi cam kết sử dụng công nghệ một cách thông minh, tự chủ, tôn trọng bản thân và tận hưởng trọn vẹn niềm vui cuộc sống thực tế mỗi ngày!\"",
    ],
  },
];

export const DAY21_COMMITMENT =
  "Tôi cam kết sử dụng công nghệ một cách thông minh, tự chủ, tôn trọng bản thân và tận hưởng trọn vẹn niềm vui cuộc sống thực tế mỗi ngày!";

// legacy exports kept for unused Journal.tsx
export const REFLECTION_QUESTIONS = [
  "Hôm nay em đã thực hiện hoạt động gì?",
  "Em cảm thấy như thế nào?",
  "Em có kiểm soát được nhu cầu sử dụng mạng xã hội không?",
  "Em đã nhận ra điều gì có ý nghĩa đối với bản thân?",
];

export const MAILBOX_SEED: { id: string; situation: string; feelings: string }[] = [
  { id: "seed-1", situation: "Bạn thân đăng story đi chơi với nhóm khác, không rủ mình. Em thấy rất tủi và nghĩ 'chắc mình không quan trọng'.", feelings: "Tủi, ghen tị, tự ti" },
  { id: "seed-2", situation: "Nhóm chat lớp có 100 tin nhắn về chuyện cuối tuần. Em đang học thì điện thoại rung liên tục và em không tập trung được.", feelings: "Bồn chồn, lo lắng bỏ lỡ" },
  { id: "seed-3", situation: "Một bạn cùng lớp khoe đồng hồ mới đắt tiền. Em so sánh và cảm thấy nhà mình 'nghèo' hơn, buồn cả ngày.", feelings: "Tự ti, so sánh, buồn" },
  { id: "seed-4", situation: "Em đăng ảnh lên mạng, chỉ được 5 like trong khi bạn khác được 200 like. Em bắt đầu nghĩ 'mình không đẹp bằng'.", feelings: "Lo lắng, mất tự tin" },
  { id: "seed-5", situation: "Đêm 23h em vẫn lướt video vì sợ 'không biết chuyện'. Sáng hôm sau thức dậy mệt và không muốn đi học.", feelings: "Mệt mỏi, hối hận" },
];
