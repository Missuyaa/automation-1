import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

export type CelExpression = "neutral" | "smug" | "shock" | "determined";

export interface CelShadeHeroCharacterProps {
  x?: number;
  groundY?: number;
  scale?: number;
  expression?: CelExpression;
  isTalking?: boolean;
  pointRight?: boolean;
}

const INK = "#111827";

/**
 * Karakter 2D Gaya Cel-Shaded Graphic Sticker Cutout (Preset A).
 * Outline hitam 4px tegas, pewarnaan blok 2 nada (base + hard shadow tanpa gradasi),
 * aksen syal & visor cyan mencolok, serta tepian putih stiker.
 * Titik asal (0, 0) terkunci tepat di telapak kaki agar menempel di GROUND_Y = 1480.
 */
export const CelShadeHeroCharacter: React.FC<CelShadeHeroCharacterProps> = ({
  x = 540,
  groundY = 1480,
  scale = 1.45,
  expression = "neutral",
  isTalking = false,
  pointRight = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entry = spring({ frame, fps, config: { damping: 14, stiffness: 125 } });
  const bounce = Math.sin(frame * 0.16) * 3.5;
  const headTilt = Math.sin(frame * 0.09) * 2.5;
  const scarfWave = Math.sin(frame * 0.22) * 8;
  const mouthOpen = isTalking ? Math.abs(Math.sin(frame * 0.62)) * 10 + 4 : 3;

  return (
    <g
      transform={`translate(${x}, ${groundY}) scale(${scale * entry})`}
      style={{
        filter:
          "drop-shadow(0px 0px 5px #FFFFFF) drop-shadow(0px 10px 14px rgba(0,0,0,0.38))",
      }}
    >
      {/* Bayangan lantai tetap di Y = 0 */}
      <ellipse cx={0} cy={0} rx={68} ry={13} fill="rgba(15, 23, 42, 0.36)" />

      {/* Kaki & Sepatu (terkunci tepat di Y = 0) */}
      <g stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
        <rect x={-34} y={-96} width={24} height={84} rx={8} fill="#1E293B" />
        <rect x={10} y={-96} width={24} height={84} rx={8} fill="#0F172A" />
        {/* Sepatu cel-shaded 2 nada */}
        <path d="M -46 -18 H -6 V 0 H -50 Q -52 -14 -46 -18 Z" fill="#06B6D4" />
        <path d="M -24 -18 H -6 V 0 H -24 Z" fill="#0E7490" stroke="none" />
        <path d="M 6 -18 H 46 Q 52 -14 50 0 H 6 Z" fill="#0891B2" />
      </g>

      {/* Badan + Syal + Tangan + Kepala */}
      <g transform={`translate(0, ${bounce})`}>
        {/* Ekor Syal Aksen Mencolok (bergerak dinamis) */}
        <path
          d={`M -28 -210 Q -85 ${-198 + scarfWave} -108 ${-145 + scarfWave * 1.4} L -82 ${-132 + scarfWave} Q -62 ${-175 + scarfWave * 0.5} -22 -195 Z`}
          fill="#06B6D4"
          stroke={INK}
          strokeWidth={4}
          strokeLinejoin="round"
        />

        {/* Tangan Kiri */}
        <path
          d="M -48 -206 Q -84 -164 -68 -122"
          fill="none"
          stroke={INK}
          strokeWidth={18}
          strokeLinecap="round"
        />
        <path
          d="M -48 -206 Q -84 -164 -68 -122"
          fill="none"
          stroke="#F8FAFC"
          strokeWidth={10}
          strokeLinecap="round"
        />
        <circle cx={-68} cy={-120} r={11} fill="#FDE68A" stroke={INK} strokeWidth={4} />

        {/* Tangan Kanan (bisa menunjuk ke kanan) */}
        <path
          d={pointRight ? "M 48 -206 Q 88 -195 108 -172" : "M 48 -206 Q 84 -164 68 -122"}
          fill="none"
          stroke={INK}
          strokeWidth={18}
          strokeLinecap="round"
        />
        <path
          d={pointRight ? "M 48 -206 Q 88 -195 108 -172" : "M 48 -206 Q 84 -164 68 -122"}
          fill="none"
          stroke="#CBD5E1"
          strokeWidth={10}
          strokeLinecap="round"
        />
        <circle
          cx={pointRight ? 108 : 68}
          cy={pointRight ? -172 : -120}
          r={11}
          fill="#F59E0B"
          stroke={INK}
          strokeWidth={4}
        />

        {/* Jaket Hoodie Cel-Shaded 2 Nada */}
        <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
          <rect x={-48} y={-222} width={96} height={128} rx={26} fill="#7C3AED" />
          {/* Hard shadow 2 nada tanpa gradasi */}
          <path d="M 10 -220 H 22 A 24 24 0 0 1 46 -196 V -120 A 24 24 0 0 1 22 -96 H 10 Z" fill="#5B21B6" stroke="none" />
          {/* Aksen petir cyan di dada */}
          <polygon points="-10,-190 8,-190 -2,-170 12,-170 -8,-140 -2,-162 -16,-162" fill="#22D3EE" strokeWidth={3} />
          {/* Syal leher */}
          <rect x={-42} y={-226} width={84} height={22} rx={10} fill="#06B6D4" />
        </g>

        {/* Kepala Cel-Shaded */}
        <g transform={`translate(0, -230) rotate(${headTilt})`}>
          <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
            <circle cx={0} cy={-64} r={62} fill="#FDE68A" />
            {/* Hard shadow sisi kanan wajah */}
            <path d="M 18 -122 A 60 60 0 0 1 18 -6 L 12 -6 C 30 -35 30 -92 12 -122 Z" fill="#F59E0B" opacity={0.45} stroke="none" />
          </g>

          {/* Mata Ekspresif + Alis Tegas */}
          <g>
            {[-22, 22].map((ex, i) => (
              <g key={i} transform={`translate(${ex}, -62)`}>
                <ellipse
                  cx={0}
                  cy={0}
                  rx={12}
                  ry={expression === "shock" ? 17 : 14}
                  fill="#FFFFFF"
                  stroke={INK}
                  strokeWidth={4}
                />
                <circle cx={2} cy={0} r={6.5} fill={INK} />
                <circle cx={0} cy={-3} r={2.5} fill="#FFFFFF" />
              </g>
            ))}

            {/* Alis */}
            <line
              x1={-36}
              y1={expression === "smug" || expression === "determined" ? -82 : -84}
              x2={-10}
              y2={expression === "smug" || expression === "determined" ? -78 : -84}
              stroke={INK}
              strokeWidth={5}
              strokeLinecap="round"
            />
            <line
              x1={10}
              y1={expression === "smug" || expression === "determined" ? -78 : -84}
              x2={36}
              y2={expression === "smug" || expression === "determined" ? -86 : -84}
              stroke={INK}
              strokeWidth={5}
              strokeLinecap="round"
            />

            {/* Mulut */}
            {expression === "shock" ? (
              <ellipse cx={0} cy={-30} rx={11} ry={14} fill="#991B1B" stroke={INK} strokeWidth={4} />
            ) : isTalking ? (
              <path
                d={`M -18 -34 Q 0 ${-34 + mouthOpen * 2} 18 -34 Z`}
                fill="#FFFFFF"
                stroke={INK}
                strokeWidth={4}
              />
            ) : expression === "smug" ? (
              <path d="M -14 -30 Q 4 -24 18 -36" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
            ) : (
              <path d="M -16 -32 Q 0 -22 16 -32" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
            )}
          </g>

          {/* Rambut Cel-Shaded + Visor Cyan Mencolok */}
          <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
            <path
              d="M -64 -76 C -70 -128 -16 -146 28 -134 C 66 -122 72 -84 62 -64 C 44 -86 16 -96 -14 -92 C -34 -78 -48 -74 -64 -76 Z"
              fill="#1E293B"
            />
            {/* Hard highlight blok rambut */}
            <polygon points="-32,-120 6,-126 18,-112 -22,-106" fill="#475569" stroke="none" />
            {/* Visor / Kacamata Dahi Aksen Mencolok */}
            <rect x={-52} y={-106} width={104} height={22} rx={8} fill="#22D3EE" />
            <line x1={-38} y1={-99} x2={-12} y2={-99} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
          </g>
        </g>
      </g>
    </g>
  );
};
