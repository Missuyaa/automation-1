import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

export type SandboxExpression = "neutral" | "happy" | "shock" | "hype";

export interface GrowtopiaSandboxCharacterProps {
  x?: number;
  groundY?: number;
  scale?: number;
  expression?: SandboxExpression;
  isTalking?: boolean;
  jump?: boolean;
}

const INK = "#111827";

/**
 * Karakter 2D Gaya Growtopia Sandbox Avatar (Preset C).
 * Proporsi kepala dominan (~55% tinggi), mata besar ekspresif, dan item ikonik Mahkota Emas + Sayap Pixel.
 * Titik asal (0, 0) terkunci tepat di telapak kaki agar menempel di GROUND_Y = 1480.
 */
export const GrowtopiaSandboxCharacter: React.FC<GrowtopiaSandboxCharacterProps> = ({
  x = 540,
  groundY = 1480,
  scale = 1.45,
  expression = "neutral",
  isTalking = false,
  jump = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entry = spring({ frame, fps, config: { damping: 12, stiffness: 140 } });
  const bounce = jump ? -Math.abs(Math.sin(frame * 0.22)) * 18 : Math.sin(frame * 0.18) * 3.5;
  const wingFlap = Math.sin(frame * 0.35) * 10;
  const headTilt = Math.sin(frame * 0.1) * 3;
  const mouthOpen = isTalking ? Math.abs(Math.sin(frame * 0.65)) * 11 + 4 : 3;

  return (
    <g
      transform={`translate(${x}, ${groundY}) scale(${scale * entry})`}
      style={{
        filter: "drop-shadow(0px 0px 4px #FFFFFF) drop-shadow(0px 10px 14px rgba(0,0,0,0.35))",
      }}
    >
      {/* Bayangan lantai tetap di Y = 0 */}
      <ellipse cx={0} cy={0} rx={64} ry={13} fill="rgba(15, 23, 42, 0.36)" />

      {/* Kaki mungil sandbox (terkunci tepat di Y = 0) */}
      <g stroke={INK} strokeWidth={4.5} strokeLinejoin="round">
        <rect x={-30} y={-56} width={22} height={46} rx={8} fill="#1E293B" />
        <rect x={8} y={-56} width={22} height={46} rx={8} fill="#0F172A" />
        {/* Sepatu kotak-bulat sandbox */}
        <rect x={-38} y={-18} width={34} height={18} rx={7} fill="#0EA5E9" />
        <rect x={4} y={-18} width={34} height={18} rx={7} fill="#0284C7" />
      </g>

      {/* Badan + Sayap + Kepala Dominan */}
      <g transform={`translate(0, ${bounce})`}>
        {/* Item Ikonik 1: Sayap Pixel Sandbox di punggung */}
        <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
          <g transform={`translate(-34, -108) rotate(${-wingFlap})`}>
            <polygon points="0,0 -48,-36 -56,-10 -34,4 -46,16 -12,18" fill="#E0F2FE" />
            <polygon points="-8,4 -40,-18 -26,8" fill="#7DD3FC" stroke="none" />
          </g>
          <g transform={`translate(34, -108) rotate(${wingFlap})`}>
            <polygon points="0,0 48,-36 56,-10 34,4 46,16 12,18" fill="#BAE6FD" />
            <polygon points="8,4 40,-18 26,8" fill="#38BDF8" stroke="none" />
          </g>
        </g>

        {/* Tangan mungil */}
        <g stroke={INK} strokeWidth={4.5} strokeLinecap="round">
          <path d="M -36 -116 Q -62 -92 -52 -66" fill="none" strokeWidth={16} />
          <path d="M -36 -116 Q -62 -92 -52 -66" fill="none" stroke="#FBBF24" strokeWidth={8} />
          <path d="M 36 -116 Q 62 -92 52 -66" fill="none" strokeWidth={16} />
          <path d="M 36 -116 Q 62 -92 52 -66" fill="none" stroke="#F59E0B" strokeWidth={8} />
        </g>

        {/* Badan mungil (~45% proporsi bawah) */}
        <g stroke={INK} strokeWidth={4.5} strokeLinejoin="round">
          <rect x={-38} y={-132} width={76} height={80} rx={20} fill="#10B981" />
          {/* Hard shadow cel-shaded */}
          <path d="M 10 -130 H 20 A 18 18 0 0 1 36 -112 V -72 A 18 18 0 0 1 20 -54 H 10 Z" fill="#047857" stroke="none" />
          {/* Syal / kerah khas */}
          <rect x={-32} y={-132} width={64} height={18} rx={8} fill="#F59E0B" />
        </g>

        {/* Kepala Dominan (~55% tinggi total!) */}
        <g transform={`translate(0, -138) rotate(${headTilt})`}>
          {/* Bentuk kepala kotak-membulat ala sandbox 2D */}
          <g stroke={INK} strokeWidth={4.5} strokeLinejoin="round">
            <rect x={-76} y={-152} width={152} height={148} rx={36} fill="#FDE68A" />
            {/* Hard shadow kanan */}
            <path d="M 28 -150 H 42 A 34 34 0 0 1 74 -116 V -38 A 34 34 0 0 1 42 -6 H 28 Z" fill="#F59E0B" opacity={0.35} stroke="none" />
          </g>

          {/* Rambut Pixel-Step Biru Cyan */}
          <g stroke={INK} strokeWidth={4.5} strokeLinejoin="round">
            <path
              d="M -78 -98 L -78 -142 L -46 -166 L -12 -152 L 22 -170 L 56 -148 L 78 -134 L 78 -96 L 52 -112 L 16 -104 L -16 -116 L -50 -104 Z"
              fill="#0EA5E9"
            />
            <polygon points="-42,-158 -14,-146 18,-160 -10,-136" fill="#7DD3FC" stroke="none" />
          </g>

          {/* Item Ikonik 2: Mahkota Emas di puncak kepala */}
          <g transform="translate(0, -162)" stroke={INK} strokeWidth={4} strokeLinejoin="round">
            <polygon points="-40,0 -48,-40 -20,-18 0,-48 20,-18 48,-40 40,0" fill="#FACC15" />
            <circle cx={0} cy={-14} r={6} fill="#EF4444" strokeWidth={3} />
          </g>

          {/* Mata Besar Ekspresif Sandbox */}
          <g>
            {[-32, 32].map((ex, i) => (
              <g key={i} transform={`translate(${ex}, -64)`}>
                <rect
                  x={-20}
                  y={expression === "shock" ? -26 : -22}
                  width={40}
                  height={expression === "shock" ? 52 : 44}
                  rx={12}
                  fill="#FFFFFF"
                  stroke={INK}
                  strokeWidth={4.5}
                />
                <rect x={-10} y={-12} width={20} height={24} rx={6} fill={INK} />
                <rect x={-7} y={-10} width={8} height={8} rx={2} fill="#FFFFFF" />
              </g>
            ))}

            {/* Pipi merona */}
            <rect x={-62} y={-34} width={18} height={10} rx={4} fill="#F472B6" opacity={0.5} />
            <rect x={44} y={-34} width={18} height={10} rx={4} fill="#F472B6" opacity={0.5} />

            {/* Mulut ekspresif */}
            {expression === "shock" ? (
              <rect x={-14} y={-28} width={28} height={22} rx={8} fill="#991B1B" stroke={INK} strokeWidth={4} />
            ) : expression === "happy" || expression === "hype" || isTalking ? (
              <path
                d={`M -22 -28 Q 0 ${-28 + mouthOpen * 2.1} 22 -28 Z`}
                fill="#FFFFFF"
                stroke={INK}
                strokeWidth={4}
              />
            ) : (
              <path d="M -16 -24 Q 0 -16 16 -24" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
            )}
          </g>
        </g>
      </g>
    </g>
  );
};
