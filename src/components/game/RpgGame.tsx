import { useEffect, useRef, useState, useCallback } from "react";
import { Volume2, VolumeX, RotateCcw, BookOpen, ClipboardCheck, CalendarDays, X as XIcon } from "lucide-react";
import { sfx, setMuted, isMuted } from "../../utils/soundEffects";
import type { TabId } from "../../types";

/* ================= WORLD (percent coords 0-100 x 0-100, rendered on 160x90 logical) ================= */
const LW = 160, LH = 90;
const X = (p: number) => (p / 100) * LW;
const Y = (p: number) => (p / 100) * LH;

// walkable floor clamp (feet position, % of room)
const MIN_X = 7, MAX_X = 93, MIN_Y = 33, MAX_Y = 88;
// feet hitbox: 3.5% wide x 2.5% high around feet
const FEET_HW = 1.75, FEET_HH = 1.25;

// obstacle boxes [x1,y1,x2,y2] in % — collision ONLY on feet box
const OBSTACLES: [number, number, number, number][] = [
  [6, 30, 24, 40.5],    // bookshelf top-left
  [31, 36, 38.5, 46],   // fan
  [40.5, 32, 45, 39],   // trash bin
  [45, 30, 67, 53.5],   // desk + chair + bag
  [72.5, 30, 80.5, 47.5], // nightstand + guitar
  [79.5, 30, 95, 71.5], // bed
  [4, 52, 14, 88.5],    // wardrobe bottom-left
];

type ObjId = "desk" | "phone" | "shelf" | "guitar" | "bed" | "door" | "fan" | "lamp" | "plant" | "wardrobe";
interface Obj {
  id: ObjId; label: string; icon: string;
  region: [number, number, number, number]; // click area %
  stand: [number, number];                  // standPoint %
  mark: [number, number];                   // ! marker pos %
}
const OBJECTS: Obj[] = [
  { id: "desk",   label: "Bàn học",    icon: "📚", region: [45, 22, 64, 53],   stand: [54, 57], mark: [54, 24] },
  { id: "phone",  label: "Điện thoại", icon: "📱", region: [48, 46, 60, 56],   stand: [54, 57], mark: [53, 46] },
  { id: "lamp",   label: "Đèn bàn",    icon: "💡", region: [57, 24, 66, 36],   stand: [60, 56], mark: [61, 23] },
  { id: "shelf",  label: "Kệ sách",    icon: "📖", region: [7, 12, 24, 40],    stand: [16, 44], mark: [15, 11] },
  { id: "guitar", label: "Đàn Guitar", icon: "🎸", region: [72.5, 22, 80.5, 47.5], stand: [74, 51], mark: [76, 21] },
  { id: "bed",    label: "Giường ngủ", icon: "🛏️", region: [79.5, 24, 95, 71.5], stand: [75, 59], mark: [86, 23] },
  { id: "door",   label: "Cửa phòng",  icon: "🚪", region: [14, 80, 26, 98],   stand: [20, 84], mark: [20, 79] },
  { id: "fan",    label: "Quạt cây",   icon: "🌀", region: [31, 27, 38.5, 46], stand: [35, 49], mark: [34, 26] },
  { id: "plant",  label: "Chậu cây",   icon: "🌿", region: [83, 12, 93, 30],   stand: [86, 37], mark: [88, 11] },
  { id: "wardrobe", label: "Tủ quần áo", icon: "👕", region: [5, 55, 13, 80],  stand: [17, 72], mark: [9, 54] },
];

const PHASES = [
  { t: "19:30", tint: "rgba(255,170,80,0.10)" },
  { t: "21:00", tint: "rgba(60,50,140,0.18)" },
  { t: "23:15", tint: "rgba(10,15,60,0.35)" },
  { t: "06:30", tint: "rgba(255,240,200,0.12)" },
];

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

