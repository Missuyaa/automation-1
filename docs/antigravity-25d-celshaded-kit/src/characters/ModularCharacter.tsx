import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type ExpressionType = "neutral" | "shock" | "smug" | "panic";
export type StylePreset = "cel-sticker" | "brick-2d" | "chibi-sandbox";

interface ModularCharacterProps {
  x?: number;
  groundY?: number;
  scale?: number;
  expression?: ExpressionType;
  preset?: StylePreset;
  isTalking?: boolean;
}

/**
 * Karakter 2D Cel-Shaded Modular (100% Gratis, Tanpa Aset Eksternal)
 * Titik asal (0, 0) berada tepat di tengah telapak kaki agar tidak pernah tenggelam.
 */
export const ModularCharacter: React.FC<ModularCharacterProps> = ({
  x = 540,
  groundY = 1480,
  scale = 1,
  expression = "neutral",
  preset = "cel-sticker",
  isTalking = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Gerakan napas & membal ringan (squash & stretch)
  const bounce = Math.sin(frame * 0.18) * 4;
  const headTilt = Math.sin(frame * 0.1) * 3;
  const mouthOpen = isTalking ? Math.abs(Math.sin(frame * 0.65)) * 12 + 4 : 3;

  const entrySpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const isBrick = preset === "brick-2d";
  const headRadius = preset === "chibi-sandbox" ? 78 : 64;

  return (
    <g
      transform={`translate(${x}, ${groundY}) scale(${scale * entrySpring})`}
      style={{
        filter:
          "drop-shadow(0px 0px 4px #FFFFFF) drop-shadow(0px 12px 14px rgba(0,0,0,0.38))",
      }}
    >
      {/* Bayangan lantai tetap di Y = 0 */}
      <ellipse cx={0} cy={0} rx={68} ry={14} fill="rgba(15, 23, 42, 0.35)" />

      {/* Kaki Kiri & Kanan (ujung sepatu terkunci di Y = 0) */}
      <g stroke="#111827" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <rect x={-34} y={-95} width={22} height={85} rx={8} fill="#1E293B" />
        <rect x={12} y={-95} width={22} height={85} rx={8} fill="#0F172A" />
        {/* Sepatu */}
        <path d="M -42 -15 H -8 V 0 H -46 Q -48 -12 -42 -15 Z" fill="#FACC15" />
        <path d="M 8 -15 H 42 Q 48 -12 46 0 H 8 Z" fill="#CA8A04" />
      </g>

      {/* Badan + Tangan (mengikuti gerakan napas ringan) */}
      <g transform={`translate(0, ${bounce})`}>
        {/* Tangan Kiri */}
        <path
          d={
            isBrick
              ? "M -52 -205 L -78 -145 C -88 -130 -64 -120 -58 -135"
              : "M -48 -205 Q -82 -165 -68 -125"
          }
          fill="none"
          stroke="#111827"
          strokeWidth={isBrick ? 14 : 12}
          strokeLinecap="round"
        />
        {/* Tangan Kanan */}
        <path
          d={
            isBrick
              ? "M 52 -205 L 78 -145 C 88 -130 64 -120 58 -135"
              : "M 48 -205 Q 82 -165 68 -125"
          }
          fill="none"
          stroke="#111827"
          strokeWidth={isBrick ? 14 : 12}
          strokeLinecap="round"
        />

        {/* Torso / Badan */}
        {isBrick ? (
          <g stroke="#111827" strokeWidth="5">
            <polygon points="-44,-220 44,-220 56,-95 -56,-95" fill="#1E293B" />
            {/* Cel-shaded shadow & highlight */}
            <polygon points="10,-220 44,-220 56,-95 16,-95" fill="#0F172A" stroke="none" />
            <line x1="-32" y1="-208" x2="-38" y2="-115" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          </g>
        ) : (
          <g stroke="#111827" strokeWidth="5">
            <rect x={-48} y={-222} width={96} height={128} rx={28} fill="#1E293B" />
            {/* Cel-shaded hard shadow di sisi kanan */}
            <path d="M 12 -220 H 20 A 26 26 0 0 1 46 -194 V -122 A 26 26 0 0 1 20 -96 H 12 Z" fill="#0F172A" stroke="none" />
            {/* Aksen Kuning di Dada */}
            <polygon points="-16,-185 0,-200 16,-185 10,-172 -10,-172" fill="#FACC15" strokeWidth="3" />
          </g>
        )}

        {/* Kepala */}
        <g transform={`translate(0, -230) rotate(${headTilt})`}>
          {isBrick ? (
            <g stroke="#111827" strokeWidth="5">
              {/* Stud Brick di atas kepala */}
              <rect x={-22} y={-136} width={44} height={18} rx={4} fill="#FACC15" />
              {/* Kepala Silinder */}
              <rect x={-54} y={-118} width={108} height={108} rx={22} fill="#FDE047" />
              <path d="M 18 -116 H 32 A 20 20 0 0 1 52 -96 V -32 A 20 20 0 0 1 32 -12 H 18 Z" fill="#EAB308" stroke="none" />
              <line x1="-40" y1="-102" x2="-40" y2="-32" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
            </g>
          ) : (
            <g stroke="#111827" strokeWidth="5">
              {/* Bentuk Kepala Cel-Shaded */}
              <circle cx={0} cy={-64} r={headRadius} fill="#FDE68A" />
              {/* Hard Shadow di pipi kanan */}
              <path
                d={`M 18 ${-64 - headRadius + 6} A ${headRadius} ${headRadius} 0 0 1 18 ${-64 + headRadius - 6} A 48 64 0 0 0 18 ${-64 - headRadius + 6} Z`}
                fill="#FDBA74"
                stroke="none"
              />
              {/* Topi / Mahkota Aksen Kuning Khas */}
              <path
                d={`M ${-headRadius + 6} -82 Q 0 -145 ${headRadius - 6} -82 Z`}
                fill="#FACC15"
              />
              <path d={`M ${-headRadius - 4} -82 H ${headRadius + 16}`} stroke="#111827" strokeWidth="7" strokeLinecap="round" />
            </g>
          )}

          {/* Wajah & Ekspresi */}
          <g>
            {/* Mata */}
            {expression === "shock" ? (
              <>
                <circle cx={-22} cy={-66} r={14} fill="#FFFFFF" stroke="#111827" strokeWidth="4" />
                <circle cx={22} cy={-66} r={14} fill="#FFFFFF" stroke="#111827" strokeWidth="4" />
                <circle cx={-22} cy={-66} r={4} fill="#111827" />
                <circle cx={22} cy={-66} r={4} fill="#111827" />
              </>
            ) : (
              <>
                <ellipse cx={-22} cy={-66} rx={9} ry={12} fill="#111827" />
                <ellipse cx={22} cy={-66} rx={9} ry={12} fill="#111827" />
                <circle cx={-19} cy={-70} r={3.5} fill="#FFFFFF" />
                <circle cx={25} cy={-70} r={3.5} fill="#FFFFFF" />
              </>
            )}

            {/* Alis */}
            <line
              x1={-34}
              y1={expression === "smug" ? -86 : -84}
              x2={-10}
              y2={-82}
              stroke="#111827"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <line
              x1={10}
              y1={-82}
              x2={34}
              y2={expression === "smug" ? -90 : -84}
              stroke="#111827"
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* Mulut */}
            {expression === "shock" || isTalking ? (
              <ellipse
                cx={0}
                cy={-36}
                rx={12}
                ry={mouthOpen}
                fill="#991B1B"
                stroke="#111827"
                strokeWidth="4"
              />
            ) : (
              <path
                d="M -16 -38 Q 0 -24 16 -38"
                fill="none"
                stroke="#111827"
                strokeWidth="5"
                strokeLinecap="round"
              />
            )}
          </g>
        </g>
      </g>
    </g>
  );
};
