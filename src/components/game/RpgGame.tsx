import { useEffect, useRef, useState, useCallback } from "react";
import { Volume2, VolumeX, RotateCcw, BookOpen, ClipboardCheck, CalendarDays, X } from "lucide-react";
import { sfx, setMuted, isMuted } from "../../utils/soundEffects";
import type { TabId } from "../../types";

/* ================= PIXEL CHIBI SPRITES ================= */
// Each sprite: 20x26 px grid, drawn once to offscreen canvas, rendered with smoothing off.
type Dir = "down" | "up" | "left" | "right";
const DIRS: Dir[] = ["down", "up", "left", "right"];

const SKIN = "#FFD9B3", HAIR_G = "#6B4226", HAIR_B = "#2B2B33", RED = "#E23B3B",
  NAVY = "#274060", WHITE = "#FFFFFF", NAVY_D = "#1E2F4A", SKIRT = "#2C4A8A",
  SHOE = "#4A3728", PANTS = "#3A3F4A";

function px(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) {
  g.fillStyle = c; g.fillRect(x, y, w, h);
}

function drawChibi(g: CanvasRenderingContext2D, dir: Dir, frame: number, girl: boolean, t: number) {
  const W = 20, H = 26;
  g.clearRect(0, 0, W, H);
  const bob = frame % 2 === 1 ? -1 : 0;
  const legA = frame === 1 ? 1 : frame === 3 ? -1 : 0;
  const armA = -legA;
  const blink = Math.floor(t / 1400) % 4 === 3;
  const hair = girl ? HAIR_G : HAIR_B;
  const side = dir === "left" || dir === "right";
  const flip = dir === "left";

  g.save();
  if (flip) { g.translate(W, 0); g.scale(-1, 1); }

  // legs (walk cycle)
  px(g, 7 + legA, 20 + bob, 2, 5 - Math.abs(legA), girl ? SKIRT : PANTS);
  px(g, 11 - legA, 20 + bob, 2, 5 - Math.abs(legA), girl ? SKIRT : PANTS);
  px(g, 7 + legA, 24 + bob, 2, 1, SHOE);
  px(g, 11 - legA, 24 + bob, 2, 1, SHOE);

  // torso
  px(g, 5, 12 + bob, 10, 8, WHITE);
  px(g, 5, 12 + bob, 10, 2, girl ? NAVY : NAVY_D); // collar
  if (girl) {
    px(g, 8, 13 + bob, 1, 3, RED); px(g, 10, 13 + bob, 1, 3, RED); // front bow
    px(g, 6, 19 + bob, 8, 1, SKIRT); // skirt hem
  } else {
    px(g, 9, 14 + bob, 2, 5, NAVY); // tie
    px(g, 9, 14 + bob, 2, 1, RED);
  }
  // arms swing
  px(g, 4 + (side ? 0 : armA), 13 + bob, 1, 5, WHITE);
  px(g, 15 - (side ? 0 : armA), 13 + bob, 1, 5, WHITE);
  px(g, 4 + (side ? 0 : armA), 18 + bob, 1, 1, SKIN);
  px(g, 15 - (side ? 0 : armA), 18 + bob, 1, 1, SKIN);

  // head
  px(g, 6, 4 + bob, 8, 8, SKIN);
  if (dir === "up") {
    px(g, 5, 3 + bob, 10, 9, hair); // back of head
    if (girl) { px(g, 5, 11 + bob, 10, 1, hair); px(g, 4, 10 + bob, 2, 3, hair); px(g, 14, 10 + bob, 2, 3, hair); }
  } else {
    // hair top + sides
    px(g, 5, 3 + bob, 10, 4, hair);
    if (dir === "down") {
      px(g, 5, 6 + bob, 1, 3, hair); px(g, 14, 6 + bob, 1, 3, hair);
      // eyes
      if (blink) { px(g, 7, 8 + bob, 2, 1, "#333"); px(g, 11, 8 + bob, 2, 1, "#333"); }
      else { px(g, 7, 8 + bob, 1, 2, "#333"); px(g, 11, 8 + bob, 1, 2, "#333"); px(g, 8, 8 + bob, 1, 1, "#fff"); px(g, 12, 8 + bob, 1, 1, "#fff"); }
      px(g, 9, 10 + bob, 2, 1, "#D98C7A"); // mouth
    } else {
      // side profile: one eye, hair covers back
      px(g, dir === "right" ? 12 : 7, 8 + bob, 1, 2, "#333");
      px(g, 5, 6 + bob, 2, 3, hair);
      px(g, dir === "right" ? 14 : 6, 10 + bob, 1, 1, "#D98C7A");
    }
    if (girl) px(g, 8, 2 + bob, 4, 1, RED), px(g, 9, 1 + Math.sin(t / 300) * 0.6 + bob, 2, 1, RED); // bow
    else px(g, 9, 2 + bob, 2, 1, HAIR_B); // cowlick
  }
  g.restore();
}

function makeSheet(girl: boolean): HTMLCanvasElement[] {
  const sheets: HTMLCanvasElement[] = [];
  for (const d of DIRS) {
    for (let f = 0; f < 4; f++) {
      const c = document.createElement("canvas");
      c.width = 20; c.height = 26;
      const g = c.getContext("2d")!;
      drawChibi(g, d, f, girl, f * 300);
      sheets.push(c);
    }
  }
  return sheets;
}

/* ================= WORLD DATA ================= */
const WORLD_W = 960, WORLD_H = 540;
const CHAR_W = 26, CHAR_H = 40;

