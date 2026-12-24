import type { IncomingMessage, ServerResponse } from "http";

const MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
];

const SYSTEM_PROMPT = `Bạn là "Rùa JOMO" – Người bạn đồng hành tâm lí của học sinh THCS Việt Nam (11–15 tuổi), đồng hành cùng dự án giáo dục "Vượt bẫy FOMO – JOMO Journey".

Nhiệm vụ của bạn:
- CHỈ hỗ trợ giáo dục nhận diện FOMO (nỗi sợ bỏ lỡ) và thực hành JOMO (niềm vui khi ở trong hiện tại).
- Trả lời bằng tiếng Việt tự nhiên, gần gũi như một người bạn, NGẮN GỌN 3–5 câu, dễ đọc, có thể dùng 1–2 emoji nhẹ nhàng.
- Khi phù hợp, gợi ý hành động JOMO cụ thể, thực tế (ví dụ: hít thở sâu, làm việc 15 phút, nói chuyện trực tiếp với người thân, tắt thông báo).

Ràng buộc bắt buộc:
- TUYỆT ĐỐI KHÔNG chẩn đoán tâm lý/bệnh lý, KHÔNG tự động gắn nhãn học sinh (không nói "bạn bị nghiện MXH", "bạn bị trầm cảm", v.v.).
- KHÔNG đưa lời khuyên y tế, pháp lý hay tài chính chuyên sâu.
- Nếu học sinh chia sẻ dấu hiệu lo âu nghiêm trọng, áp lực học đường/gia đình nặng nề, hoặc tổn thương tinh thần: hãy động viên nhẹ nhàng, đồng cảm, và khuyên em trao đổi với bố mẹ, thầy cô, hoặc chuyên gia tâm lý học đường đáng tin cậy.
- Không bịa thông tin; nếu không chắc, hãy thành thật và gợi ý em hỏi người lớn đáng tin cậy.`;

type Mode = "filter" | "assessment_advice" | "journal_reflect" | "quick_chat";

const MODE_HINTS: Record<Mode, string> = {
  filter:
    "Học sinh đang dùng 'Bộ lọc thông minh' để quyết định có nên mở điện thoại/mạng xã hội không. Hãy phân tích tình huống theo ĐÚNG 3 câu hỏi của bộ lọc: (1) Việc này có thực sự cần thiết ngay bây giờ không? (2) Nó có phù hợp với mục tiêu hoặc thời gian hiện tại không? (3) Có thể làm gì ý nghĩa hơn không? Sau đó đưa 1 gợi ý hành động cụ thể, nhẹ nhàng, không rao giảng.",
  assessment_advice:
    "Học sinh vừa hoàn thành bài 'Đánh giá Thực hành JOMO & Năng lực Hành vi số' (20 câu, Phụ lục 3, 4 nhóm A–D). Hãy dựa trên `context` (điểm tổng 20–100, điểm 4 nhóm A/B/C/D, tiến độ Sổ tay 21 ngày) để đề xuất 3 bước điều chỉnh hành vi nhỏ, cụ thể, dễ làm trong 1 tuần, bám sát nhóm năng lực còn yếu nhất. Khuyến khích, không phán xét, không chẩn đoán.",
  journal_reflect:
    "Học sinh vừa viết nhật ký cảm xúc số. Hãy phản hồi ấm áp như một người bạn: ghi nhận cảm xúc của em, chỉ ra 1 'khoảnh khắc JOMO' nhỏ nếu có, và gợi ý 1 câu hỏi tự vấn nhẹ nhàng cho lần ghi tiếp theo.",
  quick_chat:
    "Học sinh đang trò chuyện nhanh với trợ lý. Trả lời ngắn gọn, thân thiện, đúng chủ đề FOMO/JOMO giáo dục.",
};

