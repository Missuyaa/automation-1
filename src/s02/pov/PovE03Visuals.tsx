import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PovHand } from "./PovHands";
import { SupportingCharacterShot } from "./SupportingCast";

const OUTLINE = "#2B1B17";

export const PovE03Visual: React.FC<{ sceneId: string }> = ({ sceneId }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const popIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });

  const PaperCard = (
    <g>
      <rect x={-170} y={-105} width={340} height={210} rx={16} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={5} />
      <path d="M-85,-22 L-85,22 M-107,0 L-63,0" stroke={OUTLINE} strokeWidth={10} strokeLinecap="round" />
      <circle cx={85} cy={0} r={18} fill="#DC2626" />
    </g>
  );

  // SCENE 1: Rara introduces paper card with + and dot
  if (sceneId === "s02e03-s1") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <SupportingCharacterShot
          character="rara"
          x={650}
          y={1360}
          scale={1.55}
          reaction="pointing"
          lookX={-0.4}
          heldProp={<g transform="scale(0.42)">{PaperCard}</g>}
        />
        <g transform={`translate(280, 950) rotate(-4) scale(${popIn * 0.95})`}>{PaperCard}</g>
      </svg>
    );
  }

  // SCENE 2: Lalisya holds the card with proper hands
  if (sceneId === "s02e03-s2") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <PovHand
          pose="hold-paper"
          side="right"
          x={540}
          y={1320}
          angleDeg={Math.sin(t * 1.8) * 2}
          scale={1.5}
          heldContent={<g transform="translate(0, -100) scale(1.25)">{PaperCard}</g>}
        />
      </svg>
    );
  }

  // SCENE 3: First-person interactive experiment (DO NOT hide the dot!)
  if (sceneId === "s02e03-s3") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <rect width={1080} height={1920} fill="#FEF9C3" />
        <g transform="translate(540, 820)">
          <rect x={-420} y={-230} width={840} height={460} rx={30} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={6} />
          <text x={0} y={-165} textAnchor="middle" fontSize={28} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
            TUTUP MATA KIRI • FOKUS KE TANDA (+)
          </text>
          {/* Stationary + and red dot for genuine viewer optical test */}
          <path d="M-210,-40 L-210,40 M-250,0 L-170,0" stroke={OUTLINE} strokeWidth={14} strokeLinecap="round" />
          <circle cx={210} cy={0} r={28} fill="#DC2626" />
          <text x={0} y={175} textAnchor="middle" fontSize={26} fontWeight={700} fill="#475569" fontFamily="sans-serif">
            Dekatkan atau jauhkan layar perlahan dari wajahmu!
          </text>
        </g>
      </svg>
    );
  }

  // SCENE 4: Illustrated Eye & Retina highlighting Optic Disc
  if (sceneId === "s02e03-s4") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <rect width={1080} height={1920} fill="#FEF9C3" />
        <rect x={60} y={340} width={960} height={880} rx={38} fill="rgba(255,253,248,0.96)" stroke={OUTLINE} strokeWidth={5} />
        <text x={540} y={412} textAnchor="middle" fontSize={34} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
          Titik Buta (Optic Disc) di Retina
        </text>
        <g transform="translate(460, 770)">
          <circle cx={0} cy={0} r={195} fill="#FFFDF8" stroke={OUTLINE} strokeWidth={7} />
          <path d="M0,-180 A180,180 0 1,1 0,180" fill="none" stroke="#E8831C" strokeWidth={16} />
          {/* Optic nerve exit */}
          <rect x={165} y={-36} width={175} height={72} fill="#F5B935" stroke={OUTLINE} strokeWidth={5} />
          <circle cx={182} cy={0} r={24} fill="#DC2626" />
          {/* Light rays */}
          <line x1={-280} y1={-90} x2={175} y2={0} stroke="#F59E0B" strokeWidth={6} strokeDasharray="16 10" />
          <line x1={-280} y1={90} x2={175} y2={0} stroke="#F59E0B" strokeWidth={6} strokeDasharray="16 10" />
          <text x={255} y={-55} textAnchor="middle" fontSize={23} fontWeight={900} fill="#DC2626" fontFamily="sans-serif">
            Saraf Optik
          </text>
          <text x={255} y={72} textAnchor="middle" fontSize={21} fontWeight={700} fill={OUTLINE} fontFamily="sans-serif">
            Tanpa Fotoreseptor
          </text>
        </g>
        <text x={540} y={1145} textAnchor="middle" fontSize={27} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
          Area keluarnya saraf optik tidak punya sel penangkap cahaya
        </text>
      </svg>
    );
  }

  // SCENE 5: Brain fills in missing background pattern
  if (sceneId === "s02e03-s5") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <rect x={80} y={390} width={920} height={780} rx={36} fill="rgba(255,253,248,0.96)" stroke={OUTLINE} strokeWidth={6} />
        <text x={540} y={465} textAnchor="middle" fontSize={34} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
          Otak Menambal Celah Penglihatan
        </text>
        <g transform="translate(540, 780)">
          <rect x={-320} y={-170} width={640} height={340} rx={24} fill="#E0F2FE" stroke={OUTLINE} strokeWidth={5} />
          <line x1={-300} y1={0} x2={300} y2={0} stroke="#0F5BB5" strokeWidth={14} strokeDasharray={t % 2 < 1 ? "24 14" : "none"} />
          <text x={0} y={120} textAnchor="middle" fontSize={26} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
            Otak mengisi pola sekitar + dibantu mata satunya!
          </text>
        </g>
      </svg>
    );
  }

  // SCENE 6: Return to Rara & Lalisya's discovery
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <SupportingCharacterShot character="lalisya" x={340} y={1360} scale={1.4} reaction="smiling" />
      <SupportingCharacterShot character="rara" x={740} y={1360} scale={1.42} reaction="nodding" />
    </svg>
  );
};
