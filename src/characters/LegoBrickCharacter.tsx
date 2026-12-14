import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type BrickExpression = "neutral" | "happy" | "shock" | "smug";

export interface LegoBrickCharacterProps {
  x?: number;
  groundY?: number;
  scale?: number;
  expression?: BrickExpression;
  isTalking?: boolean;
  waveArm?: boolean;
}

const INK = "#111827";

/**
 * Karakter 2D Gaya Lego Minifigure Cutout (Preset B - Tanpa 3D Penuh).
 * Titik asal (0, 0) terkunci tepat di telapak kaki agar menempel di GROUND_Y = 1480.
 */
export const LegoBrickCharacter: React.FC<LegoBrickCharacterProps> = ({
  x = 540,
  groundY = 1480,
  scale = 1.45,
  expression = "neutral",
  isTalking = false,
  waveArm = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entry = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
  const bounce = Math.sin(frame * 0.16) * 3;
  const headTilt = Math.sin(frame * 0.08) * 2.5;
  const armWaveDeg = waveArm ? Math.sin(frame * 0.25) * 24 - 18 : Math.sin(frame * 0.12) * 4;
  const mouthOpen = isTalking ? Math.abs(Math.sin(frame * 0.6)) * 10 + 4 : 3;

  return (
    <g
      transform={`translate(${x}, ${groundY}) scale(${scale * entry})`}
      style={{
        filter: "drop-shadow(0px 0px 4px #FFFFFF) drop-shadow(0px 10px 14px rgba(0,0,0,0.35))",
      }}
    >
      {/* Bayangan lantai tetap di Y = 0 */}
      <ellipse cx={0} cy={0} rx={68} ry={13} fill="rgba(15, 23, 42, 0.36)" />

      {/* Kaki Brick (terkunci tepat di Y = 0) */}
      <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
        {/* Pinggul brick */}
        <rect x={-44} y={-96} width={88} height={22} rx={3} fill="#1E3A8A" />
        {/* Kaki kiri & kanan */}
        <rect x={-42} y={-74} width={36} height={74} rx={3} fill="#2563EB" />
        <rect x={6} y={-74} width={36} height={74} rx={3} fill="#1D4ED8" />
        {/* Hard shadow plastik di sisi kanan kaki */}
        <rect x={28} y={-72} width={12} height={70} fill="#1E40AF" stroke="none" />
        {/* Highlight kilau plastik tajam */}
        <line x1={-34} y1={-66} x2={-34} y2={-14} stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" />
        <line x1={14} y1={-66} x2={14} y2={-14} stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" />
      </g>

      {/* Badan + Tangan Penjepit C-Claw (mengikuti napas) */}
      <g transform={`translate(0, ${bounce})`}>
        {/* Tangan Kiri + Penjepit C-Claw */}
        <g transform={`translate(-52, -200) rotate(${Math.sin(frame * 0.1) * 5})`}>
          <path d="M 0 0 L -24 58" stroke={INK} strokeWidth={24} strokeLinecap="round" />
          <path d="M 0 0 L -24 58" stroke="#DC2626" strokeWidth={16} strokeLinecap="round" />
          <line x1={-4} y1={8} x2={-18} y2={42} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
          {/* C-Claw kiri */}
          <path
            d="M -32 58 A 14 14 0 1 0 -14 78"
            fill="none"
            stroke={INK}
            strokeWidth={14}
            strokeLinecap="round"
          />
          <path
            d="M -32 58 A 14 14 0 1 0 -14 78"
            fill="none"
            stroke="#FDE047"
            strokeWidth={7}
            strokeLinecap="round"
          />
        </g>

        {/* Tangan Kanan + Penjepit C-Claw */}
        <g transform={`translate(52, -200) rotate(${armWaveDeg})`}>
          <path d="M 0 0 L 24 58" stroke={INK} strokeWidth={24} strokeLinecap="round" />
          <path d="M 0 0 L 24 58" stroke="#B91C1C" strokeWidth={16} strokeLinecap="round" />
          {/* C-Claw kanan */}
          <path
            d="M 32 58 A 14 14 0 1 1 14 78"
            fill="none"
            stroke={INK}
            strokeWidth={14}
            strokeLinecap="round"
          />
          <path
            d="M 32 58 A 14 14 0 1 1 14 78"
            fill="none"
            stroke="#FACC15"
            strokeWidth={7}
            strokeLinecap="round"
          />
        </g>

        {/* Torso Trapesium Brick */}
        <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
          <polygon points="-44,-218 44,-218 56,-96 -56,-96" fill="#EF4444" />
          {/* Hard shadow kanan (cel-shaded 2 nada) */}
          <polygon points="14,-216 42,-216 54,-98 20,-98" fill="#B91C1C" stroke="none" />
          {/* Emblem garis balok kuning */}
          <rect x={-26} y={-174} width={52} height={24} rx={4} fill="#FACC15" />
          {/* Highlight kilau plastik tajam */}
          <line x1={-34} y1={-206} x2={-42} y2={-112} stroke="#FFFFFF" strokeWidth={4.5} strokeLinecap="round" />
        </g>

        {/* Leher silinder pendek */}
        <rect x={-16} y={-232} width={32} height={16} fill="#EAB308" stroke={INK} strokeWidth={4} />

        {/* Kepala Silinder dengan Stud di Atas */}
        <g transform={`translate(0, -230) rotate(${headTilt})`}>
          <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
            {/* Stud atas */}
            <rect x={-24} y={-136} width={48} height={20} rx={4} fill="#FACC15" />
            <rect x={6} y={-134} width={16} height={16} fill="#CA8A04" stroke="none" />
            <line x1={-18} y1={-130} x2={-18} y2={-122} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />

            {/* Kepala silinder membulat */}
            <rect x={-56} y={-116} width={112} height={112} rx={24} fill="#FDE047" />
            {/* Hard shadow plastik di sisi kanan */}
            <path d="M 18 -114 H 34 A 22 22 0 0 1 54 -94 V -26 A 22 22 0 0 1 34 -6 H 18 Z" fill="#EAB308" stroke="none" />
            {/* Kilau plastik tajam di sisi kiri atas */}
            <line x1={-40} y1={-100} x2={-40} y2={-30} stroke="#FFFFFF" strokeWidth={5.5} strokeLinecap="round" />
          </g>

          {/* Wajah Cetak Sederhana (Printed Face) */}
          <g>
            {/* Mata titik hitam + kilau putih kecil */}
            <circle cx={-20} cy={-66} r={7.5} fill={INK} />
            <circle cx={-22} cy={-69} r={2.5} fill="#FFFFFF" />
            <circle cx={20} cy={-66} r={7.5} fill={INK} />
            <circle cx={18} cy={-69} r={2.5} fill="#FFFFFF" />

            {/* Alis cetak */}
            {expression === "shock" && (
              <>
                <path d="M -30 -84 Q -20 -92 -10 -84" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
                <path d="M 10 -84 Q 20 -92 30 -84" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
              </>
            )}
            {expression === "smug" && (
              <>
                <line x1={-30} y1={-80} x2={-10} y2={-76} stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
                <line x1={10} y1={-82} x2={30} y2={-86} stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
              </>
            )}

            {/* Mulut cetak sederhana */}
            {expression === "shock" ? (
              <ellipse cx={0} cy={-36} rx={11} ry={interpolate(mouthOpen, [3, 14], [10, 15])} fill="#7F1D1D" stroke={INK} strokeWidth={4} />
            ) : expression === "happy" || isTalking ? (
              <path
                d={`M -22 -42 Q 0 ${-42 + mouthOpen * 2.2} 22 -42 Z`}
                fill="#FFFFFF"
                stroke={INK}
                strokeWidth={4}
                strokeLinejoin="round"
              />
            ) : (
              <path d="M -18 -38 Q 0 -28 18 -38" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
            )}
          </g>
        </g>
      </g>
    </g>
  );
};
