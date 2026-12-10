import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimatedStatistic } from "../components/AnimatedStatistic";
import { EpisodeOutro } from "../components/EpisodeOutro";
import { PlanetVisual } from "../components/PlanetVisual";
import { SceneTransition } from "../components/SceneTransition";
import { ScientificLabel } from "../components/ScientificLabel";
import { SpaceCamera } from "../components/SpaceCamera";
import { EpisodeShell } from "../templates/EpisodeShell";
import { THEME } from "../templates/theme";
import { FONTS } from "../templates/typography";
import type { EpisodeData } from "../types/episode";

export type EpisodeProps = {
  episode: EpisodeData;
  voiceoverFiles?: Record<string, string>;
} & Record<string, unknown>;

const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titlePop = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 120 } });

  return (
    <SceneTransition fadeInFrames={6} fadeOutFrames={10}>
      <SpaceCamera zoomFrom={0.72} zoomTo={1.18}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <PlanetVisual kind="earth" size={640} sunAngleDeg={-15} axialTiltDeg={23.4} rotationSpeed={0.8} />
        </AbsoluteFill>
      </SpaceCamera>
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "flex-start",
          paddingTop: 220,
          paddingInline: 64,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.heading,
            fontWeight: 700,
            fontSize: 64,
            lineHeight: 1.08,
            textAlign: "center",
            color: THEME.colors.textPrimary,
            transform: `scale(${0.9 + titlePop * 0.1})`,
            textShadow: "0 6px 32px rgba(0, 0, 0, 0.85)",
          }}
        >
          BUMI TERUS{" "}
          <span style={{ color: THEME.colors.cyan }}>BERPUTAR!</span>
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene2Explanation: React.FC = () => {
  const frame = useCurrentFrame();
  const arrowShift = interpolate(frame % 45, [0, 45], [-60, 60]);

  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        {/* Sunlight rays from left */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {[620, 740, 860, 980, 1100].map((y, idx) => (
            <line
              key={idx}
              x1={40}
              y1={y}
              x2={270}
              y2={y}
              stroke={THEME.colors.solarGold}
              strokeWidth={3}
              strokeDasharray="14 10"
              opacity={0.75}
            />
          ))}
        </svg>

        <ScientificLabel
          text="Sinar Matahari"
          variant="orange"
          style={{ position: "absolute", top: 530, left: 56 }}
        />

        <SpaceCamera zoomFrom={1.0} zoomTo={1.06}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", top: -60 }}>
            <PlanetVisual
              kind="earth"
              size={580}
              sunAngleDeg={0}
              axialTiltDeg={23.4}
              showAxis
              rotationSpeed={0.9}
            />
            {/* West -> East rotation arrow overlay */}
            <svg width={540} height={160} style={{ position: "absolute", pointerEvents: "none" }}>
              <path
                d="M 80 80 Q 270 135 460 80"
                fill="none"
                stroke={THEME.colors.cyan}
                strokeWidth={5}
                strokeLinecap="round"
              />
              <polygon points="462,80 438,66 442,96" fill={THEME.colors.cyan} />
              <circle cx={270 + arrowShift} cy={104} r={6} fill="#FFFFFF" opacity={0.85} />
            </svg>
          </AbsoluteFill>
        </SpaceCamera>

        <div style={{ position: "absolute", top: 240, left: 64, right: 64, display: "flex", justifyContent: "center" }}>
          <AnimatedStatistic
            label="Arah Rotasi Bumi"
            value="Barat → Timur"
            unit="Kemiringan sumbu 23,4°"
            accentColor={THEME.colors.cyan}
          />
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene3DayNight: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const clockDeg = interpolate(frame, [0, durationInFrames], [0, 360]);

  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 230 }}>
          <AnimatedStatistic
            label="Siklus Siang & Malam"
            value="~24 Jam"
            unit="Satu rotasi penuh relatif Matahari"
            accentColor={THEME.colors.solarGold}
          />
        </div>

        <div style={{ position: "relative", marginTop: 40 }}>
          <PlanetVisual
            kind="earth"
            size={600}
            sunAngleDeg={0}
            axialTiltDeg={23.4}
            rotationSpeed={1.1}
            shadowIntensity={0.94}
          />
          <ScientificLabel
            text="SIANG"
            variant="orange"
            style={{ position: "absolute", left: -24, top: 260 }}
          />
          <ScientificLabel
            text="MALAM"
            variant="cyan"
            style={{ position: "absolute", right: -24, top: 260 }}
          />
        </div>

        {/* Rotating 24h clock indicator */}
        <div
          style={{
            position: "absolute",
            bottom: 430,
            display: "flex",
            alignItems: "center",
            gap: 20,
            padding: "14px 24px",
            borderRadius: 16,
            backgroundColor: THEME.colors.cardBg,
            border: `1px solid ${THEME.colors.cardBorder}`,
          }}
        >
          <svg width={64} height={64} viewBox="0 0 64 64">
            <circle cx={32} cy={32} r={28} fill="none" stroke={THEME.colors.cyan} strokeWidth={3} />
            <line
              x1={32}
              y1={32}
              x2={32 + Math.sin((clockDeg * Math.PI) / 180) * 20}
              y2={32 - Math.cos((clockDeg * Math.PI) / 180) * 20}
              stroke={THEME.colors.solarOrange}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <circle cx={32} cy={32} r={4} fill="#FFFFFF" />
          </svg>
          <span style={{ fontFamily: FONTS.mono, fontSize: 26, fontWeight: 700, color: THEME.colors.textPrimary }}>
            SIKLUS 24 JAM
          </span>
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene4TrainAnalogy: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const trackShift = (frame * 14) % 120;
  const trainSlide = interpolate(frame, [0, 30], [-140, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const earthFloat = interpolate(frame, [0, durationInFrames], [0, -25]);

  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingInline: 64 }}>
        <div
          style={{
            position: "absolute",
            top: 230,
            fontFamily: FONTS.heading,
            fontWeight: 700,
            fontSize: 44,
            textAlign: "center",
            color: THEME.colors.textPrimary,
          }}
        >
          KERANGKA ACUAN{" "}
          <span style={{ color: THEME.colors.cyan }}>BERSAMA</span>
        </div>

        {/* Moving train illustration */}
        <div
          style={{
            width: 860,
            height: 260,
            borderRadius: 28,
            backgroundColor: "rgba(10, 20, 48, 0.85)",
            border: `1.5px solid ${THEME.colors.cardBorder}`,
            position: "relative",
            overflow: "hidden",
            marginTop: -60,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width={860} height={260} style={{ transform: `translateX(${trainSlide}px)` }}>
            {/* Track */}
            <line x1={0} y1={215} x2={860} y2={215} stroke={THEME.colors.textMuted} strokeWidth={4} />
            {Array.from({ length: 9 }).map((_, i) => (
              <rect
                key={i}
                x={i * 120 - trackShift}
                y={215}
                width={48}
                height={10}
                fill={THEME.colors.cyan}
                opacity={0.5}
              />
            ))}
            {/* Train cabin */}
            <rect x={170} y={70} width={520} height={125} rx={24} fill="#142A5E" stroke={THEME.colors.cyan} strokeWidth={3} />
            <rect x={215} y={96} width={110} height={58} rx={10} fill="#07112B" stroke="#4DC4FF" strokeWidth={2} />
            <rect x={375} y={96} width={110} height={58} rx={10} fill="#07112B" stroke="#4DC4FF" strokeWidth={2} />
            <rect x={535} y={96} width={110} height={58} rx={10} fill="#07112B" stroke="#4DC4FF" strokeWidth={2} />
            {/* Passenger silhouette inside */}
            <circle cx={430} cy={118} r={12} fill={THEME.colors.solarGold} />
            <path d="M 414 152 Q 430 130 446 152" fill={THEME.colors.solarGold} />
            {/* Wheels */}
            <circle cx={250} cy={202} r={14} fill={THEME.colors.textSecondary} />
            <circle cx={340} cy={202} r={14} fill={THEME.colors.textSecondary} />
            <circle cx={520} cy={202} r={14} fill={THEME.colors.textSecondary} />
            <circle cx={610} cy={202} r={14} fill={THEME.colors.textSecondary} />
          </svg>
        </div>

        {/* Comparison with Earth */}
        <div
          style={{
            marginTop: 48,
            display: "flex",
            alignItems: "center",
            gap: 32,
            transform: `translateY(${earthFloat}px)`,
          }}
        >
          <PlanetVisual kind="earth" size={200} sunAngleDeg={0} rotationSpeed={0.8} />
          <div style={{ maxWidth: 520 }}>
            <div style={{ fontFamily: FONTS.heading, fontSize: 30, fontWeight: 700, color: THEME.colors.cyan }}>
              Ikut Bergerak Bersama Bumi
            </div>
            <div style={{ fontFamily: FONTS.body, fontSize: 23, color: THEME.colors.textSecondary, marginTop: 8 }}>
              Udara, lautan, dan kita semua bergerak dengan kecepatan rotasi yang konstan dan mulus.
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene5Teaser: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const moonScale = interpolate(frame, [0, durationInFrames], [0.45, 1.15]);

  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 340, transform: `scale(${moonScale})` }}>
          <PlanetVisual kind="moon" size={320} sunAngleDeg={-25} rotationSpeed={0.2} />
        </div>
        <div style={{ position: "absolute", top: 720, width: "100%", height: 500 }}>
          <EpisodeOutro
            headline="Kenapa Bentuk Bulan Selalu Berubah?"
            subline="Kita ungkap jawabannya di Episode 2."
          />
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