type ObjId = "desk" | "phone" | "shelf" | "wardrobe" | "guitar" | "door" | "bed" | "lamp" | "plant" | "fan";

interface Obj {
  id: ObjId; x: number; y: number; w: number; h: number; // interact point + label anchor
  cx: number; cy: number; // stand position (where player walks to)
  label: string; icon: string;
}

const OBJECTS: Obj[] = [
  { id: "desk", x: 360, y: 96, w: 240, h: 60, cx: 480, cy: 185, label: "Bàn học", icon: "📚" },
  { id: "phone", x: 430, y: 118, w: 46, h: 26, cx: 480, cy: 185, label: "Điện thoại", icon: "📱" },
  { id: "shelf", x: 30, y: 60, w: 130, h: 110, cx: 160, cy: 195, label: "Kệ sách", icon: "📖" },
  { id: "wardrobe", x: 30, y: 330, w: 110, h: 160, cx: 140, cy: 430, label: "Tủ quần áo", icon: "🚪" },
  { id: "guitar", x: 640, y: 120, w: 80, h: 70, cx: 660, cy: 215, label: "Đàn Guitar", icon: "🎸" },
  { id: "door", x: 60, y: 400, w: 80, h: 130, cx: 160, cy: 470, label: "Cửa phòng", icon: "🚪" },
  { id: "bed", x: 700, y: 300, w: 230, h: 190, cx: 700, cy: 430, label: "Giường ngủ", icon: "🛏️" },
  { id: "lamp", x: 560, y: 130, w: 34, h: 60, cx: 540, cy: 200, label: "Đèn bàn", icon: "💡" },
  { id: "plant", x: 830, y: 80, w: 60, h: 80, cx: 800, cy: 180, label: "Chậu cây", icon: "🌿" },
  { id: "fan", x: 330, y: 250, w: 60, h: 110, cx: 340, cy: 330, label: "Quạt cây", icon: "🌀" },
];

// collision rects (slightly inset from visuals)
const COLLIDERS = [
  { x: 30, y: 60, w: 130, h: 110 },   // shelf
  { x: 360, y: 96, w: 240, h: 60 },   // desk
  { x: 640, y: 120, w: 80, h: 70 },   // guitar
  { x: 700, y: 300, w: 230, h: 190 }, // bed
  { x: 30, y: 330, w: 110, h: 160 },  // wardrobe
  { x: 330, y: 250, w: 60, h: 110 },  // fan
  { x: 830, y: 80, w: 60, h: 80 },    // plant
];

const PHASES = [
  { t: "19:30", label: "Buổi tối", tint: "rgba(255,170,80,0.10)" },
  { t: "21:00", label: "Đêm", tint: "rgba(60,50,140,0.18)" },
  { t: "23:15", label: "Đêm khuya", tint: "rgba(10,15,60,0.35)" },
  { t: "06:30", label: "Sáng sớm", tint: "rgba(255,240,200,0.12)" },
];

interface GState {
  x: number; y: number; dir: Dir; moving: boolean; frame: number; walkT: number;
  target: { x: number; y: number; obj?: ObjId } | null;
  arriveObj: ObjId | "";
  near: Obj | null;
  phase: number;
  focus: number; mood: number; energy: number;
  stickers: string[];
  flags: Record<string, boolean>;
  studying: boolean;
  phoneMode: "none" | "chat" | "feed" | "video";
  phoneCarried: boolean;
  dnd: boolean;
  chatIdx: number;
  feedIdx: number;
  videoCount: number;
  lampOn: boolean;
  sleepT: number; // >0 => fading to sleep
  done: boolean;
}

interface Dlg { name: string; text: string; choices?: { label: string; act: string }[]; once?: string }

const CHAT_MSGS = [
  { from: "Lớp 8A3", text: "Ê vô làm ván game thiếu 1 slot nhanh!" },
  { from: "Minh", text: "Lớp A đang đi trà sữa kìa, qua không? 🧋" },
  { from: "Hà", text: "Mai có kiểm tra thật ko tụi bây? 😱" },
  { from: "Tuấn", text: "Cả nhóm đang onl, thiếu mỗi cậu đấy!" },
  { from: "Lớp 8A3", text: "Drama lớp bên hot lắm, vô xem đi!" },
];

const FEED_POSTS = [
  { from: "Nhóm bạn thân", text: "Đi chơi cuối tuần không có mình 😭", img: "🎉" },
  { from: "Bạn cùng lớp", text: "Bảng điểm của mình nè: 9.5 📚✨", img: "🏆" },
];

