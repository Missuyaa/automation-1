import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PovHand } from "./PovHands";
import { SupportingCharacterShot } from "./SupportingCast";

const OUTLINE = "#2B1B17";

export const PovE04Visual: React.FC<{ sceneId: string }> = ({ sceneId }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const popIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });

  const GlassOfWater = (
    <g>
      <polygon points="-55,-85 55,-85 44,85 -44,85" fill="rgba(191, 232, 255, 0.72)" stroke={OUTLINE} strokeWidth={5} />
      {/* Ordinary room-temperature water (NO ice cubes!) */}
      <polygon points="-49,-28 49,-28 41,78 -41,78" fill="#60BDF2" opacity={0.8} />
      <path d="M-47,-28 Q0,-22 47,-28" fill="none" stroke="#E0F2FE" strokeWidth={4} />
    </g>
  );

  // SCENE 1: Lalisya in kitchen/dining room holding & tasting ordinary water
  if (sceneId === "s02e04-s1") {
    const approach = interpolate(Math.sin(t * 1.4), [-1, 1], [0, 75]);
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <PovHand
          pose="hold-glass"
          side="right"
          x={540}
          y={1310 - approach}
          angleDeg={-4}
          scale={1.45}
          heldContent={<g transform="translate(0, -10) scale(1.25)">{GlassOfWater}</g>}
        />
        <g transform={`translate(540, 520) scale(${popIn})`}>
          <rect x={-230} y={-55} width={460} height={110} rx={26} fill="#FFFDF8" stroke={OUTLINE} strokeWidth={5} />
          <text x={0} y={12} textAnchor="middle" fontSize={32} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
            Kok rasanya dingin banget?!
          </text>
        </g>
      </svg>
    );
  }

  // SCENE 2: Bimo introduces mint candy/leaf
  if (sceneId === "s02e04-s2") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <SupportingCharacterShot
          character="bimo"
          x={650}
          y={1360}
          scale={1.5}
          facing={-1}
          reaction="reaching"
          lookX={-0.45}
        />
        <PovHand
          pose="grip-object"
          side="left"
          x={280}
          y={1440}
          angleDeg={10}
          scale={1.3}
          heldContent={
            <g>
              <circle cx={0} cy={-20} r={42} fill="#34D399" stroke={OUTLINE} strokeWidth={5} />
              <text x={0} y={-12} textAnchor="middle" fontSize={22} fontWeight={900} fill="#FFFFFF" fontFamily="sans-serif">
                MINT
              </text>
            </g>
          }
        />
      </svg>
    );
  }

  // SCENE 3: Thermometer shows temperature has NOT dropped
  if (sceneId === "s02e04-s3") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <rect x={80} y={380} width={920} height={780} rx={36} fill="rgba(255,253,248,0.96)" stroke={OUTLINE} strokeWidth={6} />
        <text x={540} y={458} textAnchor="middle" fontSize={34} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
          Suhu Air Tetap Sama (~27°C)
        </text>
        <g transform="translate(360, 820) scale(1.7)">{GlassOfWater}</g>
        {/* Thermometer */}
        <g transform="translate(720, 790)">
          <rect x={-26} y={-200} width={52} height={330} rx={26} fill="#F1F5F9" stroke={OUTLINE} strokeWidth={5} />
          <rect x={-12} y={-40} width={24} height={160} rx={12} fill="#F59E0B" />
          <circle cx={0} cy={135} r={40} fill="#F59E0B" stroke={OUTLINE} strokeWidth={5} />
          <text x={0} y={220} textAnchor="middle" fontSize={30} fontWeight={900} fill="#D97706" fontFamily="sans-serif">
            27°C (Normal)
          </text>
        </g>
      </svg>
    );
  }

  // SCENE 4: TRPM8 Sensory Receptor & Menthol
  if (sceneId === "s02e04-s4") {
    const dockY = interpolate(Math.sin(t * 2.8), [-1, 1], [-170, -85]);
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <rect width={1080} height={1920} fill="#CCFBF1" />
        <rect x={60} y={340} width={960} height={880} rx={38} fill="rgba(255,253,248,0.96)" stroke={OUTLINE} strokeWidth={5} />
        <text x={540} y={412} textAnchor="middle" fontSize={34} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
          Reseptor Dingin TRPM8 &amp; Mentol
        </text>
        <g transform="translate(540, 820)">
          <path d="M-360,60 Q0,-40 360,60 L360,210 L-360,210 Z" fill="#FCA5A5" stroke={OUTLINE} strokeWidth={6} />
          <rect x={-75} y={-65} width={150} height={165} rx={22} fill="#0F5BB5" stroke={OUTLINE} strokeWidth={5} />
          <text x={0} y={28} textAnchor="middle" fontSize={30} fontWeight={900} fill="#FFFFFF" fontFamily="sans-serif">
            TRPM8
          </text>
          <circle cx={0} cy={dockY} r={46} fill="#34D399" stroke={OUTLINE} strokeWidth={5} />
          <text x={0} y={dockY + 8} textAnchor="middle" fontSize={24} fontWeight={900} fill="#FFFFFF" fontFamily="sans-serif">
            Mentol
          </text>
        </g>
        {/* Distinction pill: measured temperature vs perceived coldness */}
        <rect x={85} y={1085} width={910} height={90} rx={22} fill="#E0F2FE" stroke="#0284C7" strokeWidth={3.5} />
        <text x={540} y={1123} textAnchor="middle" fontSize={21} fontWeight={900} fill="#0369A1" fontFamily="sans-serif">
          Suhu Air Asli Tetap (27°C) • Reseptor TRPM8 Mengirim Sinyal Dingin!
        </text>
        <text x={540} y={1157} textAnchor="middle" fontSize={22} fontWeight={700} fill="#0F172A" fontFamily="sans-serif">
          Mentol memicu sensor yang sama dengan suhu dingin
        </text>
      </svg>
    );
  }

  // SCENE 5: Brain receives amplified cold signal
  if (sceneId === "s02e04-s5") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <rect x={80} y={390} width={920} height={780} rx={36} fill="rgba(255,253,248,0.96)" stroke={OUTLINE} strokeWidth={6} />
        <text x={540} y={468} textAnchor="middle" fontSize={34} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
          Sinyal Dingin Berlipat ke Otak
        </text>
        <path
          d={`M180,820 L340,820 L400,${620 - Math.sin(t * 10) * 30} L480,960 L560,${610 + Math.cos(t * 10) * 30} L640,940 L720,740 L900,820`}
          fill="none"
          stroke="#0EA5E9"
          strokeWidth={11}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x={540} y={1085} textAnchor="middle" fontSize={28} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
          Otak mengira air jauh lebih dingin dari suhu aslinya!
        </text>
      </svg>
    );
  }

  // SCENE 6: Return to ordinary glass & Bimo + Lalisya
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <SupportingCharacterShot character="bimo" x={700} y={1360} scale={1.45} reaction="smiling" />
      <PovHand
        pose="hold-glass"
        side="left"
        x={270}
        y={1440}
        angleDeg={6}
        scale={1.25}
        heldContent={GlassOfWater}
      />
    </svg>
  );
};
