import { useState } from "react";
import MascotCharacter, { type MascotExpr } from "./MascotCharacter";

export type TimePhase = "afternoon" | "twilight" | "night" | "morning";
export type PlantStage = 0 | 1 | 2 | 3;
export type PhoneVisual = "off" | "faceup" | "facedown" | "glowing";

export interface SceneProps {
  phase: TimePhase;
  lampOn: boolean;
  mascotExpr: MascotExpr;
  plantStage: PlantStage;
  phoneVisual: PhoneVisual;
  stickers: string[];
  catVisible: boolean;
  dimmed?: boolean;
  onNotebook?: () => void;
  onPhone?: () => void;
  onPlant?: () => void;
  onLamp?: () => void;
  onBoard?: () => void;
  onBook?: () => void;
}

const STICKER_EMOJI: Record<string, string> = {
  bell: "🔕",
  heart: "🌱",
  moon: "🌙",
};

export default function CozyRoomScene(p: SceneProps) {
  const [tip, setTip] = useState<string | null>(null);
  const show = (t: string) => setTip(t);

  const skyId = `sky-${p.phase}`;
  const skyColors: Record<TimePhase, [string, string]> = {
    afternoon: ["#FFE9B8", "#FFC98B"],
    twilight: ["#B8A9E8", "#F2A7B8"],
    night: ["#1E1B4B", "#4C1D95"],
    morning: ["#BFDBFE", "#FDE68A"],
  };
  const [c1, c2] = skyColors[p.phase];

  const stars = p.phase === "night" || p.phase === "morning";

  return (
    <svg viewBox="0 0 800 450" className="w-full h-full block" role="img" aria-label="Phòng học ấm cúng">
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
        <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#FFD166" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFD166" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EFD3AC" />
          <stop offset="100%" stopColor="#DDB98C" />
        </linearGradient>
      </defs>

      {/* ===== ROOM ===== */}
      <rect x="0" y="0" width="800" height="330" fill="#FFF6E9" />
      <rect x="0" y="330" width="800" height="120" fill="url(#floorGrad)" />
      {/* floor planks */}
      {[360, 390, 420].map((y) => (
        <line key={y} x1="0" y1={y} x2="800" y2={y} stroke="#DDB98C" strokeWidth="2" opacity="0.6" />
      ))}
      {/* baseboard */}
      <rect x="0" y="322" width="800" height="10" fill="#F3E3C8" />

      {/* ===== WINDOW ===== */}
      <g>
        <rect x="70" y="55" width="190" height="185" rx="14" fill="#8D6E63" />
        <rect x="82" y="67" width="166" height="161" rx="8" fill={`url(#${skyId})`} />
        {/* sun / moon / stars */}
        {p.phase === "afternoon" && <circle cx="215" cy="105" r="26" fill="#FFF3B0" opacity="0.95" />}
        {p.phase === "twilight" && <circle cx="215" cy="110" r="20" fill="#FFE9A8" opacity="0.9" />}
        {p.phase === "night" && <circle cx="215" cy="100" r="18" fill="#FDE68A" />}
        {p.phase === "morning" && <circle cx="120" cy="95" r="22" fill="#FFF7CC" />}
        {stars &&
          [[105, 90], [140, 75], [175, 105], [195, 80], [125, 120], [160, 140]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 2 ? 2 : 1.6} fill="#FFF" opacity={0.9} />
          ))}
        {/* clouds */}
        {p.phase !== "night" && (
          <g fill="#FFFFFF" opacity="0.75">
            <ellipse cx="125" cy="150" rx="22" ry="9" />
            <ellipse cx="145" cy="145" rx="16" ry="8" />
            <ellipse cx="190" cy="170" rx="18" ry="7" opacity="0.6" />
          </g>
        )}
        {/* window cross bars */}
        <rect x="160" y="67" width="6" height="161" fill="#8D6E63" />
        <rect x="82" y="142" width="166" height="6" fill="#8D6E63" />
        {/* curtains */}
        <path d="M60 45 Q78 90 66 245 L46 245 Q58 95 42 45 Z" fill="#A8C3A0" />
        <path d="M276 45 Q258 90 270 245 L290 245 Q278 95 294 45 Z" fill="#A8C3A0" />
        <rect x="46" y="38" width="248" height="10" rx="5" fill="#8D9B6A" />
      </g>

      {/* ===== STICKER BOARD ===== */}
      <g onClick={p.onBoard} className="cursor-pointer" onMouseEnter={() => show("Bảng sticker JOMO của em")} onMouseLeave={() => setTip(null)}>
        <rect x="395" y="40" width="210" height="140" fill="transparent" />
        <rect x="430" y="55" width="140" height="105" rx="8" fill="#C89B6D" stroke="#A87B4F" strokeWidth="4" />
        <rect x="442" y="67" width="116" height="81" rx="4" fill="#F7E8C9" />
        {/* pinned stickers */}
        {p.stickers.slice(0, 8).map((s, i) => (
          <g key={i} transform={`translate(${452 + (i % 4) * 26}, ${78 + Math.floor(i / 4) * 32})`}>
            <rect x="-9" y="-9" width="18" height="18" rx="5" fill="#fff" stroke="#D8C39A" strokeWidth="1" />
            <text x="0" y="5" fontSize="10" textAnchor="middle">{STICKER_EMOJI[s] ?? "⭐"}</text>
          </g>
        ))}
        {p.stickers.length === 0 && (
          <text x="500" y="105" fontSize="10" fill="#B09B78" textAnchor="middle">Sticker sẽ xuất hiện ở đây</text>
        )}
      </g>

      {/* ===== SHELF + ENCYCLOPEDIA BOOK ===== */}
      <g onClick={p.onBook} className="cursor-pointer" onMouseEnter={() => show("Sổ tay Bách khoa FOMO")} onMouseLeave={() => setTip(null)}>
        <rect x="590" y="20" width="170" height="80" fill="transparent" />
        <rect x="600" y="78" width="160" height="10" rx="4" fill="#A87B4F" />
        <rect x="620" y="40" width="26" height="38" rx="3" fill="#7CB8A8" />
        <rect x="648" y="44" width="22" height="34" rx="3" fill="#E8A87C" />
        <rect x="672" y="36" width="30" height="42" rx="4" fill="#8B5CF6" transform="rotate(-6 687 57)" />
        <text x="687" y="55" fontSize="6.5" fill="#fff" textAnchor="middle" transform="rotate(-6 687 57)">FOMO</text>
        <text x="633" y="62" fontSize="7" fill="#fff" textAnchor="middle" opacity="0.9">Bách khoa</text>
      </g>

      {/* ===== DESK ===== */}
      <g>
        <rect x="170" y="315" width="540" height="16" rx="6" fill="#B08968" />
        <rect x="185" y="331" width="14" height="80" fill="#8D6E63" />
        <rect x="680" y="331" width="14" height="80" fill="#8D6E63" />
        {/* drawer */}
        <rect x="360" y="318" width="120" height="12" rx="4" fill="#9C7B54" />
        <circle cx="420" cy="324" r="3" fill="#6B4F35" />
      </g>

      {/* ===== RUG ===== */}
      <ellipse cx="420" cy="412" rx="240" ry="26" fill="#E8B4B8" opacity="0.55" />
      <ellipse cx="420" cy="412" rx="190" ry="19" fill="#F3C6C9" opacity="0.5" />

      {/* ===== LAMP ===== */}
      <g onClick={p.onLamp} className="cursor-pointer" onMouseEnter={() => show(p.lampOn ? "Tắt đèn bàn" : "Bật đèn bàn")} onMouseLeave={() => setTip(null)}>
        <rect x="165" y="238" width="115" height="95" fill="transparent" />
        <ellipse cx="215" cy="312" rx="18" ry="6" fill="#5B4636" />
        <rect x="212" y="270" width="6" height="44" rx="3" fill="#5B4636" />
        <path d="M200 272 L230 272 L222 246 L208 246 Z" fill="#F4A261" />
        {p.lampOn && <ellipse cx="215" cy="230" rx="90" ry="70" fill="url(#lampGlow)" />}
        {p.lampOn && <circle cx="215" cy="238" r="7" fill="#FFE9A8" />}
      </g>

      {/* ===== PLANT ===== */}
      <g onClick={p.onPlant} className="cursor-pointer" onMouseEnter={() => show("Chậu cây nhỏ của em")} onMouseLeave={() => setTip(null)}>
        <rect x="640" y="225" width="110" height="135" fill="transparent" />
        <path d="M672 312 L708 312 L702 352 L678 352 Z" fill="#C97B5A" />
        <rect x="670" y="306" width="40" height="10" rx="4" fill="#B5654A" />
        {p.plantStage === 0 && (
          <g>
            <path d="M690 306 Q688 290 690 282" stroke="#6B8E5A" strokeWidth="4" fill="none" />
            <path d="M690 292 Q678 288 676 278 Q688 280 690 292" fill="#8FBF7F" />
          </g>
        )}
        {p.plantStage === 1 && (
          <g>
            <path d="M690 306 Q686 278 690 264" stroke="#5E8B4E" strokeWidth="5" fill="none" />
            <path d="M690 292 Q674 288 672 274 Q688 278 690 292" fill="#8FBF7F" />
            <path d="M690 282 Q706 276 708 262 Q692 266 690 282" fill="#7FB069" />
            <ellipse cx="690" cy="258" rx="8" ry="12" fill="#8FBF7F" />
          </g>
        )}
        {(p.plantStage === 2 || p.plantStage === 3) && (
          <g>
            <path d="M690 306 Q684 272 690 252" stroke="#5E8B4E" strokeWidth="5" fill="none" />
            <path d="M690 292 Q672 286 670 270 Q688 274 690 292" fill="#8FBF7F" />
            <path d="M690 280 Q708 272 710 256 Q692 262 690 280" fill="#7FB069" />
            <ellipse cx="690" cy="244" rx="9" ry="14" fill="#8FBF7F" />
            {p.plantStage === 3 && (
              <g>
                {[0, 60, 120, 180, 240, 300].map((a) => (
                  <ellipse key={a} cx="690" cy="228" rx="7" ry="13" fill="#F4A7BB" transform={`rotate(${a} 690 244)`} />
                ))}
                <circle cx="690" cy="244" r="9" fill="#FFD166" />
              </g>
            )}
          </g>
        )}
      </g>

      {/* ===== NOTEBOOK ===== */}
      <g onClick={p.onNotebook} className="cursor-pointer" onMouseEnter={() => show("Cuốn vở bài tập — nhấn để học!")} onMouseLeave={() => setTip(null)}>
        <rect x="265" y="272" width="160" height="70" fill="transparent" />
        <rect x="300" y="298" width="90" height="20" rx="4" fill="#FFFDF5" stroke="#D8C39A" strokeWidth="1.5" transform="rotate(-4 345 308)" />
        <rect x="305" y="300" width="80" height="16" rx="3" fill="#FFFDF5" stroke="#D8C39A" strokeWidth="1" transform="rotate(-4 345 308)" />
        {[312, 322, 332].map((x) => (
          <line key={x} x1={x} y1="306" x2={x + 30} y2="303" stroke="#B9C7D4" strokeWidth="1.5" transform="rotate(-4 345 308)" />
        ))}
        <circle cx="352" cy="297" r="5" fill="#E8A87C" opacity="0.9" />
      </g>

      {/* ===== PHONE ON DESK ===== */}
      <g onClick={p.onPhone} className="cursor-pointer" onMouseEnter={() => show("Chiếc điện thoại")} onMouseLeave={() => setTip(null)}>
        <rect x="455" y="272" width="130" height="70" fill="transparent" />
        {p.phoneVisual === "facedown" ? (
          <g transform="rotate(8 520 308)">
            <rect x="500" y="296" width="44" height="18" rx="5" fill="#3E3A45" />
            <circle cx="544" cy="305" r="2.5" fill="#8B5CF6" opacity="0.6" />
          </g>
        ) : (
          <g>
            <rect x="498" y="290" width="48" height="24" rx="6" fill="#3E3A45" />
            <rect x="502" y="293" width="40" height="18" rx="3" fill={p.phoneVisual === "off" ? "#222" : "#7DD3FC"} />
            {p.phoneVisual === "glowing" && <circle cx="544" cy="291" r="7" fill="#F87171"><animate attributeName="opacity" values="1;0.3;1" dur="0.8s" repeatCount="indefinite" /></circle>}
            {p.phoneVisual === "glowing" && <circle cx="544" cy="291" r="3.5" fill="#fff" />}
          </g>
        )}
      </g>

      {/* ===== MASCOT ===== */}
      <MascotCharacter expr={p.mascotExpr} />

      {/* ===== CAT (epilogue reward) ===== */}
      {p.catVisible && (
        <g>
          <ellipse cx="620" cy="398" rx="34" ry="14" fill="#F5E6D3" />
          <circle cx="652" cy="386" r="13" fill="#F5E6D3" />
          <path d="M644 376 L648 366 L652 376 Z" fill="#F5E6D3" />
          <path d="M654 374 L660 365 L662 376 Z" fill="#F5E6D3" />
          <path d="M634 396 q-14 2 -12 -10" stroke="#F5E6D3" strokeWidth="5" fill="none" strokeLinecap="round" />
          <text x="650" y="388" fontSize="8" fill="#B08968" fontFamily="sans-serif">z</text>
          <text x="657" y="378" fontSize="9" fill="#B08968" fontFamily="sans-serif">z</text>
        </g>
      )}

      {/* ===== TOOLTIP ===== */}
      {tip && (
        <g>
          <rect x="400" y="12" width="200" height="26" rx="13" fill="#3E3A45" opacity="0.92" />
          <text x="500" y="29" fontSize="12" fill="#FFF6E9" textAnchor="middle" fontWeight="600">{tip}</text>
        </g>
      )}

      {/* night dim overlay */}
      {p.dimmed && <rect x="0" y="0" width="800" height="450" fill="#1E1B4B" opacity="0.35" />}
    </svg>
  );
}
