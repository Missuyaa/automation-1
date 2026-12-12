import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const OUTLINE = "#2B1B17";

/**
 * Foreground interactive object-state animations for Season 3.
 * Ensures every physical cause, transition, and visible result is clear even when muted.
 */
export const S03ObjectScene: React.FC<{
  episodeId: string;
  sceneId: string;
  sceneDurationFrames: number;
}> = ({ episodeId, sceneId, sceneDurationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const p = Math.min(1, frame / Math.max(1, sceneDurationFrames));

  // =========================================================
  // S03E01 — Kenapa Gelas Es Bisa Berkeringat?
  // =========================================================
  if (episodeId === "S03E01") {
    if (sceneId === "s03e01-s1") {
      // 0..0.8s: Dry table, glass placed down
      // 0.8..2.6s: Droplets form & slide down -> irregular wet patch grows
      // 2.2s+: Macro insert zooms on wet patch
      const glassDropY = interpolate(t, [0, 0.75], [-90, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const dropletProgress = interpolate(t, [0.8, 2.5], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const patchScale = interpolate(t, [1.5, 2.8], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const macroOpacity = interpolate(t, [2.1, 2.6], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

      return (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {/* Elevated Foreground Wooden Dining Tabletop (visibly dry outside wet patch) */}
          <polygon
            points="60,1415 1020,1415 1080,1590 0,1590"
            fill="#D99B58"
            stroke={OUTLINE}
            strokeWidth={5}
          />
          <rect x={0} y={1590} width={1080} height={42} fill="#A26C3B" stroke={OUTLINE} strokeWidth={4} />
          {/* Subtle wood grain lines showing dry table */}
          <line x1={120} y1={1460} x2={340} y2={1460} stroke="#B87D42" strokeWidth={3} strokeLinecap="round" />
          <line x1={680} y1={1485} x2={930} y2={1485} stroke="#B87D42" strokeWidth={3} strokeLinecap="round" />
          <line x1={160} y1={1545} x2={390} y2={1545} stroke="#B87D42" strokeWidth={3} strokeLinecap="round" />

          {/* Irregular Wet Patch growing beneath the glass */}
          {patchScale > 0.02 && (
            <g transform={`translate(540, 1495) scale(${patchScale})`}>
              <path
                d="M -92 4 C -106 -16, -54 -28, 0 -24 C 58 -28, 108 -14, 96 8 C 86 28, 36 34, -12 30 C -58 34, -84 22, -92 4 Z"
                fill="#7C4B1E"
                opacity={0.78}
              />
              <path
                d="M -86 4 C -98 -12, -48 -23, 0 -20 C 52 -23, 98 -10, 88 7 C 78 24, 32 28, -10 25 C -52 28, -78 18, -86 4 Z"
                fill="none"
                stroke="#BAE6FD"
                strokeWidth={3.5}
                opacity={0.85}
              />
              {/* Specular water highlight */}
              <ellipse cx={-48} cy={10} rx={16} ry={5} fill="#E0F2FE" opacity={0.75} />
              <ellipse cx={52} cy={6} rx={14} ry={4.5} fill="#E0F2FE" opacity={0.75} />
            </g>
          )}

          {/* Cold Glass with Ice Cubes on the Foreground Table */}
          <g transform={`translate(540, ${1420 + glassDropY})`}>
            <polygon
              points="-46,-78 46,-78 36,68 -36,68"
              fill="rgba(186, 230, 253, 0.86)"
              stroke={OUTLINE}
              strokeWidth={4}
            />
            <polygon points="-40,-24 40,-24 33,62 -33,62" fill="#38BDF8" opacity={0.82} />
            <rect x={-22} y={-20} width={20} height={20} rx={4} fill="#E0F2FE" stroke="#0284C7" strokeWidth={2} />
            <rect x={4} y={-14} width={18} height={18} rx={4} fill="#E0F2FE" stroke="#0284C7" strokeWidth={2} />
            {/* Sliding condensation droplets on outside of glass */}
            {dropletProgress > 0.05 && (
              <g fill="#0284C7" stroke="#E0F2FE" strokeWidth={1.2}>
                <circle cx={-40} cy={-20 + dropletProgress * 76} r={5.5} />
                <circle cx={38} cy={-10 + dropletProgress * 68} r={5.5} />
                <circle cx={-16} cy={4 + dropletProgress * 54} r={4.5} />
                <circle cx={18} cy={-4 + dropletProgress * 60} r={5} />
              </g>
            )}
          </g>

          {/* Macro Insert Lens Callout showing Wet Patch & Boundary */}
          {macroOpacity > 0.05 && (
            <g transform="translate(825, 995)" opacity={macroOpacity}>
              <circle cx={0} cy={0} r={148} fill="#D99B58" stroke={OUTLINE} strokeWidth={6} />
              {/* Irregular wet patch inside macro lens */}
              <path
                d="M -112 22 C -126 -10, -56 -24, 0 -18 C 68 -22, 118 -4, 108 26 C 98 54, 42 62, -16 56 C -74 62, -100 48, -112 22 Z"
                fill="#7C4B1E"
                opacity={0.85}
              />
              <path
                d="M -104 22 C -116 -6, -50 -18, 0 -13 C 62 -17, 108 0, 100 24 C 90 48, 38 55, -14 50 C -66 55, -92 42, -104 22 Z"
                fill="none"
                stroke="#BAE6FD"
                strokeWidth={4}
              />
              {/* Glass base + sliding droplet in macro */}
              <polygon points="-58,-112 58,-112 46,16 -46,16" fill="rgba(186,230,253,0.9)" stroke={OUTLINE} strokeWidth={4} />
              <polygon points="-50,-40 50,-40 42,10 -42,10" fill="#38BDF8" opacity={0.85} />
              <circle cx={-48} cy={-26 + ((t * 18) % 38)} r={6.5} fill="#0284C7" />
              <circle cx={46} cy={-18 + ((t * 14) % 30)} r={6} fill="#0284C7" />
              <text x={0} y={108} textAnchor="middle" fontSize={23} fontWeight={900} fill="#FFFFFF" fontFamily="sans-serif">
                Meja Basah!
              </text>
              {/* Connecting pointer line down toward glass base */}
              <line x1={-95} y1={115} x2={-225} y2={460} stroke="#0F5BB5" strokeWidth={4} strokeDasharray="10 8" />
            </g>
          )}
        </svg>
      );
    }

    if (sceneId === "s03e01-s2") {
      const wipeX = interpolate(t, [0.8, 2.0], [-55, 55], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const showTissue = t >= 0.7 && t <= 2.2;
      const newDrops = interpolate(t, [2.3, 4.2], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <polygon points="60,1415 1020,1415 1080,1590 0,1590" fill="#D99B58" stroke={OUTLINE} strokeWidth={5} />
          <rect x={0} y={1590} width={1080} height={42} fill="#A26C3B" stroke={OUTLINE} strokeWidth={4} />
          {/* Wet patch */}
          <ellipse cx={540} cy={1495} rx={88} ry={24} fill="#7C4B1E" opacity={0.75} stroke="#BAE6FD" strokeWidth={3} />
          {/* Glass */}
          <g transform="translate(540, 1420)">
            <polygon points="-46,-78 46,-78 36,68 -36,68" fill="rgba(186,230,253,0.88)" stroke={OUTLINE} strokeWidth={4} />
            <polygon points="-40,-24 40,-24 33,62 -33,62" fill="#38BDF8" opacity={0.82} />
            {/* New condensation droplets forming again after wipe */}
            {newDrops > 0.05 && (
              <g fill="#0284C7" opacity={newDrops}>
                <circle cx={-38} cy={-8} r={5} />
                <circle cx={36} cy={10} r={5.5} />
                <circle cx={-12} cy={28} r={4.5} />
                <circle cx={16} cy={-14} r={4.5} />
              </g>
            )}
            {/* White tissue wiping */}
            {showTissue && (
              <rect x={wipeX - 24} y={-35} width={48} height={36} rx={8} fill="#FFFFFF" stroke="#94A3B8" strokeWidth={3} />
            )}
          </g>
        </svg>
      );
    }

    if (sceneId === "s03e01-s6") {
      return (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <polygon points="60,1415 1020,1415 1080,1590 0,1590" fill="#D99B58" stroke={OUTLINE} strokeWidth={5} />
          <rect x={0} y={1590} width={1080} height={42} fill="#A26C3B" stroke={OUTLINE} strokeWidth={4} />
          {/* Coaster protecting the dry table */}
          <ellipse cx={540} cy={1495} rx={72} ry={20} fill="#F59E0B" stroke={OUTLINE} strokeWidth={3.5} />
          <g transform="translate(540, 1422)">
            <polygon points="-46,-78 46,-78 36,68 -36,68" fill="rgba(186,230,253,0.88)" stroke={OUTLINE} strokeWidth={4} />
            <polygon points="-40,-24 40,-24 33,62 -33,62" fill="#38BDF8" opacity={0.82} />
          </g>
        </svg>
      );
    }
  }

  // =========================================================
  // S03E03 — Kenapa Jagung Bisa Meletup Jadi Popcorn?
  // =========================================================
  if (episodeId === "S03E03") {
    if (sceneId === "s03e03-s2") {
      return (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {/* Supervised Popcorn Maker with Transparent Cover */}
          <g transform="translate(540, 1445)">
            <rect x={-120} y={30} width={240} height={60} rx={16} fill="#EF4444" stroke={OUTLINE} strokeWidth={4.5} />
            <path d="M -110 30 C -110 -80, 110 -80, 110 30 Z" fill="rgba(224,242,254,0.68)" stroke={OUTLINE} strokeWidth={4.5} />
            {/* Kernels popping sequentially into fluffy popcorn */}
            {[-60, -25, 10, 45, -10, 28].map((kx, i) => {
              const popped = p > 0.2 + i * 0.11;
              const popY = popped ? -20 - Math.abs(Math.sin(t * 6 + i)) * 24 : 18;
              return popped ? (
                <g key={i} transform={`translate(${kx}, ${popY})`}>
                  <circle cx={-5} cy={0} r={9} fill="#FEF3C7" stroke="#D97706" strokeWidth={2} />
                  <circle cx={5} cy={-2} r={9} fill="#FFFBEB" stroke="#D97706" strokeWidth={2} />
                </g>
              ) : (
                <ellipse key={i} cx={kx} cy={18} rx={7} ry={9} fill="#F59E0B" stroke={OUTLINE} strokeWidth={2} />
              );
            })}
          </g>
        </svg>
      );
    }
    if (sceneId === "s03e03-s6") {
      return (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <polygon points="100,1430 980,1430 1040,1570 40,1570" fill="#D99B58" stroke={OUTLINE} strokeWidth={4.5} />
          {/* Raw Kernel */}
          <g transform="translate(420, 1485)">
            <ellipse cx={0} cy={0} rx={16} ry={22} fill="#F59E0B" stroke={OUTLINE} strokeWidth={3.5} />
            <text x={0} y={48} textAnchor="middle" fontSize={20} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
              Biji Mentah
            </text>
          </g>
          {/* Large Popped Popcorn */}
          <g transform="translate(650, 1475)">
            <circle cx={-16} cy={0} r={22} fill="#FEF3C7" stroke="#D97706" strokeWidth={3} />
            <circle cx={16} cy={-4} r={24} fill="#FFFBEB" stroke="#D97706" strokeWidth={3} />
            <circle cx={0} cy={-16} r={20} fill="#FEF9C3" stroke="#D97706" strokeWidth={3} />
            <text x={0} y={58} textAnchor="middle" fontSize={20} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
              Popcorn Matang
            </text>
          </g>
        </svg>
      );
    }
  }

  // =========================================================
  // S03E04 — Kenapa Baju Hitam Lebih Terasa Panas?
  // =========================================================
  if (episodeId === "S03E04" && (sceneId === "s03e04-s1" || sceneId === "s03e04-s2")) {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {/* Direct Golden Sunlight Rays */}
        {[240, 420, 600, 780].map((sx, idx) => (
          <line
            key={idx}
            x1={sx + 160}
            y1={240}
            x2={sx - 60}
            y2={1280}
            stroke="#FDE047"
            strokeWidth={18}
            opacity={0.22 + 0.06 * Math.sin(t * 2 + idx)}
            strokeLinecap="round"
          />
        ))}
        {/* Subtle heat-shimmer arcs above Lalisya's black shirt */}
        <g transform="translate(395, 1005)" opacity={0.75}>
          {[-26, 0, 26].map((hx, i) => (
            <path
              key={i}
              d={`M ${hx} 20 Q ${hx + 8 * Math.sin(t * 5 + i)} 0 ${hx} -22`}
              fill="none"
              stroke="#EF4444"
              strokeWidth={4}
              strokeLinecap="round"
            />
          ))}
        </g>
      </svg>
    );
  }

  // =========================================================
  // S03E05 — Kok Air Bisa Naik Lewat Sedotan?
  // =========================================================
  if (episodeId === "S03E05" && (sceneId === "s03e05-s1" || sceneId === "s03e05-s2")) {
    const isDrinking = sceneId === "s03e05-s1";
    const rise = isDrinking
      ? interpolate(t, [0.5, 2.5, 3.8, 4.8], [0, 1, 1, 0.15], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {/* Macro Inset of Transparent Straw & Liquid Level */}
        <g transform="translate(830, 995)">
          <circle cx={0} cy={0} r={140} fill="#FFFDF8" stroke={OUTLINE} strokeWidth={5.5} />
          <polygon points="-58,-30 58,-30 46,95 -46,95" fill="rgba(254,243,199,0.75)" stroke={OUTLINE} strokeWidth={4} />
          <polygon points="-51,18 51,18 42,88 -42,88" fill="#F97316" opacity={0.85} />
          {/* Transparent Straw */}
          <rect x={-10} y={-95} width={20} height={175} rx={6} fill="rgba(255,255,255,0.8)" stroke={OUTLINE} strokeWidth={3} />
          {/* Animated Liquid Inside Straw */}
          <rect x={-7} y={18 - rise * 102} width={14} height={58 + rise * 102} fill="#EA580C" />
          <text x={0} y={122} textAnchor="middle" fontSize={19} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
            {isDrinking ? (rise > 0.4 ? "Air Naik!" : "Level Awal") : "Tetap di Level Normal"}
          </text>
        </g>
      </svg>
    );
  }

  return null;
};