interface Particle { x: number; y: number; vx: number; vy: number; life: number }
interface GState {
  x: number; y: number; faceLeft: boolean; moving: boolean; walkPhase: number;
  target: { x: number; y: number } | null; arriveObj: ObjId | "";
  near: Obj | null;
  phase: number; focus: number; mood: number; energy: number;
  stickers: string[]; flags: Record<string, boolean>;
  studying: boolean; phoneMode: "none" | "chat" | "feed" | "video";
  dnd: boolean; chatIdx: number; feedIdx: number; videoCount: number;
  lampOn: boolean; sleepT: number; done: boolean;
  particles: Particle[];
  scaleX: number; scaleY: number; // px per 1%
}
interface Dlg { name: string; text: string; choices?: { label: string; act: string }[] }

function feetBlocked(nx: number, ny: number): boolean {
  for (const [x1, y1, x2, y2] of OBSTACLES) {
    if (nx + FEET_HW > x1 && nx - FEET_HW < x2 && ny + FEET_HH > y1 && ny - FEET_HH < y2) return true;
  }
  return false;
}
const clampFeet = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export default function RpgGame({ onNavigate, onGoJomoDay }: { onNavigate: (t: TabId) => void; onGoJomoDay?: (d: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [gender, setGender] = useState<"girl" | "boy" | null>(null);
  const [pname, setPname] = useState("");
  const [started, setStarted] = useState(false);
  const [muted, setMutedState] = useState(isMuted());
  const [dlg, setDlg] = useState<Dlg | null>(null);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [dndUI, setDndUI] = useState(false);
  const [hud, setHud] = useState({ t: "19:30", focus: 0, mood: 70, energy: 90, stickers: 0, phase: 0 });
  const [showSummary, setShowSummary] = useState(false);
  const [tip, setTip] = useState("");

  const G = useRef<GState>({
    x: 50, y: 66, faceLeft: false, moving: false, walkPhase: 0,
    target: null, arriveObj: "", near: null, phase: 0,
    focus: 0, mood: 70, energy: 90, stickers: [], flags: {},
    studying: false, phoneMode: "none", dnd: false, chatIdx: 0, feedIdx: 0, videoCount: 0,
    lampOn: true, sleepT: 0, done: false, particles: [], scaleX: 9.6, scaleY: 5.4,
  });
  const keys = useRef<Record<string, boolean>>({});
  const imgs = useRef<{ bg: HTMLImageElement; girl: HTMLImageElement; boy: HTMLImageElement } | null>(null);
  const raf = useRef(0); const last = useRef(0); const hudT = useRef(0);

  useEffect(() => {
    const mk = (src: string) => { const i = new Image(); i.src = src; return i; };
    imgs.current = { bg: mk("/assets/game/room-bg.png"), girl: mk("/assets/game/char-girl.png"), boy: mk("/assets/game/char-boy.png") };
  }, []);

  const reset = useCallback(() => {
    G.current = {
      x: 50, y: 66, faceLeft: false, moving: false, walkPhase: 0,
      target: null, arriveObj: "", near: null, phase: 0,
      focus: 0, mood: 70, energy: 90, stickers: [], flags: {},
      studying: false, phoneMode: "none", dnd: false, chatIdx: 0, feedIdx: 0, videoCount: 0,
      lampOn: true, sleepT: 0, done: false, particles: [], scaleX: 9.6, scaleY: 5.4,
    };
    setDlg(null); setPhoneOpen(false); setShowSummary(false); setTip(""); setStarted(false); setGender(null); setDndUI(false);
  }, []);

  const say = (d: Dlg) => setDlg(d);
  const closeDlg = () => setDlg(null);
  const addSticker = (s: string) => {
    const g = G.current;
    if (!g.stickers.includes(s)) { g.stickers.push(s); sfx.levelUp(); }
  };
  const setPhase = (p: number) => { if (G.current.phase !== p) { G.current.phase = p; sfx.switchOn(); } };

  const distTo = (ox: number, oy: number) => {
    const g = G.current;
    return Math.hypot((g.x - ox) * g.scaleX, (g.y - oy) * g.scaleY);
  };

  const checkCh2Done = useCallback(() => {
    const g = G.current;
    if (g.phase === 1 && (g.flags.guitar || g.flags.door) && !g.stickers.includes("🌱")) {
      addSticker("🌱"); setPhase(2);
      setTimeout(() => say({ name: pname || "Mình", text: "21:45 rồi, khuya dần... Mình đói quá nên lên giường nghỉ một chút. Mai kiểm tra xong rồi tính tiếp!", choices: [{ label: "Lên giường", act: "toBed" }] }), 600);
    }
  }, [pname]);

  const openPhone = (mode: "chat" | "feed" | "video") => {
    const g = G.current;
    g.phoneMode = mode; setPhoneOpen(true); sfx.pop();
    if (mode === "feed") g.feedIdx = Math.min(FEED_POSTS.length - 1, g.feedIdx + 1);
    if (mode === "chat") {
      const iv = setInterval(() => {
        const gg = G.current;
        if (gg.phoneMode !== "chat" || gg.dnd) { clearInterval(iv); return; }
        gg.chatIdx = (gg.chatIdx + 1) % CHAT_MSGS.length;
        gg.energy = Math.max(10, gg.energy - 1); gg.mood = Math.max(10, gg.mood - 1);
        sfx.buzz();
      }, 2600);
      setTimeout(() => clearInterval(iv), 30000);
    }
  };
  const closePhone = () => { G.current.phoneMode = "none"; setPhoneOpen(false); };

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
            say({ name, text: "Bài tập còn đây, cố lên nào! Đứng gần bàn học để tập trung nhanh hơn đó." });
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
          say({ name, text: "Tối nay mình đã cố gắng rất nhiều rồi!" });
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
          if (g.flags.phoneDown) {
            say({ name, text: "Điện thoại đang ở bàn học rồi, yên tâm ngủ đi." });
          } else if (g.flags.videoPeek) {
            g.energy = Math.max(10, g.energy - 4); g.mood = Math.max(10, g.mood - 4);
            say({ name, text: "Clip này cũng hay thật... nhưng đã 23:15 rồi, mai còn đi học sớm!", choices: [
              { label: "📵 Đặt điện thoại xuống", act: "phoneDown" },
              { label: "📱 Xem thêm 1 clip", act: "videoMore" },
            ]});
          } else {
            g.flags.videoPeek = true; openPhone("video");
          }
        } else {
          say({ name, text: "Sáng sớm rồi, để điện thoại yên cho mắt nghỉ ngơi nào." });
        }
        break;
      }
      case "shelf": {
        if (g.phase === 0 && g.focus >= 100 && !g.flags.phoneStored) {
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
          sfx.guitar(); g.mood = Math.min(100, g.mood + 15); g.energy = Math.min(100, g.energy + 8);
          g.flags.guitar = true; checkCh2Done();
          say({ name, text: "🎵 Gảy vài nốt đàn... cảm giác nhẹ nhõm hẳn ra! Âm nhạc xả stress thật đấy.", choices: [{ label: "Tuyệt quá!", act: "none" }] });
        } else say({ name, text: "Đàn guitar đẹp quá, nhưng giờ ôn bài đã!" });
        break;
      }
      case "door": {
        if (g.phase >= 1 && g.mood < 50) {
          g.mood = Math.min(100, g.mood + 20); g.flags.door = true; checkCh2Done();
          say({ name, text: "Mình nhắn cho bạn thân: 'Mai đi học sớm ăn sáng trực tiếp nhé!' Bạn ấy rep ngay: 'Okê! 6h30 gặp nhau!' — nói chuyện trực tiếp ấm áp hơn lướt story nhiều 🌱", choices: [{ label: "Cảm thấy khá hơn rồi", act: "none" }] });
        } else if (g.phase >= 1) {
          say({ name, text: "Ra cửa nói chuyện với bố mẹ hoặc hẹn bạn đi chơi trực tiếp cũng là cách xả stress lành mạnh đó!" });
        } else say({ name, text: "Tối nay ở nhà ôn bài thôi, không đi đâu!" });
        break;
      }
      case "bed": {
        if (g.phase === 2 && g.flags.phoneDown && !g.lampOn) {
          say({ name, text: "Phòng tối ấm, điện thoại ở xa... mình ngủ thôi. Ngủ ngon! 🌙", choices: [{ label: "Zzz...", act: "sleep" }] });
        } else if (g.phase === 2) {
          const missing = [!g.flags.phoneDown && "đặt điện thoại lên Bàn học", g.lampOn && "tắt Đèn bàn"].filter(Boolean).join(" và ");
          say({ name, text: `Chưa ngủ được! Nhớ ${missing} đã rồi quay lại nhé.` });
        } else {
          say({ name, text: "Giường êm quá... nhưng còn sớm, mình học bài đã." });
        }
        break;
      }
      case "lamp": {
        g.lampOn = !g.lampOn; sfx[g.lampOn ? "switchOn" : "switchOff"]();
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
      case "fan": {
        g.flags.fan = !g.flags.fan; sfx.click();
        say({ name, text: g.flags.fan ? "Quạt quay rì rào, mát mẻ dễ chịu~" : "Tắt quạt, yên tĩnh tuyệt đối." });
        break;
      }
      case "wardrobe": {
        say({ name, text: "Tủ quần áo gọn gàng... À, đây cũng là chỗ cất điện thoại 'xa tầm tay' tốt nếu cần!", choices: [{ label: "Ừ, để mai cất", act: "none" }] });
        break;
      }
    }
  }, [pname, checkCh2Done]);

  const act = useCallback((a: string) => {
    const g = G.current;
    const name = pname || "Mình";
    switch (a) {
      case "none": closeDlg(); break;
      case "gotoEncy": closeDlg(); onNavigate("encyclopedia"); break;
      case "study1": g.studying = true; closeDlg(); say({ name, text: "Ok, ôn bài thôi! Mình sẽ tập trung 15 phút.", choices: [{ label: "Bắt đầu học 📖", act: "studyGo" }] }); break;
      case "studyGo": case "studyMore": closeDlg(); break;
      case "peek1": g.flags.peeked1 = true; g.energy = Math.max(10, g.energy - 8); g.mood = Math.max(10, g.mood - 4); openPhone("chat"); closeDlg(); break;
      case "feed": closeDlg(); openPhone("feed"); break;
      case "feedMore": g.mood = Math.max(10, g.mood - 8); g.energy = Math.max(10, g.energy - 5); g.feedIdx = Math.min(FEED_POSTS.length - 1, g.feedIdx + 1); closeDlg(); openPhone("feed"); break;
      case "phoneDown": g.flags.phoneDown = true; closeDlg(); closePhone(); say({ name, text: "Mình đặt điện thoại lên bàn học, cách giường thật xa. Giờ chỉ còn tắt đèn rồi ngủ thôi!", choices: [{ label: "Đi tắt đèn 💡", act: "none" }] }); break;
      case "videoMore": g.energy = Math.max(10, g.energy - 6); g.mood = Math.max(10, g.mood - 5); closeDlg(); openPhone("video"); break;
      case "standUp": closeDlg(); break;
      case "toBed": closeDlg(); break;
      case "video1": g.flags.videoPeek = true; g.energy = Math.max(10, g.energy - 6); closeDlg(); openPhone("video"); break;
      case "sticker1": closeDlg(); addSticker("🔕"); setTimeout(() => setPhase(1), 800); break;
      case "storePhone": g.flags.phoneStored = true; closeDlg(); closePhone(); say({ name, text: "Cất điện thoại lên kệ sách xa tầm tay rồi! Giờ mình quay lại bàn học.", choices: [{ label: "Ok!", act: "none" }] }); break;
      case "sleep": closeDlg(); g.sleepT = 0.0001; break;
    }
  }, [pname, onNavigate]);

  /* ---------- game loop ---------- */
  useEffect(() => {
    if (!started || !gender || !imgs.current) return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;
    let cssW = 0, cssH = 0;

    const resize = () => {
      const r = wrapRef.current!.getBoundingClientRect();
      cssW = r.width; cssH = r.width * 9 / 16;
      canvas.width = Math.round(cssW * 2); canvas.height = Math.round(cssH * 2);
      canvas.style.height = `${cssH}px`;
      G.current.scaleX = cssW / 100; G.current.scaleY = cssH / 100;
    };
    resize();
    window.addEventListener("resize", resize);

    const speed = 210; // px/s
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last.current) / 1000 || 0.016);
      last.current = now;
      const g = G.current;
      const spdX = (speed * dt) / Math.max(1, g.scaleX);
      const spdY = (speed * dt) / Math.max(1, g.scaleY);

      let vx = 0, vy = 0;
      if (keys.current["w"] || keys.current["arrowup"]) vy -= 1;
      if (keys.current["s"] || keys.current["arrowdown"]) vy += 1;
      if (keys.current["a"] || keys.current["arrowleft"]) { vx -= 1; g.faceLeft = true; }
      if (keys.current["d"] || keys.current["arrowright"]) { vx += 1; g.faceLeft = false; }

      const move = (nx: number, ny: number) => {
        nx = clampFeet(nx, MIN_X, MAX_X);
        ny = clampFeet(ny, MIN_Y, MAX_Y);
        // axis-separated sliding
        if (!feetBlocked(nx, g.y)) g.x = nx;
        if (!feetBlocked(g.x, ny)) g.y = ny;
      };

      if (vx || vy) {
        g.target = null;
        const len = Math.hypot(vx, vy);
        move(g.x + (vx / len) * spdX, g.y + (vy / len) * spdY);
        g.moving = true; g.walkPhase += dt * 11;
        if (Math.random() < dt * 8) {
          g.particles.push({ x: g.x + (Math.random() - 0.5) * 4, y: g.y + 1, vx: (Math.random() - 0.5) * 6, vy: -8 - Math.random() * 6, life: 1 });
        }
      } else if (g.target) {
        const dx = (g.target.x - g.x) * g.scaleX, dy = (g.target.y - g.y) * g.scaleY;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) {
          const obj = g.arriveObj; g.arriveObj = ""; g.target = null; g.moving = false;
          if (obj) doInteract(obj);
        } else {
          const stepPx = Math.min(speed * dt, dist);
          const nx = g.x + (dx / dist) * (stepPx / g.scaleX);
          const ny = g.y + (dy / dist) * (stepPx / g.scaleY);
          move(nx, ny);
          g.faceLeft = dx < 0;
          g.moving = true; g.walkPhase += dt * 11;
        }
      } else {
        g.moving = false;
      }
      g.particles = g.particles.filter((p) => (p.life -= dt) > 0);
      for (const p of g.particles) { p.x += (p.vx * dt) / g.scaleX; p.y += (p.vy * dt) / g.scaleY; }

      // study fill near desk stand point
      const nearDesk = distTo(54, 57) < 90;
      g.studying = g.studying && nearDesk && g.phase === 0 && !g.flags.phoneStored;
      if (g.studying) {
        g.focus = Math.min(100, g.focus + dt * 4);
        if (!g.dnd && Math.random() < dt * 0.7) { g.energy = Math.max(10, g.energy - 0.5); sfx.buzz(); }
        if (g.focus >= 100 && !g.flags.phoneStored && !g.stickers.includes("🔕")) {
          say({ name: pname || "Mình", text: "Bài tập xong 100%! Nhưng điện thoại vẫn trên bàn... Mình nên cất nó lên kệ sách xa tầm tay!", choices: [{ label: "Đi cất điện thoại", act: "none" }] });
        }
        if (g.focus >= 100 && g.flags.phoneStored && !g.stickers.includes("🔕")) {
          addSticker("🔕");
          setTimeout(() => setPhase(1), 800);
        }
      }
      if (g.phoneMode === "feed" || g.phoneMode === "video") {
        g.mood = Math.max(10, g.mood - dt * 2); g.energy = Math.max(10, g.energy - dt * 1.5);
      }
      if (g.sleepT > 0) {
        g.sleepT += dt;
        if (g.sleepT > 2.2) { g.sleepT = 0; addSticker("🌙"); setPhase(3); setShowSummary(true); sfx.levelUp(); }
      }

      // proximity -> near object
      let near: Obj | null = null, nd = 95;
      for (const o of OBJECTS) {
        const d = distTo(o.stand[0], o.stand[1]);
        if (d < nd) { nd = d; near = o; }
      }
      g.near = near;

      /* ---- RENDER ---- */
      ctx.setTransform(canvas.width / LW, 0, 0, canvas.height / LH, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, LW, LH);
      const im = imgs.current!;
      if (im.bg.complete && im.bg.naturalWidth) ctx.drawImage(im.bg, 0, 0, LW, LH);
      else { ctx.fillStyle = "#2b3a42"; ctx.fillRect(0, 0, LW, LH); }

      ctx.fillStyle = PHASES[g.phase].tint; ctx.fillRect(0, 0, LW, LH);
      if (g.lampOn && g.phase >= 1) {
        const lg = ctx.createRadialGradient(X(61), Y(28), 4, X(61), Y(28), 46);
        lg.addColorStop(0, "rgba(255,220,140,0.4)"); lg.addColorStop(1, "rgba(255,220,140,0)");
        ctx.fillStyle = lg; ctx.fillRect(0, 0, LW, LH);
      }
      if (g.sleepT > 0) {
        ctx.fillStyle = `rgba(0,0,10,${Math.min(0.7, g.sleepT / 2.5)})`; ctx.fillRect(0, 0, LW, LH);
      }

      // target ring at feet
      if (g.target) {
        ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 0.35;
        ctx.beginPath();
        ctx.ellipse(X(g.target.x), Y(g.target.y) + 1, 3 + Math.sin(now / 200) * 0.6, 1.2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // dust particles
      for (const p of g.particles) {
        ctx.fillStyle = `rgba(220,210,190,${p.life * 0.5})`;
        ctx.fillRect(X(p.x), Y(p.y), 0.7, 0.7);
      }

      // ! markers + highlight on near object
      for (const o of OBJECTS) {
        if (g.near === o) {
          ctx.strokeStyle = "rgba(255,220,120,0.9)"; ctx.lineWidth = 0.4; ctx.setLineDash([1.4, 1]);
          const [rx1, ry1, rx2, ry2] = o.region;
          ctx.strokeRect(X(rx1) - 1, Y(ry1) - 1, X(rx2) - X(rx1) + 2, Y(ry2) - Y(ry1) + 2);
          ctx.setLineDash([]);
        }
        if (g.near === o) {
          const by = Y(o.mark[1]) + Math.sin(now / 250) * 1.2;
          ctx.fillStyle = "#FFD34D"; ctx.beginPath(); ctx.arc(X(o.mark[0]), by, 2.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#7A4A00"; ctx.font = "bold 3.4px sans-serif"; ctx.textAlign = "center";
          ctx.fillText("!", X(o.mark[0]), by + 1.3);
        }
      }

      /* character: feet-anchored, height = 22% of room height */
      const feetX = X(g.x), feetY = Y(g.y);
      const charH = LH * 0.22;
      const img = gender === "girl" ? im.girl : im.boy;
      const natW = img.naturalWidth || 236, natH = img.naturalHeight || 684;
      const charW = charH * (natW / natH);
      // shadow
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath(); ctx.ellipse(feetX, feetY + 0.9, charW * 0.32, 0.9, 0, 0, Math.PI * 2); ctx.fill();
      // walk anim: bob + tilt + squash
      const bobPx = g.moving ? Math.abs(Math.sin(g.walkPhase)) * 1.1 : Math.sin(now / 600) * 0.25;
      const tilt = g.moving ? Math.sin(g.walkPhase) * 0.07 : 0;
      const squash = g.moving ? 1 + Math.sin(g.walkPhase * 2) * 0.03 : 1;
      ctx.save();
      ctx.translate(feetX, feetY - bobPx);
      ctx.rotate(tilt);
      ctx.scale(g.faceLeft ? -1 : 1, squash);
      ctx.drawImage(img, -charW / 2, -charH, charW, charH);
      ctx.restore();

      // emotion bubble
      const emo = g.mood < 35 ? "😰" : g.phase === 2 ? "😴" : g.mood > 75 ? "✨" : g.phase === 0 ? "📚" : "🌿";
      ctx.font = "4.5px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(emo, feetX + charW * 0.4, feetY - charH - 1.5 + Math.sin(now / 400));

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
      if ((k === "e" || k === " ") && started && G.current.near) doInteract(G.current.near.id);
    };
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [started, doInteract]);

  const canvasClick = (e: React.MouseEvent) => {
    if (!started) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    const g = G.current;
    // topmost matching object region (later entries win ties)
    let hit: Obj | null = null;
    for (const o of OBJECTS) {
      const [x1, y1, x2, y2] = o.region;
      if (px >= x1 && px <= x2 && py >= y1 && py <= y2) hit = o;
    }
    if (hit) {
      g.target = { x: clampFeet(hit.stand[0], MIN_X, MAX_X), y: clampFeet(hit.stand[1], MIN_Y, MAX_Y) };
      g.arriveObj = hit.id;
    } else {
      g.target = { x: clampFeet(px, MIN_X, MAX_X), y: clampFeet(py, MIN_Y, MAX_Y) };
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

      <div ref={wrapRef} className="relative rounded-2xl overflow-hidden border-2 border-teal-900/10 shadow-lg bg-[#2b3a42]">
        <canvas ref={canvasRef} onClick={canvasClick} className="w-full block cursor-pointer" style={{ imageRendering: "pixelated" }} />

        {phoneOpen && (
          <div className="absolute right-2 top-2 bottom-2 w-[240px] sm:w-[260px] rounded-xl border-4 border-slate-800 bg-slate-900 shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between bg-slate-800 px-2.5 py-1.5">
              <span className="text-[10px] font-bold text-slate-300">{G.current.phoneMode === "chat" ? "💬 Nhóm lớp 8A3" : G.current.phoneMode === "feed" ? "📱 Bảng tin" : "🎬 Video ngắn"}</span>
              <button onClick={closePhone} className="text-slate-400 hover:text-white"><XIcon className="w-3.5 h-3.5" /></button>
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
                  <p className="text-3xl">{["🐱", "🍜", "⚽", "🎮"][G.current.videoCount % 4]}</p>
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

        {dlg && (
          <div className="absolute left-0 right-0 bottom-0 border-t-4 border-amber-900/60 bg-[#FFF6E3]/97 backdrop-blur-sm px-3 py-2.5 flex gap-3 items-start" style={{ minHeight: "24%" }}>
            <img src={`/assets/game/char-${gender}.png`} alt="" className="h-16 w-12 object-contain object-bottom shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-extrabold text-amber-800 mb-0.5">{dlg.name}</p>
              <p className="text-[13px] sm:text-sm text-slate-800 leading-snug">{dlg.text}</p>
              {dlg.choices && dlg.choices.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {dlg.choices.map((c) => (
                    <button key={c.label} onClick={() => act(c.act)}
                      className="rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] sm:text-xs font-bold px-2.5 py-1.5 transition-colors">
                      {c.label}
                    </button>
                  ))}
                  <button onClick={closeDlg} className="rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-600 text-[11px] font-bold px-2.5 py-1.5">Để sau</button>
                </div>
              ) : (
                <button onClick={closeDlg} className="mt-1.5 text-[11px] font-bold text-teal-700 hover:underline">Tiếp tục ▸</button>
              )}
            </div>
          </div>
        )}

        {G.current.near && !dlg && !phoneOpen && (
          <button
            onClick={() => doInteract(G.current.near!.id)}
            className="absolute bottom-3 right-3 rounded-full bg-amber-400 text-amber-950 font-extrabold text-xs px-4 py-2.5 shadow-lg border-2 border-amber-600 animate-bounce"
          >
            {G.current.near.icon} {G.current.near.label}
          </button>
        )}
      </div>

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
    if (g.focus < 100) return "Học bài tại Bàn học";
    if (!g.flags.phoneStored) return "Bật 'Im lặng' rồi cất ĐT lên Kệ sách";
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
