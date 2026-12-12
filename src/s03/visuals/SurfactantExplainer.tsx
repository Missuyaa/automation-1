import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const OUTLINE = "#1E293B";
const HEAD_BLUE = "#0284C7";
const HEAD_LIGHT = "#38BDF8";
const TAIL_GREEN = "#16A34A";
const TAIL_LIGHT = "#4ADE80";
const OIL_GOLD = "#FACC15";
const OIL_DARK = "#CA8A04";

export type SurfactantStage = "s6_mix" | "s7_macro" | "s8_rinse";

/**
 * Full-frame 2D cel-shaded aqua surfactant explanation for S03E02 (s6 -> s7 -> s8).
 * Replaces the dark blue grid and white card with a continuous aqua water world:
 * sponge & oil stains -> two-glass dispersion -> macro head/tail direction -> final rinse sweep.
 */
export const SurfactantExplainer: React.FC<{
  stage: SurfactantStage;
  sceneDurationFrames: number;
}> = ({ stage, sceneDurationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const p = Math.min(1, frame / Math.max(1, sceneDurationFrames));

  return (
    <AbsoluteFill style={{ backgroundColor: "#7DD3FC", overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="aquaCelBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="48%" stopColor="#7DD3FC" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <marker id="arrowBlue" markerWidth="10" markerHeight="10" refX="7" refY="5" orient="auto">
            <path d="M0,1 L8,5 L0,9 Z" fill="#0369A1" />
          </marker>
          <marker id="arrowGreen" markerWidth="10" markerHeight="10" refX="7" refY="5" orient="auto">
            <path d="M0,1 L8,5 L0,9 Z" fill="#15803D" />
          </marker>
          <marker id="arrowFlow" markerWidth="12" markerHeight="12" refX="8" refY="6" orient="auto">
            <path d="M0,1 L10,6 L0,11 Z" fill="#0284C7" />
          </marker>
        </defs>

        {/* Cel-shaded Aqua Water Backdrop */}
        <rect width={1080} height={1920} fill="url(#aquaCelBg)" />
        {/* Soft Cel-Shaded Water Waves & Ambient Bubbles */}
        <path
          d={`M0,420 Q270,${390 + Math.sin(t * 1.4) * 14} 540,420 T1080,420 L1080,1920 L0,1920 Z`}
          fill="#67C9F7"
          opacity={0.45}
        />
        <path
          d={`M0,1080 Q270,${1050 + Math.cos(t * 1.2) * 16} 540,1080 T1080,1080 L1080,1920 L0,1920 Z`}
          fill="#2EB8F0"
          opacity={0.35}
        />
        {[
          [115, 350, 22],
          [940, 440, 28],
          [150, 1280, 18],
          [920, 1340, 24],
          [85, 860, 14],
          [990, 910, 16],
        ].map(([bx, by, br], i) => (
          <circle
            key={i}
            cx={bx}
            cy={by - ((t * 28 + i * 35) % 90)}
            r={br}
            fill="#E0F2FE"
            opacity={0.55}
            stroke="#BAE6FD"
            strokeWidth={2}
          />
        ))}

        {/* =============================================================
            SCENE 6 (22.84s - 31.30s): Sponge & Oil -> Two Glasses -> Dispersion
            ============================================================= */}
        {stage === "s6_mix" && (() => {
          const soapDropP = interpolate(t, [3.4, 4.6], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const disperseP = interpolate(t, [4.5, 7.6], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const spongeSwipeX = interpolate(t, [0, 2.2], [-120, 120], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const camZoom = interpolate(p, [0.82, 1], [1, 1.07], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          return (
            <g transform={`translate(540, 920) scale(${camZoom}) translate(-540, -920)`}>
              {/* Top Strip: Sponge & Oil Stain Context (0s..8.4s) */}
              <g transform="translate(540, 395)">
                <rect x={-420} y={-110} width={840} height={210} rx={36} fill="#E0F2FE" stroke="#0284C7" strokeWidth={4} />
                <text x={0} y={-58} textAnchor="middle" fontSize={32} fontWeight={900} fill="#0F172A" fontFamily="sans-serif">
                  Spons + Sabun Mengangkat Noda Minyak
                </text>
                {/* Oily plate strip */}
                <rect x={-320} y={-20} width={640} height={74} rx={32} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={3.5} />
                <ellipse cx={-120} cy={17} rx={78} ry={20} fill={OIL_GOLD} opacity={1 - disperseP * 0.65} />
                <ellipse cx={95} cy={17} rx={68} ry={18} fill={OIL_GOLD} opacity={1 - disperseP * 0.7} />
                {/* Animated Sponge */}
                <g transform={`translate(${spongeSwipeX}, 4)`}>
                  <rect x={-52} y={-24} width={104} height={46} rx={12} fill="#FDE047" stroke={OUTLINE} strokeWidth={3.5} />
                  <rect x={-52} y={8} width={104} height={14} rx={5} fill="#16A34A" />
                </g>
              </g>

              {/* Main Area: Two Large Cel-Shaded Glasses Side by Side */}
              {/* LEFT GLASS: Air + Minyak (Terpisah) */}
              <g transform="translate(290, 965)">
                <polygon
                  points="-165,-290 165,-290 135,280 -135,280"
                  fill="rgba(255,255,255,0.68)"
                  stroke={OUTLINE}
                  strokeWidth={6}
                />
                {/* Water layer */}
                <polygon points="-148,-40 148,-40 124,265 -124,265" fill="#38BDF8" opacity={0.88} />
                {/* Separate stubborn oil layer on top */}
                <path
                  d="M-154,-92 Q0,-112 154,-92 L148,-36 Q0,-22 -148,-36 Z"
                  fill={OIL_GOLD}
                  stroke={OIL_DARK}
                  strokeWidth={4}
                />
                <text x={0} y={-58} textAnchor="middle" fontSize={28} fontWeight={900} fill={OUTLINE} fontFamily="sans-serif">
                  Minyak
                </text>
                <text x={0} y={115} textAnchor="middle" fontSize={30} fontWeight={900} fill="#FFFFFF" fontFamily="sans-serif">
                  Air
                </text>
                {/* Label Badge */}
                <rect x={-205} y={310} width={410} height={86} rx={22} fill="#FEF3C7" stroke="#D97706" strokeWidth={4} />
                <text x={0} y={348} textAnchor="middle" fontSize={27} fontWeight={900} fill="#92400E" fontFamily="sans-serif">
                  Air + Minyak
                </text>
                <text x={0} y={382} textAnchor="middle" fontSize={22} fontWeight={800} fill="#B45309" fontFamily="sans-serif">
                  Sulit Bercampur (Terpisah)
                </text>
              </g>

              {/* RIGHT GLASS: + Sabun -> Tersebar Jadi Tetesan Kecil */}
              <g transform="translate(790, 965)">
                <polygon
                  points="-165,-290 165,-290 135,280 -135,280"
                  fill="rgba(255,255,255,0.72)"
                  stroke={OUTLINE}
                  strokeWidth={6}
                />
                {/* Water + Soap mix */}
                <polygon points="-148,-40 148,-40 124,265 -124,265" fill="#2DD4BF" opacity={0.82} />

                {/* Green Soap Drop falling in (3.4s..4.6s) */}
                {soapDropP > 0 && soapDropP < 1 && (
                  <circle
                    cx={0}
                    cy={-260 + soapDropP * 220}
                    r={22}
                    fill={TAIL_LIGHT}
                    stroke={TAIL_GREEN}
                    strokeWidth={4}
                  />
                )}

                {/* Oil breaking from top layer into dispersed small droplets */}
                {disperseP < 0.35 && (
                  <path
                    d="M-154,-92 Q0,-112 154,-92 L148,-36 Q0,-22 -148,-36 Z"
                    fill={OIL_GOLD}
                    stroke={OIL_DARK}
                    strokeWidth={4}
                    opacity={1 - disperseP * 2.8}
                  />
                )}
                {[
                  [-75, -15, 22],
                  [10, -25, 20],
                  [80, 10, 22],
                  [-45, 75, 20],
                  [45, 90, 21],
                  [-80, 165, 19],
                  [15, 185, 22],
                  [75, 175, 18],
                ].map(([dx, dy, dr], idx) => {
                  const spread = disperseP;
                  const cx = dx * (0.35 + spread * 0.65);
                  const cy = -55 + (dy + 55) * spread + Math.sin(t * 3 + idx) * 6 * spread;
                  return (
                    <g key={idx} opacity={Math.min(1, spread * 1.4)}>
                      <circle cx={cx} cy={cy} r={dr + 6} fill="none" stroke={HEAD_BLUE} strokeWidth={4} strokeDasharray="8 5" />
                      <circle cx={cx} cy={cy} r={dr} fill={OIL_GOLD} stroke={TAIL_GREEN} strokeWidth={4} />
                    </g>
                  );
                })}

                {/* Label Badge */}
                <rect x={-205} y={310} width={410} height={86} rx={22} fill="#CCFBF1" stroke="#0F766E" strokeWidth={4} />
                <text x={0} y={348} textAnchor="middle" fontSize={27} fontWeight={900} fill="#0F766E" fontFamily="sans-serif">
                  + Sabun
                </text>
                <text x={0} y={382} textAnchor="middle" fontSize={22} fontWeight={800} fill="#115E59" fontFamily="sans-serif">
                  Tersebar Jadi Tetesan Kecil
                </text>
              </g>
            </g>
          );
        })()}

        {/* =============================================================
            SCENE 7 (31.30s - 39.07s): Macro Surfactant Head & Tail + Direction
            ============================================================= */}
        {stage === "s7_macro" && (() => {
          // 0..1.6s: Intro molecule | 1.6..4.7s: Head -> Water | 4.7..7.8s: Tail -> Oil
          const headFocus = interpolate(t, [1.5, 2.2, 4.7, 5.2], [0.6, 1, 1, 0.85], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const tailFocus = interpolate(t, [4.5, 5.2], [0.45, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const headPulse = 1 + Math.sin(t * 5) * 0.04 * headFocus;
          const tailPulse = 1 + Math.cos(t * 5) * 0.04 * tailFocus;
          const arrowShift = Math.sin(t * 4.5) * 12;

          return (
            <g>
              {/* Title Pill */}
              <rect x={150} y={270} width={780} height={82} rx={28} fill="#E0F2FE" stroke="#0284C7" strokeWidth={4} />
              <text x={540} y={323} textAnchor="middle" fontSize={36} fontWeight={900} fill="#0F172A" fontFamily="sans-serif">
                Molekul Sabun (Surfaktan)
              </text>

              {/* Water Zone (Top) */}
              <rect x={90} y={395} width={900} height={245} rx={36} fill="#38BDF8" opacity={0.42} stroke="#0284C7" strokeWidth={3.5} strokeDasharray="14 10" />
              <text x={540} y={455} textAnchor="middle" fontSize={34} fontWeight={900} fill="#0C4A6E" fontFamily="sans-serif">
                AIR (Lingkungan Sekitar)
              </text>

              {/* Oil Zone (Bottom) */}
              <g transform="translate(540, 1265)">
                <ellipse cx={0} cy={0} rx={380} ry={175} fill={OIL_GOLD} stroke={OIL_DARK} strokeWidth={6} />
                <ellipse cx={-95} cy={-45} rx={120} ry={40} fill="#FEF08A" opacity={0.55} />
                <text x={0} y={35} textAnchor="middle" fontSize={42} fontWeight={900} fill={OUTLINE} fontFamily="sans-serif">
                  NODA MINYAK
                </text>
              </g>

              {/* Giant Central Surfactant Molecule */}
              <g transform="translate(540, 815)">
                {/* Tail: Green Hydrophobic Chain reaching DOWN into Oil */}
                <g transform={`scale(${tailPulse})`} opacity={0.55 + tailFocus * 0.45}>
                  <path
                    d="M 0 15 C -38 75, 42 135, -24 205 C -68 252, 34 305, 0 365"
                    fill="none"
                    stroke={OUTLINE}
                    strokeWidth={34}
                    strokeLinecap="round"
                  />
                  <path
                    d="M 0 15 C -38 75, 42 135, -24 205 C -68 252, 34 305, 0 365"
                    fill="none"
                    stroke={TAIL_GREEN}
                    strokeWidth={24}
                    strokeLinecap="round"
                  />
                  {/* Downward directional arrows into Oil */}
                  <line
                    x1={-125}
                    y1={170 + arrowShift}
                    x2={-125}
                    y2={315 + arrowShift}
                    stroke="#15803D"
                    strokeWidth={10}
                    strokeLinecap="round"
                    markerEnd="url(#arrowGreen)"
                  />
                  <line
                    x1={125}
                    y1={170 + arrowShift}
                    x2={125}
                    y2={315 + arrowShift}
                    stroke="#15803D"
                    strokeWidth={10}
                    strokeLinecap="round"
                    markerEnd="url(#arrowGreen)"
                  />
                </g>

                {/* Head: Blue Hydrophilic Sphere reaching UP toward Water */}
                <g transform={`translate(0, -105) scale(${headPulse})`} opacity={0.6 + headFocus * 0.4}>
                  <circle cx={0} cy={0} r={118} fill={HEAD_BLUE} stroke={OUTLINE} strokeWidth={7} />
                  <circle cx={-34} cy={-38} r={34} fill={HEAD_LIGHT} opacity={0.75} />
                  <text x={0} y={12} textAnchor="middle" fontSize={34} fontWeight={900} fill="#FFFFFF" fontFamily="sans-serif">
                    KEPALA
                  </text>
                  {/* Upward directional arrows toward Water */}
                  <line
                    x1={-95}
                    y1={-125 - arrowShift}
                    x2={-145}
                    y2={-235 - arrowShift}
                    stroke="#0369A1"
                    strokeWidth={10}
                    strokeLinecap="round"
                    markerEnd="url(#arrowBlue)"
                  />
                  <line
                    x1={95}
                    y1={-125 - arrowShift}
                    x2={145}
                    y2={-235 - arrowShift}
                    stroke="#0369A1"
                    strokeWidth={10}
                    strokeLinecap="round"
                    markerEnd="url(#arrowBlue)"
                  />
                </g>
              </g>

              {/* High-Contrast Mobile-Readable Callout Badges */}
              <g transform="translate(215, 695)" opacity={headFocus}>
                <rect x={-180} y={-48} width={360} height={96} rx={22} fill="#E0F2FE" stroke="#0284C7" strokeWidth={4.5} />
                <text x={0} y={-6} textAnchor="middle" fontSize={27} fontWeight={900} fill="#0369A1" fontFamily="sans-serif">
                  KEPALA (Biru)
                </text>
                <text x={0} y={30} textAnchor="middle" fontSize={23} fontWeight={800} fill="#0F172A" fontFamily="sans-serif">
                  Suka & Menghadap Air ↑
                </text>
              </g>

              <g transform="translate(860, 1020)" opacity={tailFocus}>
                <rect x={-180} y={-48} width={360} height={96} rx={22} fill="#DCFCE7" stroke="#16A34A" strokeWidth={4.5} />
                <text x={0} y={-6} textAnchor="middle" fontSize={27} fontWeight={900} fill="#15803D" fontFamily="sans-serif">
                  EKOR (Hijau)
                </text>
                <text x={0} y={30} textAnchor="middle" fontSize={23} fontWeight={800} fill="#0F172A" fontFamily="sans-serif">
                  Menempel ke Minyak ↓
                </text>
              </g>
            </g>
          );
        })()}

        {/* =============================================================
            SCENE 8 (39.07s - 45.98s): Scrub + Disperse + Final Rinse Sweep
            ============================================================= */}
        {stage === "s8_rinse" && (() => {
          // 0..1.6s: Scrubbing & lifting | 1.6..4.2s: Micelles disperse | 4.2..6.9s: Water sweeps oil away
          const liftP = interpolate(t, [1.2, 3.6], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const rinseSweepX = interpolate(t, [4.0, 6.6], [0, 980], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const rinseAlpha = interpolate(t, [5.6, 6.7], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          const micelles = [
            { bx: 280, by: 960, r: 72 },
            { bx: 550, by: 870, r: 84 },
            { bx: 800, by: 970, r: 68 },
          ];

          return (
            <g>
              {/* Title Pill */}
              <rect x={80} y={270} width={920} height={82} rx={28} fill="#E0F2FE" stroke="#0284C7" strokeWidth={4} />
              <text x={540} y={322} textAnchor="middle" fontSize={31} fontWeight={900} fill="#0F172A" fontFamily="sans-serif">
                {t < 4.0 ? "Surfaktan Mengangkat & Mendispersi Minyak" : "Air Membilas Minyak Pergi!"}
              </text>

              {/* Plate Surface at Bottom */}
              <path
                d="M 40 1240 Q 540 1185 1040 1240 L 1080 1520 L 0 1520 Z"
                fill="#FFFFFF"
                stroke={OUTLINE}
                strokeWidth={5}
              />
              <text x={540} y={1360} textAnchor="middle" fontSize={32} fontWeight={900} fill={t > 5.4 ? "#0284C7" : "#64748B"} fontFamily="sans-serif">
                {t > 5.4 ? "Permukaan Piring Bersih!" : "Permukaan Piring"}
              </text>

              {/* Water Flow Arrows sweeping across (4.0s+) */}
              {t >= 3.6 && (
                <g opacity={interpolate(t, [3.6, 4.4], [0, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                  {[560, 740, 920].map((wy, idx) => (
                    <line
                      key={idx}
                      x1={80 + ((t * 220 + idx * 90) % 240)}
                      y1={wy}
                      x2={420 + ((t * 220 + idx * 90) % 240)}
                      y2={wy + 35}
                      stroke="#0284C7"
                      strokeWidth={14}
                      strokeLinecap="round"
                      markerEnd="url(#arrowFlow)"
                    />
                  ))}
                </g>
              )}

              {/* Surfactant-Wrapped Oil Micelles Lifting Off & Sweeping Right */}
              <g transform={`translate(${rinseSweepX}, ${-liftP * 140})`} opacity={rinseAlpha}>
                {micelles.map((m, mi) => (
                  <g key={mi} transform={`translate(${m.bx}, ${m.by + Math.sin(t * 3 + mi) * 14})`}>
                    {/* Oil Core */}
                    <circle cx={0} cy={0} r={m.r} fill={OIL_GOLD} stroke={OIL_DARK} strokeWidth={4.5} />
                    <text x={0} y={10} textAnchor="middle" fontSize={26} fontWeight={900} fill={OUTLINE} fontFamily="sans-serif">
                      Minyak
                    </text>
                    {/* Surfactant Tails INWARD, Heads OUTWARD */}
                    {Array.from({ length: 10 }).map((_, i) => {
                      const ang = (i / 10) * Math.PI * 2 + t * 0.4 + mi;
                      const x1 = Math.cos(ang) * (m.r - 4);
                      const y1 = Math.sin(ang) * (m.r - 4);
                      const x2 = Math.cos(ang) * (m.r + 48);
                      const y2 = Math.sin(ang) * (m.r + 48);
                      return (
                        <g key={i}>
                          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={TAIL_GREEN} strokeWidth={9} strokeLinecap="round" />
                          <circle cx={x2} cy={y2} r={16} fill={HEAD_BLUE} stroke={OUTLINE} strokeWidth={3} />
                        </g>
                      );
                    })}
                  </g>
                ))}
              </g>

              {/* Clean Sparkles when oil is swept away */}
              {t > 5.2 && (
                <g opacity={interpolate(t, [5.2, 6.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                  <path d="M290,1040 L306,1008 L322,1040 L354,1056 L322,1072 L306,1104 L290,1072 L258,1056 Z" fill="#FACC15" stroke={OUTLINE} strokeWidth={3} />
                  <path d="M770,1010 L784,984 L798,1010 L824,1024 L798,1038 L784,1064 L770,1038 L744,1024 Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth={3} />
                </g>
              )}

              {/* Bottom Legend Pill */}
              <rect x={55} y={1420} width={970} height={74} rx={22} fill="#E0F2FE" stroke="#0284C7" strokeWidth={3.5} />
              <text x={540} y={1466} textAnchor="middle" fontSize={24} fontWeight={900} fill="#0F172A" fontFamily="sans-serif">
                Kepala Biru → Air • Ekor Hijau → Minyak • Bilasan Membawa Pergi
              </text>
            </g>
          );
        })()}
      </svg>
    </AbsoluteFill>
  );
};
