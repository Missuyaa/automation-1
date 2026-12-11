import React from "react";
import { V4_PALETTE } from "./v4Palette";

export type V4HandPose =
  | "relaxed"
  | "open-palm"
  | "wave"
  | "point"
  | "fist"
  | "hold-smartphone"
  | "hold-object";

export interface VectorHandV4Props {
  pose: V4HandPose;
  side: "L" | "R";
  x: number;
  y: number;
  angleRad: number;
  scale?: number;
}

const C = V4_PALETTE;

/**
 * High-detail anatomical vector hand with 4 tapered fingers + 1 thumb,
 * natural knuckle curvature, and finger overlap.
 */
export const VectorHandV4: React.FC<VectorHandV4Props> = ({
  pose,
  side,
  x,
  y,
  angleRad,
  scale = 1,
}) => {
  const deg = (angleRad * 180) / Math.PI - 90;
  const flip = side === "L" ? -1 : 1;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${deg}) scale(${flip * scale}, ${scale})`}>
      {pose === "relaxed" ? (
        <g>
          {/* Palm */}
          <path
            d="M-10,0 L10,0 C12,10 13,20 9,26 C4,29 -5,29 -9,26 C-12,20 -11,10 -10,0 Z"
            fill={C.skin}
            stroke={C.outline}
            strokeWidth={2.4}
          />
          {/* Tapered 4 fingers */}
          <path d="M-9,23 C-10,33 -8,38 -5.5,38 C-3.5,38 -3,32 -3.5,24" fill={C.skin} stroke={C.outline} strokeWidth={2.1} strokeLinecap="round" />
          <path d="M-3.5,24 C-3.5,36 -1.5,41 1,41 C3,41 3.5,35 3,24" fill={C.skin} stroke={C.outline} strokeWidth={2.1} strokeLinecap="round" />
          <path d="M3,24 C3.5,35 5.5,39 7.8,39 C9.8,38.5 9.5,32 8.5,23" fill={C.skin} stroke={C.outline} strokeWidth={2.1} strokeLinecap="round" />
          <path d="M8,21 C10,30 11.5,34 13.5,33.5 C15,32.5 14,26 11.5,18" fill={C.skinShadow} stroke={C.outline} strokeWidth={2} strokeLinecap="round" />
          {/* Thumb */}
          <path
            d="M-9.5,5 C-15,9 -17,17 -13,22 C-10.5,24 -8,21 -7.5,14"
            fill={C.skin}
            stroke={C.outline}
            strokeWidth={2.3}
            strokeLinecap="round"
          />
        </g>
      ) : null}

      {pose === "open-palm" || pose === "wave" ? (
        <g>
          {/* Palm */}
          <path
            d="M-10.5,0 L10.5,0 C13,10 14,21 9,26 C3,28 -4,28 -10,25 C-13,20 -12,10 -10.5,0 Z"
            fill={C.skin}
            stroke={C.outline}
            strokeWidth={2.4}
          />
          {/* Palm crease */}
          <path d="M-6,15 Q1,13 7,17" fill="none" stroke={C.skinShadow} strokeWidth={1.6} strokeLinecap="round" />
          {/* Abducted Thumb */}
          <path
            d="M-10,9 C-18,10 -22,17 -19,22 C-16.5,25 -12,21 -9.5,16"
            fill={C.skin}
            stroke={C.outline}
            strokeWidth={2.3}
            strokeLinejoin="round"
          />
          {/* 4 Spread Tapered Fingers */}
          <path d="M-10,23 L-13.5,41 C-13.5,45 -9,45 -8,41 L-5.5,25" fill={C.skin} stroke={C.outline} strokeWidth={2.1} />
          <path d="M-4.5,25 L-4.5,45 C-4.5,49 0.5,49 1,45 L2,25" fill={C.skin} stroke={C.outline} strokeWidth={2.1} />
          <path d="M2.5,25 L5,43 C5.5,47 9.5,46 9.5,42 L8,24" fill={C.skin} stroke={C.outline} strokeWidth={2.1} />
          <path d="M8.5,22 L13.5,36 C14.5,39 18,38 17.5,34 L12,19" fill={C.skin} stroke={C.outline} strokeWidth={2.1} />
        </g>
      ) : null}

      {pose === "point" ? (
        <g>
          <path d="M-10,0 L10,0 C12,10 12,18 9,20 L-10,20 Z" fill={C.skin} stroke={C.outline} strokeWidth={2.4} />
          {/* Extended Index Finger */}
          <path d="M-9.5,18 L-9.5,43 C-9.5,47 -3.5,47 -3.5,43 L-3,18" fill={C.skin} stroke={C.outline} strokeWidth={2.2} />
          {/* Curled Middle, Ring, Pinky */}
          <rect x={-2.5} y={14} width={5.5} height={10} rx={2.7} fill={C.skinShadow} stroke={C.outline} strokeWidth={2} />
          <rect x={3} y={14} width={5} height={9} rx={2.5} fill={C.skinShadow} stroke={C.outline} strokeWidth={2} />
          <rect x={8} y={13} width={4.5} height={8} rx={2.2} fill={C.skinShadow} stroke={C.outline} strokeWidth={2} />
          {/* Thumb */}
          <path d="M-10,7 C-15,11 -13,18 -6,18" fill={C.skin} stroke={C.outline} strokeWidth={2.2} strokeLinecap="round" />
        </g>
      ) : null}

      {pose === "fist" ? (
        <g>
          <rect x={-12} y={0} width={24} height={22} rx={8} fill={C.skin} stroke={C.outline} strokeWidth={2.4} />
          <path d="M-9,13 Q-6,18 -3,13 M-3,13 Q0,18 3,13 M3,13 Q6,18 9,13" fill="none" stroke={C.outline} strokeWidth={2} strokeLinecap="round" />
          <path d="M-11,8 C-5,14 3,13 7,10" fill={C.skinShadow} stroke={C.outline} strokeWidth={2.2} strokeLinecap="round" />
        </g>
      ) : null}

      {pose === "hold-smartphone" ? (
        <g>
          {/* Smartphone angled naturally in palm */}
          <g transform="translate(-14, 12) rotate(-14)">
            <rect x={-17} y={-28} width={34} height={62} rx={7} fill="#232A3B" stroke={C.outline} strokeWidth={2.6} />
            <rect x={-13} y={-22} width={26} height={48} rx={4} fill="#CFE9FF" />
            <circle cx={0} cy={-4} r={6.5} fill="#E53935" />
            <path d="M-9,14 L-4,8 L2,16 L7,6 L11,14" fill="none" stroke="#0F5BB5" strokeWidth={2.2} strokeLinecap="round" />
          </g>
          {/* Palm behind phone edge + 4 fingers wrapping front edge + thumb */}
          <path d="M-9,0 L9,0 L11,20 L-9,20 Z" fill={C.skin} stroke={C.outline} strokeWidth={2.4} />
          {[4, 10, 16, 22].map((fy, i) => (
            <rect key={i} x={2} y={fy} width={10 - i * 0.5} height={5} rx={2.5} fill={C.skin} stroke={C.outline} strokeWidth={1.8} />
          ))}
          <path d="M-9,7 C-16,11 -16,18 -10,20" fill={C.skin} stroke={C.outline} strokeWidth={2.2} strokeLinecap="round" />
        </g>
      ) : null}

      {pose === "hold-object" ? (
        <g>
          <path d="M-10,0 L10,0 L12,19 L-10,19 Z" fill={C.skin} stroke={C.outline} strokeWidth={2.4} />
          <path d="M-9.5,6 C-16,13 -14,20 -8,20" fill={C.skin} stroke={C.outline} strokeWidth={2.2} />
          {[-6, -0.5, 5, 10].map((fx, i) => (
            <rect key={i} x={fx} y={14} width={5} height={10 - i * 0.6} rx={2.5} fill={C.skin} stroke={C.outline} strokeWidth={1.9} />
          ))}
        </g>
      ) : null}
    </g>
  );
};
