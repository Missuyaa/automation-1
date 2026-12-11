import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { EducationalVisualId } from "../types";

const OUTLINE = "#2B1B17";

export const ScienceDiagram: React.FC<{
  visual: EducationalVisualId;
  sceneStartFrame: number;
}> = ({ visual, sceneStartFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - sceneStartFrame);
  const t = localFrame / fps;

  if (visual === "none") return null;

  return (
    <div
      style={{
        position: "absolute",
        top: 230,
        left: 70,
        right: 70,
        height: 540,
        borderRadius: 32,
        backgroundColor: "rgba(255, 253, 248, 0.95)",
        border: `4px solid ${OUTLINE}`,
        boxShadow: "0 16px 36px rgba(43,27,23,0.16)",
        padding: 28,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 40,
      }}
    >
      {visual === "bone-conduction" ? (
        <svg width={880} height={460} viewBox="0 0 880 460">
          <text x={440} y={36} textAnchor="middle" fontSize={30} fontWeight={800} fill="#0F5BB5">
            Konduksi Udara vs. Konduksi Tulang
          </text>
          {/* Head silhouette */}
          <circle cx={440} cy={230} r={130} fill="#F4B07A" stroke={OUTLINE} strokeWidth={5} />
          <ellipse cx={305} cy={235} rx={22} ry={34} fill="#F4B07A" stroke={OUTLINE} strokeWidth={4} />
          {/* Inner ear / cochlea */}
          <circle cx={355} cy={225} r={22} fill="#E8831C" stroke={OUTLINE} strokeWidth={3} />
          {/* Air waves (external) */}
          {[0, 1, 2].map((i) => {
            const p = ((t * 1.4 + i * 0.33) % 1);
            const r = 40 + p * 120;
            return (
              <circle
                key={i}
                cx={170}
                cy={235}
                r={r}
                fill="none"
                stroke="#0F5BB5"
                strokeWidth={5}
                opacity={1 - p}
              />
            );
          })}
          {/* Bone conduction vibration (internal) */}
          {[0, 1, 2].map((i) => {
            const p = ((t * 2.0 + i * 0.33) % 1);
            const cy = 285 - p * 60;
            return (
              <path
                key={i}
                d={`M390,${cy} Q370,${cy - 14} 355,${cy}`}
                fill="none"
                stroke="#D9381E"
                strokeWidth={6}
                strokeLinecap="round"
                opacity={1 - p * 0.6}
              />
            );
          })}
          <text x={170} y={405} textAnchor="middle" fontSize={24} fontWeight={700} fill="#0F5BB5">
            Rekaman: Hanya Gelombang Udara
          </text>
          <text x={650} y={405} textAnchor="middle" fontSize={24} fontWeight={700} fill="#D9381E">
            Telinga Kita: Udara + Getaran Tulang
          </text>
        </svg>
      ) : null}

      {visual === "cerebellum-prediction" ? (
        <svg width={880} height={460} viewBox="0 0 880 460">
          <text x={440} y={36} textAnchor="middle" fontSize={30} fontWeight={800} fill="#0F5BB5">
            Prediksi Serebelum (Otak Kecil)
          </text>
          {/* Brain */}
          <ellipse cx={270} cy={210} rx={125} ry={95} fill="#F4A8B8" stroke={OUTLINE} strokeWidth={5} />
          <circle cx={210} cy={275} r={46} fill="#E87A90" stroke={OUTLINE} strokeWidth={4} />
          <text x={210} y={282} textAnchor="middle" fontSize={20} fontWeight={800} fill="#FFFFFF">
            Serebelum
          </text>
          {/* Hand */}
          <rect x={630} y={190} width={110} height={60} rx={24} fill="#F4B07A" stroke={OUTLINE} strokeWidth={4} />
          {/* Signal arrows */}
          <path d="M395,180 L615,180" stroke="#0F5BB5" strokeWidth={7} strokeDasharray="16 10" />
          <path d="M615,245 L395,245" stroke="#2E8B57" strokeWidth={7} />
          <text x={505} y={162} textAnchor="middle" fontSize={22} fontWeight={700} fill="#0F5BB5">
            1. Perintah + Prediksi Gerak
          </text>
          <text x={505} y={285} textAnchor="middle" fontSize={22} fontWeight={700} fill="#2E8B57">
            2. Sensasi Diredam!
          </text>
          <text x={440} y={415} textAnchor="middle" fontSize={24} fontWeight={700} fill={OUTLINE}>
            Tidak ada kejutan = Tidak geli!
          </text>
        </svg>
      ) : null}

      {visual === "blind-spot-eye" ? (
        <svg width={880} height={460} viewBox="0 0 880 460">
          <text x={440} y={36} textAnchor="middle" fontSize={30} fontWeight={800} fill="#0F5BB5">
            Titik Buta (Optic Disc) di Retina
          </text>
          {/* Eye cross section */}
          <circle cx={430} cy={235} r={140} fill="#FFFDF8" stroke={OUTLINE} strokeWidth={6} />
          {/* Retina arc */}
          <path d="M430,105 A130,130 0 1,1 430,365" fill="none" stroke="#E8831C" strokeWidth={12} />
          {/* Optic nerve exit gap */}
          <rect x={545} y={210} width={120} height={50} fill="#F5B935" stroke={OUTLINE} strokeWidth={4} />
          <circle cx={560} cy={235} r={18} fill="#D9381E" />
          {/* Light rays */}
          <line x1={140} y1={180} x2={555} y2={235} stroke="#F5B935" strokeWidth={5} strokeDasharray="12 8" />
          <line x1={140} y1={290} x2={555} y2={235} stroke="#F5B935" strokeWidth={5} strokeDasharray="12 8" />
          <text x={685} y={242} fontSize={22} fontWeight={800} fill="#D9381E">
            Saraf Optik (Tanpa Fotoreseptor)
          </text>
          <text x={440} y={425} textAnchor="middle" fontSize={24} fontWeight={700} fill={OUTLINE}>
            Otak mengisi bagian yang hilang secara otomatis!
          </text>
        </svg>
      ) : null}

      {visual === "blind-spot-test" ? (
        <svg width={880} height={460} viewBox="0 0 880 460">
          <text x={440} y={42} textAnchor="middle" fontSize={30} fontWeight={800} fill="#0F5BB5">
            Coba Sekarang! Tutup Mata Kiri, Fokus ke (+)
          </text>
          <rect x={60} y={90} width={760} height={260} rx={24} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={5} />
          <path d="M220,185 L220,255 M185,220 L255,220" stroke={OUTLINE} strokeWidth={12} strokeLinecap="round" />
          <circle cx={660} cy={220} r={26} fill="#D9381E" />
          <text x={440} y={415} textAnchor="middle" fontSize={25} fontWeight={700} fill={OUTLINE}>
            Dekatkan/jauhkan layar: titik merah akan menghilang!
          </text>
        </svg>
      ) : null}

      {visual === "trpm8-menthol" ? (
        <svg width={880} height={460} viewBox="0 0 880 460">
          <text x={440} y={36} textAnchor="middle" fontSize={30} fontWeight={800} fill="#0F5BB5">
            Reseptor TRPM8 & Molekul Mentol
          </text>
          {/* Tongue surface */}
          <path d="M100,290 Q440,220 780,290 L780,360 L100,360 Z" fill="#F28B82" stroke={OUTLINE} strokeWidth={5} />
          {/* TRPM8 channel */}
          <rect x={390} y={205} width={100} height={110} rx={16} fill="#0F5BB5" stroke={OUTLINE} strokeWidth={4} />
          <text x={440} y={268} textAnchor="middle" fontSize={22} fontWeight={800} fill="#FFFFFF">
            TRPM8
          </text>
          {/* Menthol molecule docking */}
          <circle
            cx={440}
            cy={interpolate(Math.sin(t * 3), [-1, 1], [110, 175])}
            r={30}
            fill="#46B868"
            stroke={OUTLINE}
            strokeWidth={4}
          />
          <text
            x={440}
            y={interpolate(Math.sin(t * 3), [-1, 1], [117, 182])}
            textAnchor="middle"
            fontSize={18}
            fontWeight={800}
            fill="#FFFFFF"
          >
            Mentol
          </text>
          <text x={440} y={415} textAnchor="middle" fontSize={24} fontWeight={700} fill={OUTLINE}>
            Mentol mengaktifkan sensor dingin → Otak tertipu!
          </text>
        </svg>
      ) : null}

      {visual === "color-test" ? (
        <svg width={880} height={460} viewBox="0 0 880 460">
          <text x={440} y={40} textAnchor="middle" fontSize={28} fontWeight={800} fill="#0F5BB5">
            Tatap Titik Hitam di Tengah Selama 5 Detik!
          </text>
          <rect
            x={160}
            y={75}
            width={560}
            height={300}
            rx={24}
            fill={t < 4.5 ? "#00E5E5" : "#FFFFFF"}
            stroke={OUTLINE}
            strokeWidth={5}
          />
          <circle cx={440} cy={225} r={12} fill="#000000" />
          <text x={440} y={425} textAnchor="middle" fontSize={24} fontWeight={700} fill={OUTLINE}>
            {t < 4.5 ? "Terus tatap titik hitam..." : "Sekarang lihat warna merah muda yang muncul!"}
          </text>
        </svg>
      ) : null}

      {visual === "color-afterimage" ? (
        <svg width={880} height={460} viewBox="0 0 880 460">
          <text x={440} y={36} textAnchor="middle" fontSize={30} fontWeight={800} fill="#0F5BB5">
            Kelelahan Sel Kerucut Retina (Afterimage)
          </text>
          <rect x={110} y={120} width={180} height={180} rx={20} fill="#E53935" stroke={OUTLINE} strokeWidth={4} />
          <text x={200} y={220} textAnchor="middle" fontSize={26} fontWeight={800} fill="#FFFFFF">
            Merah
          </text>
          <rect x={350} y={120} width={180} height={180} rx={20} fill="#43A047" stroke={OUTLINE} strokeWidth={4} />
          <text x={440} y={220} textAnchor="middle" fontSize={26} fontWeight={800} fill="#FFFFFF">
            Hijau (Lelah)
          </text>
          <rect x={590} y={120} width={180} height={180} rx={20} fill="#1E88E5" stroke={OUTLINE} strokeWidth={4} />
          <text x={680} y={220} textAnchor="middle" fontSize={26} fontWeight={800} fill="#FFFFFF">
            Biru (Lelah)
          </text>
          <text x={440} y={385} textAnchor="middle" fontSize={24} fontWeight={700} fill={OUTLINE}>
            Sel kerucut hijau & biru kelelahan → Otak memunculkan warna lawan!
          </text>
        </svg>
      ) : null}
    </div>
  );
};
