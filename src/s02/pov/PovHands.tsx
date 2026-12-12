import React from "react";

export type PovHandPose =
  | "relaxed"
  | "open-palm"
  | "pointing"
  | "touching"
  | "hold-smartphone"
  | "tap-smartphone"
  | "hold-glass"
  | "hold-paper"
  | "grip-object"
  | "waving";

export interface PovHandProps {
  pose: PovHandPose;
  side?: "left" | "right";
  x: number;
  y: number;
  angleDeg?: number;
  scale?: number;
  /** Optional prop rendered inside the hand's grip (between rear palm & front fingers!) */
  heldContent?: React.ReactNode;
  /** Whether to draw the blue sweater sleeve & ribbed cuff */
  showSleeve?: boolean;
}

const SKIN = "#F4B07A";
const SKIN_LIGHT = "#F9C498";
const SKIN_SHADOW = "#D98D57";
const NAIL = "#FCE2CE";
const SWEATER = "#0F5BB5";
const SWEATER_DARK = "#0A4085";
const OUTLINE = "#2B1B17";

/**
 * Anatomically structured first-person foreground hand with 4 curved fingers + 1 thumb,
 * knuckle contours, skin shading, fingernails, and blue sweater cuff/sleeve.
 * Supports rear-palm / front-finger layering so gripped objects sit physically inside the hand.
 */
