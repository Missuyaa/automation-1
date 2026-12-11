import React from "react";
import type { ViewDirection } from "../mesh/locomotionController";
import { V4_PALETTE } from "./v4Palette";

export interface VectorShoeV4Props {
  view: ViewDirection;
  x: number;
  y: number;
  angleRad: number;
  toeAngleRad?: number;
}

const C = V4_PALETTE;

/**
 * Detailed directional blue & white sneakers matching girl-turnaround.png:
 * distinguishable heel, tongue, laces, white toe cap, blue side panels, and outsole.
 */
export const VectorShoeV4: React.FC<VectorShoeV4Props> = ({
  view,
  x,
  y,
  angleRad,
  toeAngleRad = 0,
}) => {
  const deg = (angleRad * 180) / Math.PI;
  const toeDeg = (toeAngleRad * 180) / Math.PI;

  if (view === "front") {
    return (
      <g transform={`translate(${x}, ${y}) rotate(${deg})`}>
        {/* Tongue & collar */}
        <path d="M-17,-5 C-8,-12 8,-12 17,-5 L19,10 L-19,10 Z" fill={C.shoeCream} stroke={C.outline} strokeWidth={2.6} />
        {/* Upper sneaker */}
        <path
          d="M-20,6 C-24,18 -24,25 -20,27 L20,27 C24,25 24,18 20,6 Z"
          fill={C.shoeCream}
          stroke={C.outline}
          strokeWidth={2.6}
        />
        {/* Blue side panels */}
        <path d="M-19,10 L-10,12 L-10,24 L-21,24 Z" fill={C.sweater} stroke={C.outline} strokeWidth={1.9} />
        <path d="M19,10 L10,12 L10,24 L21,24 Z" fill={C.sweater} stroke={C.outline} strokeWidth={1.9} />
        {/* Toe cap curve */}
        <path d="M-13,20 Q0,15 13,20" fill="none" stroke={C.shoeCreamShade} strokeWidth={2} strokeLinecap="round" />
        {/* Laces */}
        <line x1={-7} y1={3} x2={7} y2={3} stroke={C.outline} strokeWidth={2.2} strokeLinecap="round" />
        <line x1={-8} y1={8} x2={8} y2={8} stroke={C.outline} strokeWidth={2.2} strokeLinecap="round" />
        <line x1={-9} y1={13} x2={9} y2={13} stroke={C.outline} strokeWidth={2.2} strokeLinecap="round" />
        {/* Blue outsole */}
        <path d="M-22,24 L22,24 L21,30 C10,32 -10,32 -21,30 Z" fill={C.sweater} stroke={C.outline} strokeWidth={2.4} />
      </g>
    );
  }

  if (view === "back") {
    return (
      <g transform={`translate(${x}, ${y}) rotate(${deg})`}>
        <path d="M-19,-3 C-10,-8 10,-8 19,-3 L21,25 L-21,25 Z" fill={C.shoeCream} stroke={C.outline} strokeWidth={2.6} />
        <rect x={-14} y={6} width={28} height={15} rx={5} fill={C.sweater} stroke={C.outline} strokeWidth={2} />
        <path d="M-21,24 L21,24 L20,30 C10,32 -10,32 -20,30 Z" fill={C.sweaterDark} stroke={C.outline} strokeWidth={2.4} />
      </g>
    );
  }

  // Profile & 3/4 views
  const dir = view === "profile-left" || view === "three-quarter-left" ? -1 : 1;
  const widthScale = view === "three-quarter-right" || view === "three-quarter-left" ? 0.92 : 1.0;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${deg}) scale(${dir * widthScale}, 1)`}>
      {/* Heel & Midfoot */}
      <path
        d="M-24,-4 C-12,-7 4,-3 16,5 L18,24 L-25,24 C-27,12 -26,2 -24,-4 Z"
        fill={C.shoeCream}
        stroke={C.outline}
        strokeWidth={2.6}
      />
      {/* Tongue */}
      <path d="M2,-5 Q10,-9 14,3" fill={C.shoeCream} stroke={C.outline} strokeWidth={2.2} strokeLinecap="round" />
      {/* Blue side stripe */}
      <path d="M-12,2 L1,5 L-3,23 L-17,23 Z" fill={C.sweater} stroke={C.outline} strokeWidth={1.9} />
      {/* Laces */}
      <line x1={3} y1={2} x2={13} y2={7} stroke={C.outline} strokeWidth={2.1} strokeLinecap="round" />
      <line x1={5} y1={8} x2={15} y2={12} stroke={C.outline} strokeWidth={2.1} strokeLinecap="round" />
      {/* Heel sole */}
      <rect x={-26} y={23} width={44} height={6} rx={2} fill={C.sweater} stroke={C.outline} strokeWidth={2.3} />

      {/* Articulated Toe-Box */}
      <g transform={`translate(16, 24) rotate(${toeDeg})`}>
        <path
          d="M-2,-17 C14,-16 27,-9 29,-2 C30,2 27,3 24,3 L-2,3 Z"
          fill={C.shoeCream}
          stroke={C.outline}
          strokeWidth={2.6}
        />
        <path d="M12,-10 C18,-8 22,-4 22,2" fill="none" stroke={C.shoeCreamShade} strokeWidth={2} strokeLinecap="round" />
        <path d="M-2,-1 L28,-1 L26,5 L-2,5 Z" fill={C.sweater} stroke={C.outline} strokeWidth={2.3} />
      </g>
    </g>
  );
};
