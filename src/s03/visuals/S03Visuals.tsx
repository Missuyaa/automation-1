import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const OUTLINE = "#2B1B17";

export const S03Visual: React.FC<{
  episodeId: string;
  sceneId: string;
  sceneDurationFrames: number;
}> = ({ episodeId, sceneId, sceneDurationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = Math.min(1, frame / Math.max(1, sceneDurationFrames));
  const t = frame / fps;

  // --- S03E01: Condensation ---
  if (episodeId === "S03E01") {
    if (sceneId === "s03e01-s4") {
      const drops = Math.floor(p * 8);
      return (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <rect width={1080} height={1920} fill="#BAE6FD" />
          <rect x={60} y={340} width={960} height={900} rx={36} fill="rgba(255,253,248,0.96)" stroke={OUTLINE} strokeWidth={5} />
          <text x={540} y={410} textAnchor="middle" fontSize={32} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
            Perbandingan Dua Gelas (Ilustrasi Time-Lapse)
          </text>
          {/* Left: Cold glass with ice */}
          <g transform="translate(310, 770)">
            <polygon points="-95,-170 95,-170 75,170 -75,170" fill="rgba(186,230,253,0.85)" stroke={OUTLINE} strokeWidth={5} />
            <polygon points="-85,-70 85,-70 70,160 -70,160" fill="#38BDF8" opacity={0.8} />
            <rect x={-45} y={-55} width={40} height={40} rx={8} fill="#E0F2FE" stroke="#0284C7" strokeWidth={2.5} />
            <rect x={10} y={-40} width={38} height={38} rx={8} fill="#E0F2FE" stroke="#0284C7" strokeWidth={2.5} />
            {Array.from({ length: drops }).map((_, idx) => (
              <circle
                key={idx}
                cx={idx % 2 === 0 ? -92 + (idx % 3) * 14 : 92 - (idx % 3) * 14}
                cy={-40 + idx * 24}
                r={7}
                fill="#0284C7"
              />
            ))}
            <text x={0} y={230} textAnchor="middle" fontSize={26} fontWeight={800} fill="#0F5BB5" fontFamily="sans-serif">
              Air Dingin + Es
            </text>
            <text x={0} y={265} textAnchor="middle" fontSize={22} fontWeight={700} fill="#0369A1" fontFamily="sans-serif">
              (Berkeringat / Basah)
            </text>
          </g>
          {/* Right: Room-temp glass */}
          <g transform="translate(770, 770)">
            <polygon points="-95,-170 95,-170 75,170 -75,170" fill="rgba(224,242,254,0.6)" stroke={OUTLINE} strokeWidth={5} />
            <polygon points="-85,-70 85,-70 70,160 -70,160" fill="#7DD3FC" opacity={0.55} />
            <text x={0} y={230} textAnchor="middle" fontSize={26} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
              Air Suhu Ruangan
            </text>
            <text x={0} y={265} textAnchor="middle" fontSize={22} fontWeight={700} fill="#475569" fontFamily="sans-serif">
              (Tetap Kering)
            </text>
          </g>
        </svg>
      );
    }
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <rect width={1080} height={1920} fill="#BAE6FD" />
        <rect x={60} y={340} width={960} height={900} rx={36} fill="rgba(255,253,248,0.96)" stroke={OUTLINE} strokeWidth={5} />
        <text x={540} y={415} textAnchor="middle" fontSize={32} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
          Kondensasi — Uap Air Menjadi Cair
        </text>
        <g transform="translate(540, 790)">
          <polygon points="-130,-190 130,-190 105,190 -105,190" fill="rgba(186,230,253,0.9)" stroke={OUTLINE} strokeWidth={5} />
          <polygon points="-118,-80 118,-80 98,178 -98,178" fill="#38BDF8" opacity={0.85} />
          <text x={0} y={50} textAnchor="middle" fontSize={21} fontWeight={900} fill="#0F172A" fontFamily="sans-serif">
            Permukaan Dingin
          </text>
          {/* Vapor molecules approaching & condensing */}
          {[-230, -180, 180, 230].map((vx, i) => {
            const approach = interpolate(Math.sin(t * 2 + i), [-1, 1], [0, 48]);
            const x = vx < 0 ? vx + approach : vx - approach;
            return (
              <g key={i} transform={`translate(${x}, ${-60 + i * 35})`}>
                <circle cx={0} cy={0} r={14} fill="#94A3B8" stroke={OUTLINE} strokeWidth={2.5} />
                <text x={0} y={-22} textAnchor="middle" fontSize={18} fontWeight={800} fill="#475569" fontFamily="sans-serif">
                  Uap Air
                </text>
              </g>
            );
          })}
          {/* Condensed liquid droplets */}
          {[-124, 124, -118, 118].map((dx, i) => (
            <circle key={i} cx={dx} cy={-30 + i * 42} r={11} fill="#0284C7" stroke={OUTLINE} strokeWidth={2} />
          ))}
        </g>
      </svg>
    );
  }

  // --- S03E03: Popcorn ---
  if (episodeId === "S03E03") {
    if (sceneId === "s03e03-s4") {
      return (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <rect width={1080} height={1920} fill="#FEF3C7" />
          <rect x={60} y={340} width={960} height={900} rx={36} fill="rgba(255,253,248,0.96)" stroke={OUTLINE} strokeWidth={5} />
          <text x={540} y={415} textAnchor="middle" fontSize={32} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
            Penampang Biji Jagung Popcorn
          </text>
          <g transform="translate(540, 790)">
            <ellipse cx={0} cy={0} rx={170} ry={210} fill="#F59E0B" stroke={OUTLINE} strokeWidth={8} />
            <ellipse cx={0} cy={10} rx={130} ry={165} fill="#FEF3C7" stroke="#D97706" strokeWidth={4} />
            <ellipse cx={0} cy={55} rx={65} ry={55} fill="#38BDF8" opacity={0.8} />
            <text x={0} y={62} textAnchor="middle" fontSize={24} fontWeight={900} fill="#0F172A" fontFamily="sans-serif">
              Air
            </text>
            <text x={0} y={-65} textAnchor="middle" fontSize={28} fontWeight={900} fill="#B45309" fontFamily="sans-serif">
              Pati
            </text>
            <text x={0} y={260} textAnchor="middle" fontSize={26} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
              Kulit Keras + Air + Pati di Dalamnya
            </text>
          </g>
        </svg>
      );
    }
    if (sceneId === "s03e03-s5") {
      const expand = interpolate(p, [0.45, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <rect width={1080} height={1920} fill="#FEF3C7" />
          <rect x={60} y={340} width={960} height={900} rx={36} fill="rgba(255,253,248,0.96)" stroke={OUTLINE} strokeWidth={5} />
          <text x={540} y={415} textAnchor="middle" fontSize={32} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
            Uap Air Meningkatkan Tekanan → Pati Mengembang
          </text>
          <g transform={`translate(540, 790) scale(${1 + expand * 0.45})`}>
            {expand < 0.35 ? (
              <g>
                <ellipse cx={0} cy={0} rx={145} ry={175} fill="#F59E0B" stroke={OUTLINE} strokeWidth={7} />
                <ellipse cx={0} cy={0} rx={105} ry={130} fill="#FEF3C7" />
              </g>
            ) : (
              <g>
                <circle cx={-55} cy={-40} r={65} fill="#FEF9C3" stroke="#D97706" strokeWidth={4} />
                <circle cx={55} cy={-30} r={68} fill="#FEF3C7" stroke="#D97706" strokeWidth={4} />
                <circle cx={0} cy={45} r={70} fill="#FFFBEB" stroke="#D97706" strokeWidth={4} />
                <circle cx={0} cy={-60} r={60} fill="#FEF9C3" stroke="#D97706" strokeWidth={4} />
              </g>
            )}
          </g>
          {/* Qualitative pressure bar */}
          <g transform="translate(260, 1080)">
            <rect x={0} y={0} width={560} height={34} rx={17} fill="#E2E8F0" stroke={OUTLINE} strokeWidth={3} />
            <rect x={4} y={4} width={Math.max(24, 552 * Math.min(1, p * 1.4))} height={26} rx={13} fill="#EF4444" />
            <text x={280} y={70} textAnchor="middle" fontSize={24} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
              Tekanan Uap Internal Meningkat (Kualitatif)
            </text>
          </g>
        </svg>
      );
    }
  }

  // --- S03E04: Black vs White Light Absorption ---
  if (episodeId === "S03E04") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <rect width={1080} height={1920} fill="#E0F2FE" />
        <rect x={60} y={340} width={960} height={900} rx={36} fill="rgba(255,253,248,0.96)" stroke={OUTLINE} strokeWidth={5} />
        <text x={540} y={415} textAnchor="middle" fontSize={32} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
          Penyerapan vs Pemantulan Cahaya Matahari
        </text>
        {/* Black fabric */}
        <g transform="translate(300, 810)">
          <rect x={-130} y={-90} width={260} height={180} rx={20} fill="#1E293B" stroke={OUTLINE} strokeWidth={5} />
          {[-60, 0, 60].map((rx, i) => (
            <line key={i} x1={rx} y1={-240 + (t * 40) % 40} x2={rx} y2={-95} stroke="#F59E0B" strokeWidth={8} strokeLinecap="round" />
          ))}
          <text x={0} y={150} textAnchor="middle" fontSize={26} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
            Kain Hitam
          </text>
          <text x={0} y={185} textAnchor="middle" fontSize={22} fontWeight={700} fill="#DC2626" fontFamily="sans-serif">
            Menyerap Lebih Banyak Energi
          </text>
        </g>
        {/* White fabric */}
        <g transform="translate(780, 810)">
          <rect x={-130} y={-90} width={260} height={180} rx={20} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={5} />
          {[-60, 0, 60].map((rx, i) => (
            <g key={i}>
              <line x1={rx - 20} y1={-230} x2={rx} y2={-95} stroke="#F59E0B" strokeWidth={7} strokeLinecap="round" />
              <line x1={rx} y1={-95} x2={rx + 35} y2={-230} stroke="#FBBF24" strokeWidth={7} strokeLinecap="round" strokeDasharray="10 8" />
            </g>
          ))}
          <text x={0} y={150} textAnchor="middle" fontSize={26} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
            Kain Putih
          </text>
          <text x={0} y={185} textAnchor="middle" fontSize={22} fontWeight={700} fill="#0284C7" fontFamily="sans-serif">
            Memantulkan Lebih Banyak Cahaya
          </text>
        </g>
      </svg>
    );
  }

  // --- S03E05: Atmospheric Pressure & Straw ---
  const rise = interpolate(p, [0.15, 0.85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <rect width={1080} height={1920} fill="#DBEAFE" />
      <rect x={60} y={340} width={960} height={900} rx={36} fill="rgba(255,253,248,0.96)" stroke={OUTLINE} strokeWidth={5} />
      <text x={540} y={415} textAnchor="middle" fontSize={32} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
        Tekanan Udara Mendorong Air Naik
      </text>
      <g transform="translate(540, 820)">
        <polygon points="-140,-150 140,-150 110,180 -110,180" fill="rgba(254,243,199,0.75)" stroke={OUTLINE} strokeWidth={5} />
        <polygon points="-122,-10 122,-10 100,168 -100,168" fill="#F97316" opacity={0.85} />
        {/* Straw */}
        <rect x={-16} y={-270} width={32} height={410} rx={10} fill="rgba(255,255,255,0.7)" stroke={OUTLINE} strokeWidth={4} />
        <rect x={-12} y={-10 - rise * 220} width={24} height={145 + rise * 220} fill="#EA580C" />
        {/* Outside atmospheric pressure arrows pushing down */}
        <text x={-260} y={-185} textAnchor="middle" fontSize={22} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
          Tekanan luar lebih tinggi
        </text>
        <path d="M-85,-140 L-85,-35 M-100,-55 L-85,-35 L-70,-55" fill="none" stroke="#0F5BB5" strokeWidth={7} strokeLinecap="round" />
        <path d="M85,-140 L85,-35 M70,-55 L85,-35 L100,-55" fill="none" stroke="#0F5BB5" strokeWidth={7} strokeLinecap="round" />
        <text x={225} y={-215} textAnchor="middle" fontSize={23} fontWeight={900} fill="#DC2626" fontFamily="sans-serif">
          Tekanan dalam lebih rendah
        </text>
      </g>
    </svg>
  );
};