export const PovHand: React.FC<PovHandProps> = ({
  pose,
  side = "right",
  x,
  y,
  angleDeg = 0,
  scale = 1,
  heldContent,
  showSleeve = true,
}) => {
  const flipX = side === "left" ? -1 : 1;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${angleDeg}) scale(${flipX * scale}, ${scale})`}>
      {/* Blue Sweater Sleeve & Ribbed Cuff extending off-screen */}
      {showSleeve ? (
        <g>
          <path
            d="M-54,95 L-46,24 C-46,16 46,16 46,24 L68,520 L-72,520 Z"
            fill={SWEATER}
            stroke={OUTLINE}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          <path
            d="M18,22 L46,24 L68,520 L26,520 Z"
            fill={SWEATER_DARK}
            opacity={0.45}
          />
          {/* Ribbed Cuff */}
          <path
            d="M-48,0 C-18,-8 18,-8 48,0 L50,34 C18,27 -18,27 -50,34 Z"
            fill={SWEATER_DARK}
            stroke={OUTLINE}
            strokeWidth={4}
          />
          {[-28, -10, 10, 28].map((rx, i) => (
            <line key={i} x1={rx} y1={2} x2={rx} y2={30} stroke="#072D61" strokeWidth={2.4} strokeLinecap="round" />
          ))}
        </g>
      ) : null}

      {/* Wrist Bridge */}
      <path d="M-32,4 L32,4 L29,-24 L-29,-24 Z" fill={SKIN} stroke={OUTLINE} strokeWidth={3.5} />

      {/* POSE: HOLD SMARTPHONE (rear palm behind phone, front 4 fingers + thumb gripping!) */}
      {pose === "hold-smartphone" ? (
        <g>
          {/* Rear palm behind phone */}
          <path
            d="M-38,-20 C-46,-65 -42,-128 -28,-145 L32,-145 C44,-120 42,-50 32,-18 Z"
            fill={SKIN_SHADOW}
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
          {/* Held Smartphone (un-mirrored so screen text always reads left-to-right) */}
          <g transform={`translate(-8, -175) scale(${flipX}, 1)`}>{heldContent}</g>
          {/* Front Thumb gripping left bezel */}
          <path
            d="M-34,-26 C-62,-42 -78,-78 -70,-112 C-65,-128 -44,-124 -40,-106 C-38,-88 -28,-64 -18,-48"
            fill={SKIN}
            stroke={OUTLINE}
            strokeWidth={3.8}
            strokeLinejoin="round"
          />
          <ellipse cx={-59} cy={-110} rx={6} ry={8} fill={NAIL} opacity={0.85} transform="rotate(-14 -59 -110)" />
          {/* 4 Front Fingers wrapping around right bezel */}
          {[-145, -112, -79, -48].map((fy, i) => (
            <g key={i} transform={`translate(${110 - i * 2}, ${fy})`}>
              <rect x={-16} y={-12} width={34} height={24} rx={12} fill={SKIN} stroke={OUTLINE} strokeWidth={3.4} />
              <ellipse cx={-7} cy={0} rx={4.5} ry={6.5} fill={NAIL} opacity={0.8} />
            </g>
          ))}
        </g>
      ) : null}

      {/* POSE: HOLD GLASS (rear palm behind glass, front thumb & 4 fingers wrapping glass!) */}
      {pose === "hold-glass" ? (
        <g>
          <path
            d="M-34,-20 C-42,-65 -38,-120 -20,-138 L34,-138 C44,-110 40,-50 30,-18 Z"
            fill={SKIN_SHADOW}
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
          <g transform={`translate(-6, -155) scale(${flipX}, 1)`}>{heldContent}</g>
          {/* Thumb wrapping front-left */}
          <path
            d="M-32,-32 C-58,-48 -68,-82 -52,-104 C-42,-114 -26,-102 -28,-86 C-30,-70 -20,-54 -12,-42"
            fill={SKIN}
            stroke={OUTLINE}
            strokeWidth={3.6}
          />
          {/* 4 Fingers wrapping front-right */}
          {[-124, -96, -68, -42].map((fy, i) => (
            <g key={i} transform={`translate(${54 - i * 3}, ${fy})`}>
              <rect x={-22} y={-11} width={44} height={22} rx={11} fill={SKIN} stroke={OUTLINE} strokeWidth={3.2} />
              <ellipse cx={-12} cy={0} rx={4} ry={5.5} fill={NAIL} opacity={0.8} />
            </g>
          ))}
        </g>
      ) : null}

      {/* POSE: HOLD PAPER / CARD */}
      {pose === "hold-paper" ? (
        <g>
          <path
            d="M-30,-20 C-36,-62 -28,-102 -10,-112 L28,-112 C38,-88 34,-45 26,-18 Z"
            fill={SKIN_SHADOW}
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
          <g transform={`translate(0, -140) scale(${flipX}, 1)`}>{heldContent}</g>
          {/* Thumb pressing front corner of paper */}
          <path
            d="M-24,-22 C-42,-42 -44,-78 -22,-94 C-10,-100 2,-88 -4,-72 C-10,-56 -10,-40 -4,-28"
            fill={SKIN}
            stroke={OUTLINE}
            strokeWidth={3.4}
          />
          <ellipse cx={-15} cy={-84} rx={5.5} ry={7.5} fill={NAIL} opacity={0.85} transform="rotate(15 -15 -84)" />
        </g>
      ) : null}

      {/* POSE: POINTING / TAP-SMARTPHONE / TOUCHING */}
      {pose === "pointing" || pose === "tap-smartphone" || pose === "touching" ? (
        <g>
          {/* Palm */}
          <path
            d="M-34,-18 C-40,-56 -36,-96 -16,-106 L28,-104 C40,-84 36,-44 30,-18 Z"
            fill={SKIN}
            stroke={OUTLINE}
            strokeWidth={3.6}
          />
          {/* Extended Index Finger */}
          <path
            d="M-24,-96 L-28,-192 C-28,-208 -6,-208 -5,-192 L-2,-96 Z"
            fill={SKIN}
            stroke={OUTLINE}
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          <ellipse cx={-16} cy={-194} rx={5.5} ry={7} fill={NAIL} opacity={0.85} />
          {/* Curled Middle, Ring, Pinky */}
          {[
            { x: 4, y: -96, w: 18, h: 34 },
            { x: 20, y: -92, w: 17, h: 31 },
            { x: 35, y: -86, w: 15, h: 27 },
          ].map((f, i) => (
            <rect key={i} x={f.x - f.w / 2} y={f.y} width={f.w} height={f.h} rx={f.w / 2} fill={SKIN_SHADOW} stroke={OUTLINE} strokeWidth={3} />
          ))}
          {/* Thumb tucked */}
          <path
            d="M-34,-36 C-56,-48 -58,-78 -36,-90 C-22,-94 -12,-80 -18,-66"
            fill={SKIN}
            stroke={OUTLINE}
            strokeWidth={3.4}
            strokeLinecap="round"
          />
        </g>
      ) : null}

      {/* POSE: OPEN-PALM / WAVING / RELAXED */}
      {pose === "open-palm" || pose === "waving" || pose === "relaxed" ? (
        <g>
          {/* Palm */}
          <path
            d="M-36,-18 C-44,-60 -38,-102 -12,-112 L24,-110 C42,-92 40,-48 32,-18 Z"
            fill={SKIN}
            stroke={OUTLINE}
            strokeWidth={3.6}
          />
          <path d="M-18,-56 Q4,-68 22,-50" fill="none" stroke={SKIN_SHADOW} strokeWidth={2.5} strokeLinecap="round" />
          <path d="M-14,-82 Q4,-88 20,-78" fill="none" stroke={SKIN_LIGHT} strokeWidth={2.5} opacity={0.6} strokeLinecap="round" />
          {/* Abducted Thumb */}
          <path
            d="M-35,-36 C-62,-46 -76,-78 -62,-98 C-52,-108 -36,-94 -32,-74"
            fill={SKIN}
            stroke={OUTLINE}
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          {/* 4 Anatomically Tapered Fingers */}
          <path d="M-32,-102 L-42,-176 C-43,-190 -24,-192 -22,-178 L-14,-106" fill={SKIN} stroke={OUTLINE} strokeWidth={3.3} />
          <path d="M-13,-108 L-15,-192 C-15,-206 4,-206 5,-192 L6,-108" fill={SKIN} stroke={OUTLINE} strokeWidth={3.3} />
          <path d="M7,-106 L16,-182 C18,-196 36,-194 35,-180 L25,-102" fill={SKIN} stroke={OUTLINE} strokeWidth={3.3} />
          <path d="M26,-96 L42,-158 C45,-170 60,-166 58,-154 L40,-86" fill={SKIN} stroke={OUTLINE} strokeWidth={3.3} />
        </g>
      ) : null}

      {/* POSE: GRIP-OBJECT */}
      {pose === "grip-object" ? (
        <g>
          <path d="M-34,-18 C-40,-58 -34,-98 -10,-106 L28,-104 C40,-84 36,-44 30,-18 Z" fill={SKIN_SHADOW} stroke={OUTLINE} strokeWidth={3.5} />
          <g transform={`translate(0, -125) scale(${flipX}, 1)`}>{heldContent}</g>
          <path d="M-32,-34 C-56,-48 -58,-80 -34,-92 C-20,-96 -10,-82 -18,-68" fill={SKIN} stroke={OUTLINE} strokeWidth={3.4} />
          {[-20, -2, 16, 32].map((fx, i) => (
            <rect key={i} x={fx - 8} y={-98 + i * 3} width={16} height={32} rx={8} fill={SKIN} stroke={OUTLINE} strokeWidth={3} />
          ))}
        </g>
      ) : null}
    </g>
  );
};
