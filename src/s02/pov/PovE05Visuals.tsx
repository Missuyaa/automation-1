import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { PovHand } from "./PovHands";
import { SupportingCharacterShot } from "./SupportingCast";

const OUTLINE = "#2B1B17";

export const PovE05Visual: React.FC<{ sceneId: string }> = ({ sceneId }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // SCENE 1: Dito introduces colorful optical illustration
  if (sceneId === "s02e05-s1") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <SupportingCharacterShot character="dito" x={670} y={1360} scale={1.52} facing={-1} reaction="pointing" lookX={-0.45} />
        <PovHand
          pose="hold-paper"
          side="left"
          x={280}
          y={1450}
          angleDeg={6}
          scale={1.25}
          heldContent={
            <rect x={-110} y={-75} width={220} height={150} rx={16} fill="#00E5E5" stroke={OUTLINE} strokeWidth={5} />
          }
        />
      </svg>
    );
  }

  // SCENE 2: Real negative-afterimage experiment (20s Cyan fixation -> Pure Neutral White, NO fake afterimage!)
  if (sceneId === "s02e05-s2") {
    const showStimulus = t < 20.0;
    const remainingSec = Math.max(0, Math.ceil(20.0 - t));
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <rect width={1080} height={1920} fill="#E2E8F0" />
        <rect x={80} y={380} width={920} height={760} rx={36} fill="rgba(255,253,248,0.96)" stroke={OUTLINE} strokeWidth={5} />
        <text x={540} y={445} textAnchor="middle" fontSize={30} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
          {showStimulus
            ? `Tatap Titik Hitam 20 Detik (${remainingSec}s)`
            : "Terus Tatap Titik Tengah di Layar Putih Ini!"}
        </text>
        <text x={540} y={482} textAnchor="middle" fontSize={21} fontWeight={700} fill="#475569" fontFamily="sans-serif">
          {showStimulus
            ? "Boleh berkedip normal atau pause video jika perlu"
            : "Perhatikan apakah muncul bayangan kemerahan"}
        </text>
        <rect
          x={180}
          y={505}
          width={720}
          height={475}
          rx={26}
          fill={showStimulus ? "#00E5E5" : "#FFFFFF"}
          stroke={OUTLINE}
          strokeWidth={5}
        />
        <circle cx={540} cy={742} r={14} fill="#000000" />
        <text x={540} y={1075} textAnchor="middle" fontSize={26} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
          {showStimulus ? "Stimulus: Sian (Cyan)" : "Permukaan ini 100% putih polos!"}
        </text>
      </svg>
    );
  }

  // SCENE 3: Labeled illustrative example of what afterimage looks like
  if (sceneId === "s02e05-s3") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <rect x={80} y={390} width={920} height={760} rx={36} fill="rgba(255,253,248,0.96)" stroke={OUTLINE} strokeWidth={6} />
        <text x={540} y={465} textAnchor="middle" fontSize={32} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
          Contoh Ilustrasi Efek Afterimage
        </text>
        <rect x={240} y={530} width={600} height={380} rx={24} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={4} />
        <rect x={290} y={575} width={500} height={290} rx={18} fill="#FBCFE8" opacity={0.75} />
        <circle cx={540} cy={720} r={10} fill="#000000" />
        <text x={540} y={1035} textAnchor="middle" fontSize={24} fontWeight={700} fill={OUTLINE} fontFamily="sans-serif">
          Ilustrasi berlabel: bayangan kemerahan yang mungkin dipersepsikan
        </text>
      </svg>
    );
  }

  // SCENE 4: Simplified Retinal Cone Adaptation Diagram
  if (sceneId === "s02e05-s4") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <rect width={1080} height={1920} fill="#E0F2FE" />
        <rect x={60} y={350} width={960} height={860} rx={38} fill="rgba(255,253,248,0.96)" stroke={OUTLINE} strokeWidth={5} />
        <text x={540} y={425} textAnchor="middle" fontSize={34} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
          Adaptasi Sel Kerucut Retina
        </text>
        <g transform="translate(230, 740)">
          <rect x={-100} y={-160} width={200} height={260} rx={24} fill="#EF4444" stroke={OUTLINE} strokeWidth={5} />
          <text x={0} y={-20} textAnchor="middle" fontSize={30} fontWeight={900} fill="#FFFFFF" fontFamily="sans-serif">
            Merah
          </text>
          <text x={0} y={35} textAnchor="middle" fontSize={24} fontWeight={800} fill="#FFFFFF" fontFamily="sans-serif">
            (Segar / Kuat)
          </text>
        </g>
        <g transform="translate(540, 740)">
          <rect x={-100} y={-160} width={200} height={260} rx={24} fill="#22C55E" opacity={0.45} stroke={OUTLINE} strokeWidth={5} />
          <text x={0} y={-20} textAnchor="middle" fontSize={30} fontWeight={900} fill={OUTLINE} fontFamily="sans-serif">
            Hijau
          </text>
          <text x={0} y={35} textAnchor="middle" fontSize={24} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
            (Lelah)
          </text>
        </g>
        <g transform="translate(850, 740)">
          <rect x={-100} y={-160} width={200} height={260} rx={24} fill="#3B82F6" opacity={0.45} stroke={OUTLINE} strokeWidth={5} />
          <text x={0} y={-20} textAnchor="middle" fontSize={30} fontWeight={900} fill={OUTLINE} fontFamily="sans-serif">
            Biru
          </text>
          <text x={0} y={35} textAnchor="middle" fontSize={24} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
            (Lelah)
          </text>
        </g>
        <text x={540} y={1135} textAnchor="middle" fontSize={26} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
          Proses warna berlawanan dapat memicu persepsi bayangan kemerahan!
        </text>
      </svg>
    );
  }

  // SCENE 5: Opponent-process interpretation
  if (sceneId === "s02e05-s5") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <SupportingCharacterShot character="dito" x={680} y={1360} scale={1.45} reaction="surprised" />
        <PovHand pose="pointing" side="left" x={290} y={1450} angleDeg={14} scale={1.25} />
      </svg>
    );
  }

  // SCENE 6: Season 2 Finale with All Four Friends!
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <SupportingCharacterShot character="bimo" x={165} y={1360} scale={1.08} reaction="laughing" />
      <SupportingCharacterShot character="lalisya" x={420} y={1360} scale={1.18} reaction="smiling" />
      <SupportingCharacterShot character="rara" x={675} y={1360} scale={1.16} reaction="nodding" />
      <SupportingCharacterShot character="dito" x={915} y={1360} scale={1.16} reaction="smiling" />
    </svg>
  );
};