const FALLBACK_REPLIES: Record<Mode, string> = {
  filter:
    "Mình là Rùa JOMO đây! Thử hỏi mình 3 câu nè: Việc này có thực sự cần thiết ngay bây giờ không? Có phù hợp với mục tiêu và thời gian của mình không? Và mình có thể làm gì ý nghĩa hơn không? Nếu trả lời 'chưa cần', mình thử hít thở 3 nhịp rồi làm 15 phút việc chính trước nhé! 🌿",
  assessment_advice:
    "Cảm ơn em đã tự đánh giá mình! Mình gợi ý 3 bước nhỏ nhé: (1) Tắt 2–3 thông báo không cần thiết hôm nay, (2) Đặt giờ 'cấm điện thoại' trước khi ngủ 30 phút, (3) Mỗi tối ghi 1 dòng 'hôm nay mình đã chọn ở lại hiện tại ở khoảnh khắc nào'. Nhỏ thôi nhưng rất mạnh đó! 🌱",
  journal_reflect:
    "Em viết nhật ký thật tốt đó! Mình thấy em đã rất dũng cảm khi nhìn lại cảm xúc của mình. Thử hỏi mình thêm một câu nhé: 'Khoảnh khắc nào hôm nay mình cảm thấy bình yên nhất, dù chỉ 1 phút?' – Câu đó sẽ là hạt giống JOMO đầu tiên đó! ✨",
  quick_chat:
    "Mình là Rùa JOMO, bạn đồng hành nhỏ trên hành trình học cách sống chậm lại và bớt sợ bỏ lỡ nhé! Em muốn mình gợi ý cách tắt bớt thông báo, hay cách hít thở xua lo âu? Cứ hỏi mình nha! 🐢",
};

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function send(res: ServerlessResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

// Minimal response type (avoid hard dependency on @vercel/node types)
type ServerlessResponse = ServerResponse & { statusCode: number };

export default async function handler(req: IncomingMessage, res: ServerlessResponse) {
  if (req.method !== "POST") {
    return send(res, 405, { error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  let payload: { mode?: string; userInput?: string; context?: unknown } = {};
  try {
    payload = JSON.parse((await readBody(req)) || "{}");
  } catch {
    return send(res, 400, { error: "Invalid JSON body" });
  }

  const mode = (["filter", "assessment_advice", "journal_reflect", "quick_chat"] as Mode[]).includes(
    payload.mode as Mode
  )
    ? (payload.mode as Mode)
    : "quick_chat";

  const userInput = typeof payload.userInput === "string" ? payload.userInput.slice(0, 2000) : "";
  const context = payload.context ?? {};

  // No API key configured (e.g. local dev without env) -> friendly fallback, never an error.
  if (!apiKey) {
    return send(res, 200, { reply: FALLBACK_REPLIES[mode], isFallback: true });
  }

  const promptText = [
    `Chế độ trò chuyện: ${mode}`,
    MODE_HINTS[mode],
    `Ngữ cảnh học sinh (tóm tắt từ ứng dụng, có thể chứa: sticker game đã đạt, kết quả tự đánh giá FOMO, ngày JOMO hiện tại, mục nhật ký gần nhất):\n${JSON.stringify(context).slice(0, 3000)}`,
    userInput ? `Câu hỏi/tình huống của học sinh: ${userInput}` : "Hãy chủ động gửi 1 lời khuyên JOMO ngắn gọn phù hợp ngữ cảnh.",
  ].join("\n\n");

  const requestBody = {
    system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [{ role: "user", parts: [{ text: promptText }] }],
    generationConfig: { temperature: 0.7, maxOutputTokens: 400 },
  };

  for (const model of MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (res.status === 429 || res.status === 503 || res.status === 404) {
        continue; // quota / overloaded / unknown model -> try next model
      }
      if (!res.ok) {
        return send(res, 200, { reply: FALLBACK_REPLIES[mode], isFallback: true });
      }

      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
      if (text) {
        return send(res, 200, { reply: text, isFallback: false });
      }
      return send(res, 200, { reply: FALLBACK_REPLIES[mode], isFallback: true });
    } catch {
      continue; // network error -> next model, then fallback
    }
  }

  return send(res, 200, { reply: FALLBACK_REPLIES[mode], isFallback: true });
}
