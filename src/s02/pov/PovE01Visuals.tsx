import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PovHand } from "./PovHands";
import { SupportingCharacterShot } from "./SupportingCast";

const OUTLINE = "#2B1B17";

export interface PovE01VisualProps {
  sceneId: string;
  speechEnergy: number;
  sceneDurationFrames: number;
}

const SmartphoneGraphic: React.FC<{
  t: number;
  speechEnergy: number;
  mode: "recording" | "playback" | "idle";
  progress: number;
}> = ({ t, speechEnergy, mode, progress }) => (
  <g>
    <rect x={-135} y={-250} width={270} height={470} rx={36} fill="#1E2536" stroke={OUTLINE} strokeWidth={6} />
    <rect x={-120} y={-232} width={240} height={434} rx={26} fill="#F7FAFF" stroke="#111622" strokeWidth={2.5} />
    <rect x={-42} y={-222} width={84} height={10} rx={5} fill="#1E2536" />
    <text x={0} y={-180} textAnchor="middle" fontSize={18} fontWeight={800} fill="#1E2536" fontFamily="sans-serif">
      Rekaman_Suara_01.wav
    </text>
    <text
      x={0}
      y={-154}
      textAnchor="middle"
      fontSize={15}
      fontWeight={800}
      fill={mode === "recording" ? "#DC2626" : "#0F5BB5"}
      fontFamily="sans-serif"
    >
      {mode === "recording" ? "● MEREKAM..." : mode === "playback" ? "▶ DIPUTAR" : "SIAP"}
    </text>

    {/* Waveform box */}
    <rect x={-102} y={-130} width={204} height={175} rx={16} fill="#0F172A" stroke="#25324D" strokeWidth={3} />
    {Array.from({ length: 15 }).map((_, i) => {
      const wave = 0.2 + speechEnergy * 0.78 * (0.45 + 0.55 * Math.abs(Math.sin(t * 14 + i * 0.65)));
      const h = 16 + wave * 115;
      return (
        <rect
          key={i}
          x={-88 + i * 12}
          y={-42 - h / 2}
          width={7}
          height={h}
          rx={3.5}
          fill={mode === "recording" ? "#F87171" : "#38BDF8"}
        />
      );
    })}

    {/* Scrubber */}
    <rect x={-92} y={68} width={184} height={8} rx={4} fill="#CBD5E1" />
    <rect x={-92} y={68} width={Math.max(12, progress * 184)} height={8} rx={4} fill="#0F5BB5" />

    {/* Record / Play button */}
    <circle cx={0} cy={138} r={34} fill={mode === "recording" ? "#DC2626" : "#0F5BB5"} stroke={OUTLINE} strokeWidth={4} />
    {mode === "recording" ? (
      <circle cx={0} cy={138} r={13} fill="#FFFFFF" />
    ) : (
      <polygon points="-10,122 16,138 -10,154" fill="#FFFFFF" />
    )}
  </g>
);

