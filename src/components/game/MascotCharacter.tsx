export type MascotExpr =
  | "focused"
  | "tempted"
  | "anxious"
  | "sleepy"
  | "peaceful";

interface Props {
  expr: MascotExpr;
}

// Cute chibi student mascot sitting at a desk — all inline SVG.
export default function MascotCharacter({ expr }: Props) {
  const skin = "#FFDFC4";
  const hair = "#5B4636";
  const shirt = "#7CB8A8";
  const cheek = "#FFB4A2";

  return (
    <g className="mascot" style={{ transformOrigin: "400px 300px" }}>
      {/* chair back */}
      <rect x="385" y="330" width="30" height="60" rx="10" fill="#B08968" />
      <rect x="375" y="385" width="50" height="14" rx="7" fill="#8D6E63" />

      {/* body / shirt */}
      <path d="M370 335 Q370 300 400 298 Q430 300 430 335 L430 390 L370 390 Z" fill={shirt} />
      {/* collar */}
      <path d="M388 300 Q400 312 412 300 L412 306 Q400 318 388 306 Z" fill="#FFFFFF" opacity="0.85" />

      {/* head */}
      <circle cx="400" cy="255" r="52" fill={skin} />
      {/* hair — side + top */}
      <path d="M348 255 Q344 205 400 200 Q456 205 452 255 Q452 235 442 230 Q448 245 446 252 Q440 232 428 226 Q434 242 432 250 Q426 230 412 224 Q420 240 418 248 Q410 228 396 222 Q404 238 402 246 Q394 226 380 222 Q388 240 386 248 Q378 230 368 228 Q376 242 374 252 Q366 238 358 240 Q362 248 360 258 Q352 244 348 255 Z" fill={hair} />
      {/* hair buns (cat-ear-ish twin tufts) */}
      <circle cx="352" cy="212" r="10" fill={hair} />
      <circle cx="448" cy="212" r="10" fill={hair} />
      <circle cx="352" cy="212" r="4" fill="#FF8FA3" opacity="0.7" />
      <circle cx="448" cy="212" r="4" fill="#FF8FA3" opacity="0.7" />

      {/* ears */}
      <circle cx="352" cy="262" r="7" fill={skin} />
      <circle cx="448" cy="262" r="7" fill={skin} />

      {/* blush */}
      <ellipse cx="372" cy="272" rx="7" ry="4" fill={cheek} opacity="0.8" />
      <ellipse cx="428" cy="272" rx="7" ry="4" fill={cheek} opacity="0.8" />

      {/* ===== FACES ===== */}
      {expr === "focused" && (
        <g>
          {/* happy closed arc eyes */}
          <path d="M372 252 Q380 244 388 252" stroke="#3E2F23" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M412 252 Q420 244 428 252" stroke="#3E2F23" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          {/* open smile */}
          <path d="M388 278 Q400 290 412 278" stroke="#3E2F23" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          {/* pencil in hand */}
          <g transform="rotate(20 430 340)">
            <rect x="424" y="320" width="10" height="60" rx="4" fill="#F4A261" />
            <path d="M424 380 L434 380 L429 392 Z" fill="#F8EDE3" />
            <path d="M426 388 L432 388 L429 392 Z" fill="#3E2F23" />
          </g>
          {/* sparkle */}
          <path d="M455 235 l3 6 6 3 -6 3 -3 6 -3 -6 -6 -3 6 -3 Z" fill="#FFD166" />
        </g>
      )}

      {expr === "tempted" && (
        <g>
          {/* eyes looking right (toward phone) */}
          <circle cx="382" cy="250" r="5" fill="#3E2F23" />
          <circle cx="418" cy="250" r="5" fill="#3E2F23" />
          <circle cx="383.5" cy="248.5" r="1.6" fill="#fff" />
          <circle cx="419.5" cy="248.5" r="1.6" fill="#fff" />
          {/* small sweat drop */}
          <path d="M455 232 Q460 242 455 246 Q450 242 455 232" fill="#7DD3FC" />
          {/* nervous flat mouth */}
          <path d="M392 282 Q400 278 408 282" stroke="#3E2F23" strokeWidth="3" fill="none" strokeLinecap="round" />
          {/* hand reaching toward phone */}
          <rect x="432" y="330" width="26" height="12" rx="6" fill={skin} transform="rotate(-15 445 336)" />
        </g>
      )}

      {expr === "anxious" && (
        <g>
          {/* worried eyes */}
          <circle cx="382" cy="252" r="5.5" fill="#3E2F23" />
          <circle cx="418" cy="252" r="5.5" fill="#3E2F23" />
          <circle cx="384" cy="250" r="1.8" fill="#fff" />
          <circle cx="420" cy="250" r="1.8" fill="#fff" />
          {/* wavy frown */}
          <path d="M388 284 Q394 279 400 284 Q406 289 412 284" stroke="#3E2F23" strokeWidth="3" fill="none" strokeLinecap="round" />
          {/* worry lines above head */}
          <path d="M368 218 q4 -5 8 0" stroke="#8B5CF6" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M424 218 q4 -5 8 0" stroke="#8B5CF6" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </g>
      )}

      {expr === "sleepy" && (
        <g>
          {/* droopy closed eyes */}
          <path d="M372 252 Q380 258 388 252" stroke="#3E2F23" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M412 252 Q420 258 428 252" stroke="#3E2F23" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          {/* tiny open mouth */}
          <ellipse cx="400" cy="282" rx="4" ry="5" fill="#3E2F23" opacity="0.7" />
          {/* Zzz */}
          <g fill="#8B5CF6" fontWeight="bold" fontFamily="sans-serif">
            <text x="448" y="215" fontSize="16" opacity="0.9">z</text>
            <text x="458" y="202" fontSize="20" opacity="0.7">Z</text>
            <text x="472" y="186" fontSize="24" opacity="0.5">Z</text>
          </g>
        </g>
      )}

      {expr === "peaceful" && (
        <g>
          {/* sparkling closed eyes */}
          <path d="M370 250 Q380 240 390 250" stroke="#3E2F23" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M410 250 Q420 240 430 250" stroke="#3E2F23" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          {/* big JOMO smile */}
          <path d="M386 276 Q400 292 414 276" stroke="#3E2F23" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          {/* sparkles */}
          <path d="M352 232 l2.5 5 5 2.5 -5 2.5 -2.5 5 -2.5 -5 -5 -2.5 5 -2.5 Z" fill="#FFD166" />
          <path d="M452 240 l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2 Z" fill="#7DD3FC" />
          {/* halo-ish leaf */}
          <path d="M400 190 q10 -12 20 0 q-10 6 -20 0" fill="#86EFAC" />
        </g>
      )}

      {/* arms resting on desk */}
      <rect x="362" y="330" width="30" height="12" rx="6" fill={skin} />
      <rect x="408" y="330" width="30" height="12" rx="6" fill={skin} />
    </g>
  );
}
