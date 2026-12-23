import type { Scenario } from "../types";

export const SCENARIOS: Scenario[] = [
  {
    id: 1,
    title: "Nhóm chat lớp đang nổ tung",
    icon: "MessageCircle",
    notification: "Lớp 7A • 52 tin nhắn mới",
    description:
      "Em đang làm bài tập Toán thì điện thoại rung liên tục. Nhóm chat lớp vừa có 52 tin nhắn trong 10 phút — có người đăng ảnh bài kiểm tra, có người bàn chuyện cuối tuần.",
    choices: [
      {
        text: "Mở điện thoại xem ngay, sợ bỏ lỡ thông tin quan trọng",
        style: "fomo",
        feedback: {
          emotion: "Bồn chồn, khó tập trung",
          mechanism:
            "Vòng lặp thông báo khiến não em liên tục chờ đợi tin mới — giống như 'không được phép' bỏ lỡ bất kỳ tin nhắn nào.",
          takeaway:
            "Thử đặt điện thoại úp màn hình xuống, hẹn 'giờ xem nhóm chat' sau khi làm xong bài. Tin nhắn quan trọng sẽ vẫn ở đó chờ em.",
        },
      },
      {
        text: "Liếc qua một chút rồi cố gắng làm tiếp bài tập",
        style: "hesitant",
        feedback: {
          emotion: "Vừa muốn xem vừa muốn tập trung",
          mechanism:
            "Em nhận ra có 'căng thẳng nhỏ' nhưng chưa quyết định — đó là lúc dễ bị kéo vào vòng lặp cuộn tin nhắn.",
          takeaway:
            "Một cách đơn giản: tắt thông báo nhóm chat trong giờ học. Bài tập xong, mở lên xem một lượt — vừa đủ, không bị ngập.",
        },
      },
      {
        text: "Để yên làm bài, hẹn 15 phút nữa sẽ xem lại nhóm chat",
        style: "jomo",
        feedback: {
          emotion: "Tập trung, chủ động",
          mechanism:
            "Em tự chọn thời điểm phù hợp thay vì để điện thoại quyết định — đây chính là 'làm chủ thế giới số'.",
          takeaway:
            "Tuyệt vời! Sau 15 phút, em có thể vừa xem đủ tin quan trọng, vừa giữ được sự tập trung cho bài học. Nhớ cảm giác này nhé!",
        },
      },
    ],
  },
  {
    id: 2,
    title: "Story trà sữa của bạn thân",
    icon: "Coffee",
    notification: "Lan Anh vừa đăng story mới",
    description:
      "Bạn thân đăng story đi trà sữa cùng một nhóm bạn khác. Không ai rủ em. Em nhìn thấy mình cũng thích quán đó và bắt đầu thấy hơi 'tủi'.",
    choices: [
      {
        text: "Nhắn tin hỏi thăm: 'Sao nhóm mình không đi vậy?'",
        style: "fomo",
        feedback: {
          emotion: "Hơi tủi, muốn được rủ",
          mechanism:
            "Cảm giác bị bỏ lại phía sau là một dạng của FOMO — nỗi sợ bị loại khỏi nhóm và sợ 'trượt mất' khoảnh khắc vui.",
          takeaway:
            "Thay vì hỏi ngay, hãy đợi xem bạn thân có muốn kể không. Cũng có thể em tự rủ một bạn khác đi quán đó — chủ động tạo khoảnh khắc riêng!",
        },
      },
      {
        text: "Thả tim cho story rồi tiếp tục làm việc khác",
        style: "hesitant",
        feedback: {
          emotion: "Nhẹ nhõm nhưng còn vương chút tiếc",
          mechanism:
            "Em đã kiểm soát được hành vi nhưng cảm xúc vẫn lơ lửng — cảm giác này rất bình thường.",
          takeaway:
            "Thả tim là cách duy trì kết nối nhẹ nhàng. Nếu muốn, em có thể nhắn 'Trà sữa ngon quá, lần sau rủ mình nha' — vừa ấm áp vừa không bị động.",
        },
      },
      {
        text: "Thả tim, nhắn lời chúc vui vẻ và quay lại việc đang làm",
        style: "jomo",
        feedback: {
          emotion: "Vui cho bạn, bình yên với bản thân",
          mechanism:
            "Em chọn cách kết nối có chủ đích thay vì ghen tị hay bám theo — đây là JOMO: niềm vui khi được ở trọn vẹn với chính mình.",
          takeaway:
            "Rất hay! Bạn bè có cuộc vui của họ, em cũng có việc của em. Tình bạn bền vững là khi ai cũng có không gian riêng.",
        },
      },
    ],
  },
  {
    id: 3,
    title: "Bạn cùng lớp khoe điểm và đồ hiệu",
    icon: "Trophy",
    notification: "Minh đăng: 'Thi được 9.5! Còn gì bằng?'",
    description:
      "Một bạn cùng lớp đăng khoe điểm 9.5 môn Toán và chiếc đồng hồ mới. Em bắt đầu so sánh: sao mình học chăm vậy mà điểm không bằng?",
    choices: [
      {
        text: "Cảm thấy tự ti, nghĩ mình kém hơn hẳn",
        style: "fomo",
        feedback: {
          emotion: "Tự ti, chán nản",
          mechanism:
            "Đây là so sánh xã hội — một cơ chế tự nhiên nhưng dễ biến thành vòng xoắn tiêu cực khi em chỉ nhìn một 'mặt' của người khác.",
          takeaway:
            "Mỗi người có một hành trình riêng. Thay vì hỏi 'sao mình kém?', hãy hỏi 'mình có thể cải thiện điều gì?' — ví dụ: ôn lại chương em yếu nhất.",
        },
      },
      {
        text: "Thả tim khen bạn, rồi mới quay lại xem bài tập",
        style: "hesitant",
        feedback: {
          emotion: "Tự trọng tốt hơn nhưng vẫn hơi băn khoăn",
          mechanism:
            "Em đã có phản ứng tích cực (khen bạn) nhưng chưa thoát khỏi thói quen so sánh ngầm trong đầu.",
          takeaway:
            "Khen bạn là tuyệt! Thêm một bước nhỏ: ghi lại 1 việc em đã làm tốt tuần này — ví dụ 'em giúp bạn hiểu bài Toán'. Tự trọng sẽ lớn dần.",
        },
      },
      {
        text: "Khen bạn chân thành và nhớ lại những điều em tự hào về mình",
        style: "jomo",
        feedback: {
          emotion: "Tự tin, biết ơn",
          mechanism:
            "Em nhận ra thành công của bạn là tin vui của bạn, không phải thước đo giá trị của mình — đây là tư duy lành mạnh.",
          takeaway:
            "Giỏi lắm! So sánh lành mạnh là nhìn người khác để học hỏi, không phải để hạ thấp mình. Mỗi người đều có 'điểm sáng' riêng.",
        },
      },
    ],
  },
  {
    id: 4,
    title: "Trend mới nổi nhưng hơi 'lạ'",
    icon: "Flame",
    notification: "12 bạn đang tham gia trend #NhảyCùngNhau",
    description:
      "Một trend mới đang hot trên mạng. Bạn bè rủ em quay video tham gia. Nhưng em thấy nội dung này hơi thiếu phù hợp — cởi áo khoe body, nhảy theo nhạc mạnh.",
    choices: [
      {
        text: "Quay theo cho vui và khỏi bị 'tụt hậu'",
        style: "fomo",
        feedback: {
          emotion: "Áp lực, lo sợ bị loại khỏi nhóm",
          mechanism:
            "Áp lực bạn bè kết hợp với FOMO khiến em quên kiểm tra: 'Nội dung này có phù hợp với em không?' — đôi khi 'được tham gia' không phải lúc nào cũng là 'nên tham gia'.",
          takeaway:
            "Từ chối khéo là một kỹ năng số rất quan trọng. Thử nói: 'Trend này em thấy chưa phù hợp lắm, mình chơi trò khác nha?' — bạn bè tử tế sẽ hiểu.",
        },
      },
      {
        text: "Nói 'để em xem đã' rồi lảng đi, không tham gia",
        style: "hesitant",
        feedback: {
          emotion: "Lưỡng lự, hơi áy náy",
          mechanism:
            "Em đã chọn đúng hành vi nhưng chưa rõ lý do — điều này khiến cảm giác tội lỗi kéo dài.",
          takeaway:
            "Đó là lựa chọn khôn ngoan! Để lần sau nhẹ nhàng hơn, hãy nói thẳng lý do ngắn gọn. Từ chối rõ ràng còn tôn trọng bản thân hơn là né tránh mơ hồ.",
        },
      },
      {
        text: "Từ chối lịch sự và đề xuất một hoạt động phù hợp hơn với nhóm",
        style: "jomo",
        feedback: {
          emotion: "Tự tin, chủ động",
          mechanism:
            "Em vừa giữ ranh giới cá nhân, vừa tìm giải pháp thay thế — đây là 'chủ động' thay vì 'bị động từ chối'.",
          takeaway:
            "Xuất sắc! Ví dụ: 'Mình đề xuất chơi trò đuổi bắt ngoài sân hoặc làm video sinh nhật lớp đi!' — vừa giữ được kết nối nhóm, vừa bảo vệ giá trị bản thân.",
        },
      },
    ],
  },
  {
    id: 5,
    title: "11 giờ đêm vẫn lướt video",
    icon: "Moon",
    notification: "Chưa ngủ • Đã lướt 47 video",
    description:
      "Đã 23h nhưng em vẫn lướt video ngắn. Lý do ngầm trong đầu: 'Mai lỡ lên lớp không biết chuyện thì sao?' — thực ra em biết chẳng ai 'bỏ rơi' em cả.",
    choices: [
      {
        text: "Tiếp tục lướt đến khi buồn ngủ hẳn",
        style: "fomo",
        feedback: {
          emotion: "Mệt mỏi nhưng sợ bỏ lỡ",
          mechanism:
            "Cảm giác 'không được phép ngủ sớm' là một ảo giác FOMO kinh điển — video ngắn được thiết kế để 'kéo' người xem không rời máy.",
          takeaway:
            "Thử đặt báo thức 'giờ tắt máy' sớm hơn 30 phút. Khi chuông reo, tắt điện thoại luôn — ban đầu khó, nhưng sau vài ngày em sẽ ngủ ngon hơn hẳn.",
        },
      },
      {
        text: "Cố gắng tắt máy sau 15 phút nữa",
        style: "hesitant",
        feedback: {
          emotion: "Muốn nghỉ nhưng chưa cưỡng lại được",
          mechanism:
            "Em biết cần nghỉ nhưng 'kéo dài thêm 15 phút' là bẫy phổ biến — vòng lặp không bao giờ kết thúc.",
          takeaway:
            "Tốt hơn: đặt điện thoại ra xa giường (bàn học, phòng khách) trước khi lên giường. Vật lý 'cách xa' giúp não dễ tắt hơn là dựa vào ý chí.",
        },
      },
      {
        text: "Tắt máy ngay, đọc sách hoặc nghe nhạc thư giãn trước khi ngủ",
        style: "jomo",
        feedback: {
          emotion: "Thư thái, làm chủ thời gian",
          mechanism:
            "Em chọn hoạt động 'không-cuộn' — điều này giúp não 'tắt màn hình' và nghỉ ngơi thật sự, một kỹ năng JOMO quan trọng.",
          takeaway:
            "Giỏi! Thay vì 'không làm gì', hãy 'làm một việc nhẹ nhàng' — đọc truyện, vẽ, nghe nhạc. Ngủ ngon là cách tốt nhất để sẵn sàng cho ngày mai.",
        },
      },
    ],
  },
  {
    id: 6,
    title: "Đăng ảnh xong cứ mở máy xem like",
    icon: "Heart",
    notification: "Bạn vừa đăng ảnh mới",
    description:
      "Em đăng một bức ảnh lên mạng xã hội. Mỗi 5 phút lại mở điện thoại xem có ai like/comment không. Nếu like ít hơn kỳ vọng, em bắt đầu tự hỏi: 'Có phải mình không đẹp?'",
    choices: [
      {
        text: "Mở máy liên tục, chờ đợi và lo lắng về số like",
        style: "fomo",
        feedback: {
          emotion: "Lo lắng, phụ thuộc vào đánh giá người khác",
          mechanism:
            "Đây là 'áp lực phản hồi' — cảm giác tự giá trị gắn với lượt thích, một bẫy tâm lý rất phổ biến trên MXH.",
          takeaway:
            "Số like KHÔNG đo giá trị của em. Hãy thử 'quy tắc 1 giờ': đăng xong để máy sang một bên, quay lại sau 1 giờ — em sẽ thấy bình tĩnh hơn nhiều.",
        },
      },
      {
        text: "Mở xem một lần rồi cố gắng làm việc khác",
        style: "hesitant",
        feedback: {
          emotion: "Bình tĩnh hơn nhưng vẫn tò mò",
          mechanism:
            "Em đã giảm tần suất kiểm tra — tiến bộ nhỏ nhưng có ý nghĩa.",
          takeaway:
            "Thêm một bước: đặt điện thoại úp xuống và nghĩ 'mình đã gửi nó đi rồi, giờ nó tự sống' — hình dung nội dung như một lá thư đã gửi, không cần canh chừng.",
        },
      },
      {
        text: "Tắt thông báo, đi làm việc khác và quay lại sau vài tiếng",
        style: "jomo",
        feedback: {
          emotion: "Tự do, không bị trói buộc",
          mechanism:
            "Em tách 'giá trị bản thân' khỏi 'phản hồi trên mạng' — đây là cách xây dựng sự tự tin bền vững.",
          takeaway:
            "Tuyệt vời! Thông báo chỉ là thông tin, không phải mệnh lệnh. Khi em ngừng 'chờ like', em sẽ thấy thời gian của mình thuộc về mình nhiều hơn.",
        },
      },
    ],
  },
];