export const PovE01Visual: React.FC<PovE01VisualProps> = ({
  sceneId,
  speechEnergy,
  sceneDurationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const popIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });

  // SCENE 1: Lalisya grips smartphone, taps record/play, waveform responds, reacts with surprise!
  if (sceneId === "s02e01-s1") {
    const mode = t < 2.2 ? "recording" : "playback";
    const tapProgress = interpolate(t, [1.8, 2.2, 2.6], [0, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const surpriseShake = t > 2.4 ? Math.sin((t - 2.4) * 18) * Math.max(0, 1 - (t - 2.4) * 0.7) * 8 : 0;

    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {/* Left hand physically gripping smartphone */}
        <PovHand
          pose="hold-smartphone"
          side="left"
          x={465}
          y={1330 + surpriseShake}
          angleDeg={-4 + Math.sin(t * 2) * 1.5}
          scale={1.45}
          heldContent={
            <SmartphoneGraphic
              t={t}
              speechEnergy={speechEnergy}
              mode={mode}
              progress={Math.min(1, frame / Math.max(1, sceneDurationFrames))}
            />
          }
        />

        {/* Right pointing finger tapping the record/play button */}
        <PovHand
          pose="tap-smartphone"
          side="right"
          x={650 - tapProgress * 95}
          y={1530 - tapProgress * 185}
          angleDeg={-22}
          scale={1.25}
        />

        {/* Surprise reaction badge after playback starts */}
        {t > 2.3 ? (
          <g transform={`translate(250, 560) rotate(-10) scale(${popIn})`}>
            <rect x={-110} y={-44} width={220} height={88} rx={26} fill="#FFD54F" stroke={OUTLINE} strokeWidth={5} />
            <text x={0} y={14} textAnchor="middle" fontSize={40} fontWeight={900} fill={OUTLINE} fontFamily="sans-serif">
              HAH?!
            </text>
          </g>
        ) : null}
      </svg>
    );
  }

  // SCENE 2: Rara appears in living room, comparing Lalisya's live voice vs smartphone recording!
  if (sceneId === "s02e01-s2") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {/* Rara medium shot reacting & pointing toward smartphone */}
        <SupportingCharacterShot
          character="rara"
          x={660}
          y={1365}
          scale={1.55}
          reaction={t < 3.5 ? "thinking" : "pointing"}
          lookX={-0.45}
        />

        {/* OTS foreground Lalisya hand holding smartphone on left */}
        <PovHand
          pose="hold-smartphone"
          side="left"
          x={250}
          y={1520}
          angleDeg={10}
          scale={1.15}
          heldContent={<SmartphoneGraphic t={t} speechEnergy={speechEnergy} mode="playback" progress={0.65} />}
        />
      </svg>
    );
  }

  // SCENE 3: Interactive 3-second Ear-Covering Experiment
  if (sceneId === "s02e01-s3") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {/* Lalisya OTS/front demonstration covering ears with both hands */}
        <SupportingCharacterShot
          character="lalisya"
          x={540}
          y={1360}
          scale={1.55}
          reaction="curious"
        />
        {/* Concentric skull resonance ripples */}
        {[0, 1, 2, 3].map((i) => {
          const p = (t * 0.9 + i * 0.25) % 1;
          return (
            <circle
              key={i}
              cx={540}
              cy={770}
              r={125 + p * 260}
              fill="none"
              stroke="#F59E0B"
              strokeWidth={7 * (1 - p)}
              opacity={(1 - p) * 0.8}
            />
          );
        })}
        {/* Interactive prompt pill */}
        <g transform={`translate(540, 1465) scale(${popIn})`}>
          <rect x={-390} y={-72} width={780} height={144} rx={28} fill="#FFFDF8" stroke={OUTLINE} strokeWidth={5} />
          <text x={0} y={-14} textAnchor="middle" fontSize={32} fontWeight={900} fill="#D97706" fontFamily="sans-serif">
            COBA TUTUP KEDUA TELINGAMU!
          </text>
          <text x={0} y={36} textAnchor="middle" fontSize={28} fontWeight={700} fill={OUTLINE} fontFamily="sans-serif">
            Suara tetap bergema lewat tulang kepala
          </text>
        </g>
      </svg>
    );
  }

  // SCENE 4: Detailed Educational Head & Ear Illustration (Air Conduction vs Bone Conduction)
  if (sceneId === "s02e01-s4") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <rect width={1080} height={1920} fill="#FFEDD5" />
        <rect x={60} y={320} width={960} height={980} rx={38} fill="rgba(255,253,248,0.96)" stroke={OUTLINE} strokeWidth={5} />
        <text x={540} y={392} textAnchor="middle" fontSize={35} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
          Konduksi Udara vs. Konduksi Tulang
        </text>
        <g transform="translate(540, 745)">
          <path
            d="M-130,-190 C20,-215 155,-145 170,-25 L198,28 C202,48 182,62 162,64 L165,125 C155,190 75,215 -25,210 L-45,270 L-165,270 L-155,145 C-215,90 -230,-110 -130,-190 Z"
            fill="#F9D5B5"
            stroke={OUTLINE}
            strokeWidth={6}
          />
          <path d="M-110,-155 C10,-175 115,-120 132,-20" fill="none" stroke="#E5B891" strokeWidth={24} strokeLinecap="round" />
          <ellipse cx={25} cy={205} rx={36} ry={18} fill="#EF4444" stroke={OUTLINE} strokeWidth={4} />
          <text x={145} y={222} fontSize={24} fontWeight={800} fill="#B91C1C" fontFamily="sans-serif">
            Pita Suara
          </text>
          <circle cx={-70} cy={15} r={34} fill="#F59E0B" stroke={OUTLINE} strokeWidth={5} />
          <path d="M-70,15 m-14,0 a14,14 0 1,0 28,0 a10,10 0 1,0 -20,0" fill="none" stroke="#FFFFFF" strokeWidth={4} />
          <text x={-230} y={-20} fontSize={24} fontWeight={800} fill="#B45309" fontFamily="sans-serif">
            Koklea
          </text>

          {[0, 1, 2].map((i) => {
            const p = (t * 1.1 + i * 0.33) % 1;
            const cx = interpolate(p, [0, 0.5, 1], [210, 180, -70]);
            const cy = interpolate(p, [0, 0.5, 1], [95, -240, 15]);
            return <circle key={i} cx={cx} cy={cy} r={14} fill="#0F5BB5" opacity={0.9} />;
          })}
          <path d="M205,95 C260,-180 40,-275 -70,-20" fill="none" stroke="#0F5BB5" strokeWidth={7} strokeDasharray="18 12" />

          {[0, 1, 2].map((i) => {
            const p = (t * 1.45 + i * 0.33) % 1;
            const cx = interpolate(p, [0, 1], [15, -70]);
            const cy = interpolate(p, [0, 1], [190, 25]);
            return <circle key={i} cx={cx} cy={cy} r={16} fill="#EF4444" opacity={0.92} />;
          })}
          <path d="M15,190 Q-35,110 -70,35" fill="none" stroke="#EF4444" strokeWidth={8} strokeLinecap="round" />
        </g>

        <rect x={95} y={1095} width={425} height={150} rx={24} fill="#EFF6FF" stroke="#0F5BB5" strokeWidth={4} />
        <text x={307} y={1155} textAnchor="middle" fontSize={27} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
          1. Konduksi Udara
        </text>
        <text x={307} y={1205} textAnchor="middle" fontSize={23} fontWeight={700} fill="#1E293B" fontFamily="sans-serif">
          Lewat udara ke telinga luar
        </text>

        <rect x={560} y={1095} width={425} height={150} rx={24} fill="#FEF2F2" stroke="#DC2626" strokeWidth={4} />
        <text x={772} y={1155} textAnchor="middle" fontSize={27} fontWeight={900} fill="#DC2626" fontFamily="sans-serif">
          2. Konduksi Tulang
        </text>
        <text x={772} y={1205} textAnchor="middle" fontSize={23} fontWeight={700} fill="#1E293B" fontFamily="sans-serif">
          Getaran tulang → lebih berat!
        </text>
      </svg>
    );
  }

  // SCENE 5: Split-Screen Comparison (Your Head vs Microphone Recording)
  if (sceneId === "s02e01-s5") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(290, 790) scale(${popIn})`}>
          <rect x={-215} y={-280} width={430} height={560} rx={32} fill="#FFFDF8" stroke={OUTLINE} strokeWidth={5} />
          <text x={0} y={-215} textAnchor="middle" fontSize={30} fontWeight={900} fill="#DC2626" fontFamily="sans-serif">
            Di Kepalamu
          </text>
          {[0.88, 0.82, 0.65, 0.58, 0.48].map((lvl, i) => {
            const h = (lvl + speechEnergy * 0.16) * 240;
            return <rect key={i} x={-145 + i * 62} y={135 - h} width={42} height={h} rx={10} fill={i < 2 ? "#EF4444" : "#3B82F6"} />;
          })}
          <text x={0} y={195} textAnchor="middle" fontSize={25} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
            Udara + Getaran Tulang
          </text>
          <text x={0} y={232} textAnchor="middle" fontSize={23} fontWeight={700} fill="#DC2626" fontFamily="sans-serif">
            (Lebih Hangat &amp; Dalam)
          </text>
        </g>

        <g transform={`translate(790, 790) scale(${popIn})`}>
          <rect x={-215} y={-280} width={430} height={560} rx={32} fill="#FFFDF8" stroke={OUTLINE} strokeWidth={5} />
          <text x={0} y={-215} textAnchor="middle" fontSize={30} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
            Rekaman HP
          </text>
          {[0.32, 0.44, 0.68, 0.72, 0.58].map((lvl, i) => {
            const h = (lvl + speechEnergy * 0.16) * 240;
            return <rect key={i} x={-145 + i * 62} y={135 - h} width={42} height={h} rx={10} fill="#0F5BB5" />;
          })}
          <text x={0} y={195} textAnchor="middle" fontSize={25} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
            100% Konduksi Udara
          </text>
          <text x={0} y={232} textAnchor="middle" fontSize={23} fontWeight={700} fill="#0F5BB5" fontFamily="sans-serif">
            (Suara Asli Bagi Orang Lain)
          </text>
        </g>
      </svg>
    );
  }

  // SCENE 6: Return to Smartphone & Rara's Happy Reaction + S02E02 Teaser
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <SupportingCharacterShot
        character="rara"
        x={680}
        y={1360}
        scale={1.5}
        reaction="nodding"
        lookX={-0.4}
      />
      <PovHand
        pose="hold-smartphone"
        side="left"
        x={245}
        y={1520}
        angleDeg={8}
        scale={1.15}
        heldContent={<SmartphoneGraphic t={t} speechEnergy={speechEnergy} mode="idle" progress={1} />}
      />
    </svg>
  );
};