export const S01E01Bumi: React.FC<EpisodeProps> = ({ episode, voiceoverFiles }) => {
  const { fps } = useVideoConfig();
  const scenes = episode.scenes;

  return (
    <EpisodeShell
      episode={episode}
      accentColor={THEME.colors.electricBlue}
      secondaryColor={THEME.colors.cyan}
      starSeed={101}
      voiceoverFiles={voiceoverFiles}
    >
      <Sequence from={Math.round(scenes[0].startSec * fps)} durationInFrames={Math.round((scenes[0].endSec - scenes[0].startSec) * fps)}>
        <Scene1Hook />
      </Sequence>
      <Sequence from={Math.round(scenes[1].startSec * fps)} durationInFrames={Math.round((scenes[1].endSec - scenes[1].startSec) * fps)}>
        <Scene2Explanation />
      </Sequence>
      <Sequence from={Math.round(scenes[2].startSec * fps)} durationInFrames={Math.round((scenes[2].endSec - scenes[2].startSec) * fps)}>
        <Scene3DayNight />
      </Sequence>
      <Sequence from={Math.round(scenes[3].startSec * fps)} durationInFrames={Math.round((scenes[3].endSec - scenes[3].startSec) * fps)}>
        <Scene4TrainAnalogy />
      </Sequence>
      <Sequence from={Math.round(scenes[4].startSec * fps)} durationInFrames={Math.round((scenes[4].endSec - scenes[4].startSec) * fps)}>
        <Scene5Teaser />
      </Sequence>
    </EpisodeShell>
  );
};