export default function RpgGame({ onNavigate, onGoJomoDay }: { onNavigate: (t: TabId) => void; onGoJomoDay?: (d: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [gender, setGender] = useState<"girl" | "boy" | null>(null);
  const [pname, setPname] = useState("");
  const [started, setStarted] = useState(false);
  const [muted, setMutedState] = useState(isMuted());
  const [dlg, setDlg] = useState<Dlg | null>(null);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [hud, setHud] = useState({ t: "19:30", focus: 0, mood: 70, energy: 90, stickers: 0, phase: 0 });
  const [showSummary, setShowSummary] = useState(false);
  const [tip, setTip] = useState("");
  const [dndUI, setDndUI] = useState(false);

  const G = useRef<GState>({
    x: 480, y: 300, dir: "down", moving: false, frame: 0, walkT: 0,
    target: null, arriveObj: "", near: null, phase: 0,
    focus: 0, mood: 70, energy: 90, stickers: [],
    flags: {}, studying: false, phoneMode: "none", phoneCarried: true,
    dnd: false, chatIdx: 0, feedIdx: 0, videoCount: 0,
    lampOn: true, sleepT: 0, done: false,
  });
  const keys = useRef<Record<string, boolean>>({});
  const sheets = useRef<{ girl: HTMLCanvasElement[]; boy: HTMLCanvasElement[] } | null>(null);
  const bg = useRef<HTMLImageElement | null>(null);
  const portraits = useRef<{ girl: HTMLImageElement; boy: HTMLImageElement } | null>(null);
  const raf = useRef(0);
  const last = useRef(0);
  const hudT = useRef(0);
  const dlgRef = useRef<Dlg | null>(null);
  dlgRef.current = dlg;

  /* ---------- asset loading ---------- */
  useEffect(() => {
    const b = new Image(); b.src = "/assets/game/room-bg.png"; bg.current = b;
    const pg = new Image(); pg.src = "/assets/game/char-girl.png";
    const pb = new Image(); pb.src = "/assets/game/char-boy.png";
    portraits.current = { girl: pg, boy: pb };
    sheets.current = { girl: makeSheet(true), boy: makeSheet(false) };
  }, []);

  const reset = useCallback(() => {
    G.current = {
      x: 480, y: 300, dir: "down", moving: false, frame: 0, walkT: 0,
      target: null, arriveObj: "", near: null, phase: 0,
      focus: 0, mood: 70, energy: 90, stickers: [],
      flags: {}, studying: false, phoneMode: "none", phoneCarried: true,
      dnd: false, chatIdx: 0, feedIdx: 0, videoCount: 0,
      lampOn: true, sleepT: 0, done: false,
    };
    setDlg(null); setPhoneOpen(false); setShowSummary(false); setTip(""); setStarted(false); setGender(null);
  }, []);

  /* ---------- helpers ---------- */
  const addSticker = (s: string) => {
    const g = G.current;
    if (!g.stickers.includes(s)) { g.stickers.push(s); sfx.levelUp(); }
  };
  const say = (d: Dlg) => setDlg(d);
  const closeDlg = () => setDlg(null);

  const setPhase = (p: number) => {
    const g = G.current;
    if (g.phase !== p) { g.phase = p; sfx.switchOn(); }
  };

  /* ---------- interactions ---------- */
  const doInteract = useCallback((id: ObjId) => {
    const g = G.current;
    const name = pname || "Mình";
    switch (id) {
      case "desk": {
        if (g.phase === 0) {
          if (!g.flags.intro) {
            g.flags.intro = true;
            say({ name, text: "19:30 rồi, mai kiểm tra Toán! Mình phải ôn xong 15 phút nữa. Mà điện thoại cứ rung hoài...", choices: [
              { label: "📖 Mở vở ôn bài ngay", act: "study1" },
              { label: "📱 Xem điện thoại cái đã", act: "peek1" },
            ]});
          } else if (g.focus >= 100) {
            say({ name, text: "Ôn xong bài rồi! Tối nay mình làm chủ được bản thân rồi đó 🌟", choices: [{ label: "Tuyệt!", act: "sticker1" }] });
          } else {
            say({ name, text: "Bài tập còn đây, cố lên nào! Học khi đứng gần bàn sẽ đầy nhanh hơn đó." });
          }
        } else if (g.phase === 1 && !g.flags.ch2intro) {
          g.flags.ch2intro = true; setPhase(1);
          say({ name, text: "21:00, học xong rồi! Giải lao xem story mọi người đi chơi nào~", choices: [
            { label: "📱 Lướt story giải lao", act: "feed" },
            { label: "📖 Ôn thêm chút nữa", act: "studyMore" },
          ]});
        } else if (g.phase === 2 && !g.flags.ch3intro) {
          g.flags.ch3intro = true; setPhase(2);
          say({ name, text: "23:15 rồi... mình lên giường nhưng vẫn cầm điện thoại lướt video. 'Xem nốt 1 clip rồi ngủ' – nghe quen không?", choices: [
            { label: "🛏️ Lên giường thôi", act: "toBed" },
            { label: "📱 Lướt thêm 1 clip", act: "video1" },
          ]});
        } else {
          say({ name, text: g.phase === 0 ? "Bài tập còn đây, cố lên nào!" : "Tối nay mình đã cố gắng rất nhiều rồi!" });
        }
        break;
      }
      case "phone": {
        if (g.phase === 0) {
          g.flags.peeked1 = true; g.energy = Math.max(10, g.energy - 8); g.mood = Math.max(10, g.mood - 4);
          openPhone("chat");
        } else if (g.phase === 1) {
          g.flags.feedSeen = true; g.mood = Math.max(10, g.mood - 12);
          say({ name, text: "Trời... sao không rủ mình? Mà bảng điểm 9.5 kia... mình kém quá 😔", choices: [
            { label: "📱 Xem thêm story nữa", act: "feedMore" },
            { label: "🚶 Đứng dậy khỏi bàn", act: "standUp" },
          ]});
          openPhone("feed");
        } else if (g.phase === 2) {
          g.flags.videoPeek = true;
          openPhone("video");
        } else {
          say({ name, text: "Sáng sớm rồi, điện thoại để yên cho mắt nghỉ ngơi nào." });
        }
        break;
      }
      case "shelf": {
        if (g.phase === 0 && g.dnd && g.flags.sticker1) {
          say({ name, text: "Kệ sách cao quá, khó với... À mà để cất điện thoại xa tầm tay thì được!", choices: [
            { label: "📱 Cất điện thoại vào kệ", act: "storePhone" },
            { label: "Để yên", act: "none" },
          ]});
        } else {
          say({ name, text: "📖 Mẹo JOMO: 'Mình không cần biết tất cả mọi thứ đang xảy ra. Chỉ cần biết điều đang xảy ra NGAY VỚI MÌNH.'", choices: [
            { label: "Mở Bách khoa FOMO →", act: "gotoEncy" },
            { label: "Đóng lại", act: "none" },
          ]});
        }
        break;
      }
      case "guitar": {
        if (g.phase >= 1) {
          sfx.guitar?.(); g.mood = Math.min(100, g.mood + 15); g.energy = Math.min(100, g.energy + 8);
          g.flags.guitar = true;
          checkCh2Done();
          say({ name, text: "🎵 Gảy vài nốt đàn... cảm giác nhẹ nhõm hẳn ra! Âm nhạc xả stress thật đấy.", choices: [{ label: "Tuyệt quá!", act: "none" }] });
        } else say({ name, text: "Đàn guitar đẹp quá, nhưng giờ ôn bài đã!" });
        break;
      }
      case "door": {
        if (g.phase >= 1 && g.mood < 50) {
          g.mood = Math.min(100, g.mood + 20); g.flags.door = true;
          checkCh2Done();
          say({ name, text: "Mình nhắn cho bạn thân: 'Mai đi học sớm ăn sáng trực tiếp nhé!' Bạn ấy rep ngay: 'Okê! 6h30 gặp nhau!' — nói chuyện trực tiếp ấm áp hơn lướt story nhiều 🌱", choices: [{ label: "Cảm thấy khá hơn rồi", act: "none" }] });
        } else if (g.phase >= 1) {
          say({ name, text: "Ra cửa nói chuyện với bố mẹ hoặc hẹn bạn đi chơi trực tiếp cũng là cách xả stress lành mạnh đó!" });
        } else say({ name, text: "Tối nay ở nhà ôn bài thôi, không đi đâu!" });
        break;
      }
      case "bed": {
        if (g.phase === 2 && g.flags.phoneDown && g.lampOn === false) {
          g.sleepT = 0.0001;
          say({ name, text: "Phòng tối ấm, điện thoại ở xa... mình ngủ thôi. Ngủ ngon! 🌙", choices: [{ label: "Zzz...", act: "sleep" }] });
        } else if (g.phase === 2) {
          const missing = [!g.flags.phoneDown && "đặt điện thoại xuống bàn học", g.lampOn && "tắt đèn bàn"].filter(Boolean).join(" và ");
          say({ name, text: `Chưa ngủ được! Nhớ ${missing} đã rồi quay lại nhé.` });
        } else {
          say({ name, text: "Giường êm quá... nhưng còn sớm, mình học bài đã." });
        }
        break;
      }
      case "lamp": {
        g.lampOn = !g.lampOn;
        sfx[g.lampOn ? "switchOn" : "switchOff"]();
        if (!g.lampOn && g.phase === 2) {
          say({ name, text: "Tắt đèn rồi, phòng chỉ còn ánh trăng dịu nhẹ. Ấm áp quá!", choices: [{ label: "Đẹp quá", act: "none" }] });
        }
        break;
      }
      case "plant": {
        g.mood = Math.min(100, g.mood + 5);
        say({ name, text: "🌿 Tưới nước cho cây một chút... nhìn cây xanh mơn mởn thấy lòng mình cũng thư thái.", choices: [{ label: "Cây cũng cần được chăm sóc", act: "none" }] });
        break;
      }
      case "wardrobe": {
        say({ name, text: "Tủ quần áo gọn gàng... À, đây cũng là chỗ cất điện thoại 'xa tầm tay' tốt nếu cần!", choices: [{ label: "Ừ, để mai cất", act: "none" }] });
        break;
      }
      case "fan": {
        g.flags.fan = !g.flags.fan;
        sfx.click();
        say({ name, text: g.flags.fan ? "Quạt quay rì rào, mát mẻ dễ chịu~" : "Tắt quạt, yên tĩnh tuyệt đối." });
        break;
      }
    }
  }, [pname]);

  const checkCh2Done = () => {
    const g = G.current;
    if (g.phase === 1 && (g.flags.guitar || g.flags.door) && !g.stickers.includes("🌱")) {
      addSticker("🌱");
      setPhase(2);
      setTimeout(() => say({ name: pname || "Mình", text: "21:45 rồi, khuya dần... Mình đói quá nên lên giường nghỉ một chút. Mai kiểm tra xong rồi tính tiếp!", choices: [{ label: "Lên giường", act: "toBed" }] }), 600);
    }
  };

  const openPhone = (mode: "chat" | "feed" | "video") => {
    const g = G.current;
    g.phoneMode = mode; setPhoneOpen(true); sfx.pop();
    if (mode === "chat") {
      const iv = setInterval(() => {
        const gg = G.current;
        if (!gg.phoneMode || gg.phoneMode !== "chat" || gg.dnd) { clearInterval(iv); return; }
        gg.chatIdx = (gg.chatIdx + 1) % CHAT_MSGS.length;
        gg.energy = Math.max(10, gg.energy - 1); gg.mood = Math.max(10, gg.mood - 1);
        sfx.buzz();
      }, 2600);
      // store interval on flags cleanup via phone close — use timeout cap
      setTimeout(() => clearInterval(iv), 30000);
    }
  };

  const closePhone = () => { G.current.phoneMode = "none"; setPhoneOpen(false); };

  /* ---------- choice actions ---------- */
  const act = useCallback((a: string) => {
    const g = G.current;
    const name = pname || "Mình";
    switch (a) {
      case "none": closeDlg(); break;
      case "gotoEncy": closeDlg(); onNavigate("encyclopedia"); break;
      case "study1":
        g.studying = true; closeDlg();
        say({ name, text: "Ok, ôn bài thôi! Mình sẽ tập trung 15 phút.", choices: [{ label: "Bắt đầu học 📖", act: "studyGo" }] });
        break;
      case "studyGo": closeDlg(); break;
      case "studyMore": g.studying = true; closeDlg(); break;
      case "peek1":
        g.flags.peeked1 = true; g.energy = Math.max(10, g.energy - 8); g.mood = Math.max(10, g.mood - 4);
        openPhone("chat"); closeDlg(); break;
      case "feed": closeDlg(); openPhone("feed"); break;
      case "feedMore": g.mood = Math.max(10, g.mood - 8); g.energy = Math.max(10, g.energy - 5); closeDlg(); openPhone("feed"); break;
      case "standUp": closeDlg(); break;
      case "toBed": closeDlg(); break;
      case "video1": g.flags.videoPeek = true; g.energy = Math.max(10, g.energy - 6); closeDlg(); openPhone("video"); break;
      case "sticker1":
        closeDlg(); addSticker("🔕");
        setTimeout(() => say({ name, text: "Xong 15 phút ôn bài! Giờ mình giải lao một chút~", choices: [{ label: "Đi dạo quanh phòng", act: "none" }] }), 500);
        break;
      case "storePhone":
        g.phoneCarried = false; g.flags.phoneStored = true; closeDlg(); closePhone();
        say({ name, text: "Cất điện thoại lên kệ sách xa tầm tay rồi! Giờ mình quay lại bàn học.", choices: [{ label: "Ok!", act: "none" }] });
        break;
      case "sleep":
        closeDlg();
        g.sleepT = 0.0001;
        break;
    }
  }, [pname, onNavigate]);

  /* ---------- game loop ---------- */
  useEffect(() => {
    if (!started || !gender || !sheets.current) return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const r = wrapRef.current!.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = r.width * dpr; canvas.height = r.width * (9 / 16) * dpr;
      canvas.style.height = `${r.width * 9 / 16}px`;
    };
    resize();
    window.addEventListener("resize", resize);

    const collide = (nx: number, ny: number) => {
      const g = G.current;
      const hw = CHAR_W / 2 - 4, hh = CHAR_H / 2;
      const tryAxis = (x: number, y: number) => {
        for (const c of COLLIDERS) {
          if (x + hw > c.x && x - hw < c.x + c.w && y + hh > c.y && y - hh < c.y + c.h) return false;
        }
        return true;
      };
      // axis-separated sliding
      if (tryAxis(nx, g.y)) g.x = nx;
      if (tryAxis(g.x, ny)) g.y = ny;
      g.x = Math.max(30, Math.min(WORLD_W - 30, g.x));
      g.y = Math.max(80, Math.min(WORLD_H - 20, g.y));
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last.current) / 1000 || 0.016);
      last.current = now;
      const g = G.current;

      // input velocity
      let vx = 0, vy = 0;
      if (keys.current["w"] || keys.current["arrowup"]) vy -= 1;
      if (keys.current["s"] || keys.current["arrowdown"]) vy += 1;
      if (keys.current["a"] || keys.current["arrowleft"]) vx -= 1;
      if (keys.current["d"] || keys.current["arrowright"]) vx += 1;

      if (vx || vy) {
        g.target = null;
        const len = Math.hypot(vx, vy);
        const spd = 170 * dt;
        collide(g.x + (vx / len) * spd, g.y + (vy / len) * spd);
        g.dir = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? "right" : "left") : (vy > 0 ? "down" : "up");
        g.moving = true; g.walkT += dt * 10;
      } else if (g.target) {
        const dx = g.target.x - g.x, dy = g.target.y - g.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 8) {
          const obj = g.arriveObj;
          g.arriveObj = "";
          g.target = null; g.moving = false;
          if (obj) doInteract(obj);
        } else {
          const spd = 170 * dt;
          const step = Math.min(spd, dist);
          collide(g.x + (dx / dist) * step, g.y + (dy / dist) * step);
          g.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
          g.moving = true; g.walkT += dt * 10;
        }
      } else {
        g.moving = false;
      }
      g.frame = g.moving ? Math.floor(g.walkT) % 4 : 0;

      // studying fill
      const nearDesk = Math.hypot(g.x - OBJECTS[0].cx, g.y - OBJECTS[0].cy) < 130;
      g.studying = g.studying && nearDesk && g.phase === 0;
      if (g.studying && !g.dnd) {
        g.focus = Math.min(100, g.focus + dt * 4);
        if (g.focus >= 100 && !g.flags.phoneStored && !g.stickers.includes("🔕")) {
          say({ name: pname || "Mình", text: "Bài tập xong 100%! Nhưng điện thoại vẫn ở bàn... Mình nên cất nó đi xa tầm tay để tối nay yên tâm ngủ.", choices: [{ label: "Đi cất điện thoại", act: "none" }] });
        }
        if (g.focus >= 100 && g.flags.phoneStored && !g.stickers.includes("🔕")) {
          addSticker("🔕");
          setTimeout(() => setPhase(1), 800);
        }
      }
      // mood/energy slow drain while phone open
      if (g.phoneMode !== "none" && (g.phoneMode === "feed" || g.phoneMode === "video")) {
        g.mood = Math.max(10, g.mood - dt * 2); g.energy = Math.max(10, g.energy - dt * 1.5);
      }
      // phone buzz while studying & not dnd & phone on desk
      if (g.studying && !g.dnd && g.phase === 0 && !g.flags.phoneStored && Math.random() < dt * 0.7) {
        g.energy = Math.max(10, g.energy - 0.5); sfx.buzz();
      }

      // sleep sequence
      if (g.sleepT > 0) {
        g.sleepT += dt;
        if (g.sleepT > 2.2) {
          g.sleepT = 0; g.done = true; addSticker("🌙");
          setPhase(3); setShowSummary(true); sfx.levelUp();
        }
      }

      // proximity
      let near: Obj | null = null; let nd = 90;
      for (const o of OBJECTS) {
        const d = Math.hypot(g.x - o.cx, g.y - o.cy);
        if (d < nd) { nd = d; near = o; }
      }
      g.near = near;

      // ---- RENDER ----
      const cw = WORLD_W, ch = WORLD_H;
      ctx.setTransform(canvas.width / cw, 0, 0, canvas.height / ch, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      if (bg.current && bg.current.complete) ctx.drawImage(bg.current, 0, 0, cw, ch);
      else { ctx.fillStyle = "#2b3a42"; ctx.fillRect(0, 0, cw, ch); }

      // lighting tint
      ctx.fillStyle = PHASES[g.phase].tint; ctx.fillRect(0, 0, cw, ch);
      // lamp glow
      if (g.lampOn && g.phase >= 1) {
        const lg = ctx.createRadialGradient(560, 160, 10, 560, 160, 220);
        lg.addColorStop(0, "rgba(255,220,140,0.35)"); lg.addColorStop(1, "rgba(255,220,140,0)");
        ctx.fillStyle = lg; ctx.fillRect(0, 0, cw, ch);
      }
      // sleep dark
      if (g.sleepT > 0) {
        ctx.fillStyle = `rgba(0,0,10,${Math.min(0.7, g.sleepT / 2.5)})`;
        ctx.fillRect(0, 0, cw, ch);
      }

      // target ring
      if (g.target) {
        ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(g.target.x, g.target.y + 14, 10 + Math.sin(now / 200) * 2, 4, 0, 0, Math.PI * 2); ctx.stroke();
      }

      // objects: highlight near + ! marker
      for (const o of OBJECTS) {
        if (g.near === o) {
          ctx.strokeStyle = "rgba(255,220,120,0.9)"; ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.strokeRect(o.x - 4, o.y - 4, o.w + 8, o.h + 8);
          ctx.setLineDash([]);
          // bounce ! marker
          const by = o.y - 14 + Math.sin(now / 250) * 3;
          ctx.fillStyle = "#FFD34D"; ctx.beginPath(); ctx.arc(o.cx, by, 9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#7A4A00"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center";
          ctx.fillText("!", o.cx, by + 4.5);
        }
      }

      // character shadow + sprite
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.beginPath(); ctx.ellipse(g.x, g.y + CHAR_H / 2 - 4, 12, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      const sheet = sheets.current![gender === "girl" ? "girl" : "boy"];
      const di = DIRS.indexOf(g.dir);
      const spr = sheet[di * 4 + g.frame];
      const dw = CHAR_W, dh = CHAR_H * (spr.height / spr.width);
      const bob = g.moving ? Math.sin(g.walkT * 2) * 1.5 : 0;
      const tilt = g.moving ? Math.sin(g.walkT * 2) * 0.06 : 0;
      ctx.save();
      ctx.translate(g.x, g.y + 6 + bob);
      ctx.rotate(tilt);
      ctx.drawImage(spr, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();

      // emotion bubble
      const emo = g.mood < 35 ? "😰" : g.phase === 2 ? "😴" : g.mood > 75 ? "✨" : g.phase === 0 ? "📚" : "🌿";
      ctx.font = "16px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(emo, g.x + 14, g.y - CHAR_H / 2 - 6 + Math.sin(now / 400) * 1.5);

      // HUD sync ~5Hz
      hudT.current += dt;
      if (hudT.current > 0.2) {
        hudT.current = 0;
        setHud({ t: PHASES[g.phase].t, focus: Math.round(g.focus), mood: Math.round(g.mood), energy: Math.round(g.energy), stickers: g.stickers.length, phase: g.phase });
        setTip(objectiveTip(g));
      }

      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf.current); window.removeEventListener("resize", resize); };
  }, [started, gender, pname, doInteract]);

  /* ---------- input ---------- */
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
      keys.current[k] = true;
      if ((k === "e" || k === " ") && started) {
        const g = G.current;
        if (g.near) doInteract(g.near.id);
      }
    };
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [started, doInteract]);

  const canvasClick = (e: React.MouseEvent) => {
    if (!started) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const wx = ((e.clientX - rect.left) / rect.width) * WORLD_W;
    const wy = ((e.clientY - rect.top) / rect.height) * WORLD_H;
    const g = G.current;
    // clicked object?
    const obj = OBJECTS.find((o) => wx > o.x - 10 && wx < o.x + o.w + 10 && wy > o.y - 10 && wy < o.y + o.h + 10);
    if (obj) {
      g.target = { x: obj.cx, y: obj.cy };
      g.arriveObj = obj.id;
    } else {
      g.target = { x: Math.max(30, Math.min(WORLD_W - 30, wx)), y: Math.max(80, Math.min(WORLD_H - 20, wy)) };
      g.arriveObj = "";
    }
    sfx.click();
  };

  /* ---------- character select ---------- */
  if (!started) {
    return (
      <div className="card max-w-lg mx-auto p-6 sm:p-8 space-y-5">
        <h2 className="text-xl font-extrabold text-teal-900 text-center">Chọn nhân vật của em</h2>
        <div className="grid grid-cols-2 gap-3">
          {(["girl", "boy"] as const).map((s) => (
            <button key={s} onClick={() => setGender(s)}
              className={`rounded-2xl border-2 p-4 text-center transition ${gender === s ? "border-teal-500 bg-teal-50" : "border-teal-100 hover:border-teal-300"}`}>
              <img src={`/assets/game/char-${s}.png`} alt={s} className="h-32 mx-auto object-contain" />
              <p className="font-bold text-teal-900 mt-1">{s === "girl" ? "Nữ sinh" : "Nam sinh"}</p>
            </button>
          ))}
        </div>
        <input className="input" placeholder="Tên của em (không bắt buộc)" value={pname} onChange={(e) => setPname(e.target.value)} maxLength={20} />
        <button disabled={!gender} onClick={() => setStarted(true)} className="btn-primary w-full disabled:opacity-40">
          Vào phòng của mình 🏠
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* slim HUD */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] sm:text-xs">
        <span className="font-bold text-teal-900 tabular-nums">🕐 {hud.t}</span>
        {([["Bài tập", hud.focus, "#14B8A6"], ["Tâm trạng", hud.mood, "#F59E0B"], ["Tỉnh táo", hud.energy, "#6366F1"]] as const).map(([l, v, c]) => (
          <span key={l} className="flex items-center gap-1">
            <span className="text-slate-500">{l}</span>
            <span className="w-12 h-1.5 bg-slate-200 rounded-full overflow-hidden inline-block"><span className="block h-full rounded-full" style={{ width: `${v}%`, background: c }} /></span>
          </span>
        ))}
        <span className="font-bold text-amber-600">⭐ {hud.stickers}/3</span>
        <div className="ml-auto flex items-center gap-1.5">
          {tip && <span className="hidden md:inline text-teal-700 max-w-[220px] truncate">👉 {tip}</span>}
          <button onClick={() => { const m = !muted; setMutedState(m); setMuted(m); }} className="p-1.5 rounded-lg hover:bg-teal-50" aria-label="Âm thanh">
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-teal-600" />}
          </button>
          <button onClick={reset} className="p-1.5 rounded-lg hover:bg-teal-50" aria-label="Chơi lại"><RotateCcw className="w-4 h-4 text-teal-600" /></button>
        </div>
      </div>

      {/* game frame */}
      <div ref={wrapRef} className="relative rounded-2xl overflow-hidden border-2 border-teal-900/10 shadow-lg bg-[#2b3a42]">
        <canvas ref={canvasRef} onClick={canvasClick} className="w-full block cursor-pointer" style={{ imageRendering: "pixelated" }} />

        {/* phone mini overlay — small, doesn't cover room */}
        {phoneOpen && (
          <div className="absolute right-2 top-2 bottom-2 w-[240px] sm:w-[260px] rounded-xl border-4 border-slate-800 bg-slate-900 shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between bg-slate-800 px-2.5 py-1.5">
              <span className="text-[10px] font-bold text-slate-300">{G.current.phoneMode === "chat" ? "💬 Nhóm lớp 8A3" : G.current.phoneMode === "feed" ? "📱 Bảng tin" : "🎬 Video ngắn"}</span>
              <button onClick={closePhone} className="text-slate-400 hover:text-white"><X className="w-3.5 h-3.5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1.5 text-[11px]">
              {G.current.phoneMode === "chat" && (
                <>
                  {!G.current.dnd && CHAT_MSGS.slice(0, G.current.chatIdx + 1).map((m, i) => (
                    <div key={i} className={`rounded-lg px-2 py-1.5 ${i % 2 ? "bg-teal-800/60 ml-4" : "bg-slate-700 mr-4"}`}>
                      <p className="text-[9px] text-teal-300 font-bold">{m.from}</p>
                      <p className="text-slate-100">{m.text}</p>
                    </div>
                  ))}
                  <button
                    onClick={() => { const g = G.current; g.dnd = !g.dnd; setDndUI(g.dnd); sfx[g.dnd ? "switchOff" : "switchOn"](); }}
                    className={`w-full rounded-lg py-1.5 text-[11px] font-bold ${dndUI ? "bg-emerald-600 text-white" : "bg-slate-700 text-slate-300"}`}
                  >
                    {dndUI ? "Đang im lặng 🔕" : "Bật Chế độ Im lặng"}
                  </button>
                </>
              )}
              {G.current.phoneMode === "feed" && (
                FEED_POSTS.slice(0, G.current.feedIdx + 1).map((p, i) => (
                  <div key={i} className="rounded-lg bg-slate-800 p-2">
                    <p className="text-[10px] font-bold text-teal-300">{p.from}</p>
                    <p className="text-2xl my-1">{p.img}</p>
                    <p className="text-slate-200">{p.text}</p>
                  </div>
                ))
              )}
              {G.current.phoneMode === "video" && (
                <div className="rounded-lg bg-gradient-to-br from-fuchsia-900 to-indigo-900 p-3 text-center">
                  <p className="text-3xl">{["🐱","🍜","⚽","🎮"][G.current.videoCount % 4]}</p>
                  <p className="text-[10px] text-slate-300 mt-1">Video tiếp theo sau {3 - (G.current.videoCount % 3) || 3}... 🔁</p>
                  <button
                    onClick={() => { const g = G.current; g.videoCount++; g.energy = Math.max(10, g.energy - 6); g.mood = Math.max(10, g.mood - 5); sfx.pop(); }}
                    className="mt-2 w-full rounded-lg bg-fuchsia-600 py-1.5 text-[11px] font-bold text-white animate-pulse"
                  >Xem nốt 1 clip nữa!</button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* RPG dialogue box — bottom, ~24% height */}
        {dlg && (
          <div className="absolute left-0 right-0 bottom-0 border-t-4 border-amber-900/60 bg-[#FFF6E3]/97 backdrop-blur-sm px-3 py-2.5 flex gap-3 items-start" style={{ minHeight: "24%" }}>
            <img src={`/assets/game/char-${gender}.png`} alt="" className="h-16 w-12 object-contain object-bottom shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-extrabold text-amber-800 mb-0.5">{dlg.name}</p>
              <p className="text-[13px] sm:text-sm text-slate-800 leading-snug">{dlg.text}</p>
              {dlg.choices && dlg.choices.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {dlg.choices.map((c) => (
                    <button key={c.label} onClick={() => act(c.act)}
                      className="rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] sm:text-xs font-bold px-2.5 py-1.5 transition-colors">
                      {c.label}
                    </button>
                  ))}
                  <button onClick={closeDlg} className="rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-600 text-[11px] font-bold px-2.5 py-1.5">Để sau</button>
                </div>
              )}
              {!dlg.choices && <button onClick={closeDlg} className="mt-1.5 text-[11px] font-bold text-teal-700 hover:underline">Tiếp tục ▸</button>}
            </div>
          </div>
        )}

        {/* mobile interact button */}
        {G.current.near && !dlg && !phoneOpen && (
          <button
            onClick={() => doInteract(G.current.near!.id)}
            className="absolute bottom-3 right-3 rounded-full bg-amber-400 text-amber-950 font-extrabold text-xs px-4 py-2.5 shadow-lg border-2 border-amber-600 animate-bounce"
          >
            {G.current.near.icon} {G.current.near.label}
          </button>
        )}
      </div>

      {/* chapter hint / epilogue */}
      {showSummary && (
        <div className="card p-5 sm:p-6 space-y-3 border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-teal-50">
          <h3 className="font-extrabold text-teal-900 text-lg">☀️ Một tối làm chủ bản thân</h3>
          <p className="text-sm text-teal-800 leading-relaxed">
            {pname || "Em"} đã đi qua một buổi tối thật: ôn bài khi điện thoại rung liên tục, chọn đứng dậy gảy đàn/nói chuyện trực tiếp thay vì so sánh trên mạng, và đặt điện thoại xuống trước khi ngủ.
            {hud.stickers >= 2 ? " Đó là những lựa chọn rất đáng tự hào!" : " Mỗi tối mai em lại có thêm một cơ hội mới để thử nhé!"}
          </p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => onNavigate("encyclopedia")} className="btn-secondary !py-2 text-xs"><BookOpen className="w-4 h-4" /> Bách khoa FOMO</button>
            <button onClick={() => onNavigate("assessment")} className="btn-secondary !py-2 text-xs"><ClipboardCheck className="w-4 h-4" /> Tự đánh giá FOMO</button>
            <button onClick={() => onGoJomoDay?.(8)} className="btn-primary !py-2 text-xs"><CalendarDays className="w-4 h-4" /> Sổ tay 21 ngày JOMO</button>
            <button onClick={reset} className="btn-secondary !py-2 text-xs"><RotateCcw className="w-4 h-4" /> Chơi lại</button>
          </div>
        </div>
      )}

      {!showSummary && hud.phase === 0 && hud.focus === 0 && (
        <p className="text-center text-xs text-teal-600">💡 Click vào đồ vật trong phòng hoặc dùng phím WASD đi lại, nhấn <b>E</b> để tương tác. Bắt đầu bằng việc đến <b>Bàn học</b> ôn bài!</p>
      )}
      {!showSummary && hud.phase === 1 && (
        <p className="text-center text-xs text-teal-600">💡 Khi buồn vì so sánh: thử <b>Đàn Guitar</b> 🎸 hoặc <b>Cửa phòng</b> 🚪 để nói chuyện với người thân!</p>
      )}
      {!showSummary && hud.phase === 2 && (
        <p className="text-center text-xs text-teal-600">💡 Đến <b>Giường ngủ</b> — nhớ đặt điện thoại lên <b>Bàn học</b> và tắt <b>Đèn bàn</b> trước khi ngủ!</p>
      )}
    </div>
  );
}

function objectiveTip(g: GState): string {
  if (g.phase === 0) {
    if (!g.flags.intro) return "Đến Bàn học ôn bài";
    if (!g.flags.phoneStored && g.focus > 20) return "Cất điện thoại lên Kệ sách";
    if (g.focus < 100) return "Học bài tại Bàn học";
    return "";
  }
  if (g.phase === 1) return g.mood < 50 ? "Đi Đàn Guitar hoặc Cửa phòng" : "";
  if (g.phase === 2) {
    if (!g.flags.phoneDown) return "Đặt điện thoại lên Bàn học";
    if (g.lampOn) return "Tắt Đèn bàn";
    return "Lên Giường ngủ";
  }
  return "";
}
