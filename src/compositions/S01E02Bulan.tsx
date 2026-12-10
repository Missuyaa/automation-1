import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimatedStatistic } from "../components/AnimatedStatistic";
import { EpisodeOutro } from "../components/EpisodeOutro";
import { OrbitPath } from "../components/OrbitPath";
import { PlanetVisual } from "../components/PlanetVisual";
import { SceneTransition } from "../components/SceneTransition";
import { ScientificLabel } from "../components/ScientificLabel";
import { SpaceCamera } from "../components/SpaceCamera";
import { EpisodeShell } from "../templates/EpisodeShell";
import { THEME } from "../templates/theme";
import { FONTS } from "../templates/typography";
import type { EpisodeProps } from "./S01E01Bumi";

const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  // Cycle through full -> half -> crescent moon rapidly
  const phaseAngle = interpolate(frame, [0, 150], [0, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneTransition fadeInFrames={6} fadeOutFrames={10}>
      <SpaceCamera zoomFrom={0.9} zoomTo={1.12}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <PlanetVisual kind="moon" size={580} sunAngleDeg={phaseAngle} rotationSpeed={0.1} shadowIntensity={0.96} />
        </AbsoluteFill>
      </SpaceCamera>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 220, paddingInline: 64 }}>
        <div
          style={{
            fontFamily: FONTS.heading,
            fontWeight: 700,
            fontSize: 56,
            lineHeight: 1.12,
            textAlign: "center",
            color: THEME.colors.textPrimary,
            textShadow: "0 6px 28px rgba(0,0,0,0.85)",
          }}
        >
          APAKAH BULAN{" "}
          <span style={{ color: THEME.colors.cyan }}>BERUBAH BENTUK?</span>
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene2Sunlight: React.FC = () => {
  const frame = useCurrentFrame();
  const beamX = interpolate(frame % 40, [0, 40], [80, 420]);

  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 230 }}>
          <AnimatedStatistic
            label="Sumber Cahaya Bulan"
            value="Pantulan"
            unit="Sinar Matahari pada permukaan Bulan"
            accentColor={THEME.colors.solarGold}
          />
        </div>

        {/* Sunlight beams from left */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {[780, 880, 980, 1080].map((y, idx) => (
            <React.Fragment key={idx}>
              <line
                x1={30}
                y1={y}
                x2={420}
                y2={y}
                stroke={THEME.colors.solarGold}
                strokeWidth={3.5}
                strokeDasharray="16 10"
                opacity={0.75}
              />
              <circle cx={beamX} cy={y} r={5} fill="#FFF5CC" />
            </React.Fragment>
          ))}
        </svg>

        <div style={{ position: "relative", marginLeft: 160 }}>
          <PlanetVisual kind="moon" size={520} sunAngleDeg={0} shadowIntensity={0.95} rotationSpeed={0.08} />
          <ScientificLabel
            text="Belahan Terang"
            variant="orange"
            style={{ position: "absolute", left: -120, top: 230 }}
          />
          <ScientificLabel
            text="Belahan Gelap"
            variant="cyan"
            style={{ position: "absolute", right: -24, top: 230 }}
          />
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene3OrbitalPhases: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const angle = interpolate(frame, [0, durationInFrames], [0, Math.PI * 2]);
  const centerX = 540;
  const centerY = 920;
  const rx = 310;
  const ry = 310;
  const moonX = centerX + Math.cos(angle) * rx;
  const moonY = centerY + Math.sin(angle) * ry;

  // Phase inset sun angle matches Earth's view of Moon
  const phaseDeg = (angle * 180) / Math.PI;

  return (
    <SceneTransition>
      <AbsoluteFill>
        {/* Sunlight rays from left */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {[680, 800, 920, 1040, 1160].map((y, idx) => (
            <line
              key={idx}
              x1={20}
              y1={y}
              x2={170}
              y2={y}
              stroke={THEME.colors.solarGold}
              strokeWidth={3}
              strokeDasharray="12 10"
              opacity={0.7}
            />
          ))}
        </svg>

        <ScientificLabel
          text="Sinar Matahari →"
          variant="orange"
          style={{ position: "absolute", top: 580, left: 48 }}
        />

        <OrbitPath rx={rx} ry={ry} centerX={centerX} centerY={centerY} strokeColor="rgba(0, 229, 255, 0.4)" />

        {/* Earth at center */}
        <div style={{ position: "absolute", left: centerX - 75, top: centerY - 75 }}>
          <PlanetVisual kind="earth" size={150} sunAngleDeg={0} rotationSpeed={0.6} />
        </div>

        {/* Orbiting Moon */}
        <div style={{ position: "absolute", left: moonX - 42, top: moonY - 42 }}>
          <PlanetVisual kind="moon" size={84} sunAngleDeg={0} shadowIntensity={0.95} rotationSpeed={0} />
        </div>

        {/* Earth-based inset view */}
        <div
          style={{
            position: "absolute",
            top: 220,
            right: 64,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: 20,
            borderRadius: 20,
            backgroundColor: THEME.colors.cardBg,
            border: `1.5px solid ${THEME.colors.cardBorder}`,
          }}
        >
          <span style={{ fontFamily: FONTS.mono, fontSize: 18, color: THEME.colors.cyan, marginBottom: 10 }}>
            TAMPAK DARI BUMI
          </span>
          <PlanetVisual kind="moon" size={150} sunAngleDeg={phaseDeg} shadowIntensity={0.96} rotationSpeed={0} />
        </div>

        <ScientificLabel
          text="Ilustrasi • Tidak sesuai skala"
          variant="disclaimer"
          style={{ position: "absolute", top: 230, left: 64 }}
        />
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene4CycleFact: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const cycleAngle = interpolate(frame, [0, durationInFrames], [180, -180]);

  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 230 }}>
          <AnimatedStatistic
            label="Satu Siklus Fase Bulan"
            value="29,5 Hari"
            unit="Bulan Baru → Bulan Baru berikutnya"
            accentColor={THEME.colors.cyan}
          />
        </div>

        <div style={{ marginTop: 40 }}>
          <PlanetVisual kind="moon" size={520} sunAngleDeg={cycleAngle} shadowIntensity={0.96} rotationSpeed={0.05} />
        </div>

        <ScientificLabel
          text="Bukan disebabkan oleh bayangan Bumi"
          subtext="Bayangan Bumi hanya terjadi saat Gerhana Bulan"
          variant="orange"
          style={{ position: "absolute", bottom: 430 }}
        />
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene5Teaser: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const sunScale = interpolate(frame, [0, durationInFrames], [0.55, 1.25]);

  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 320, transform: `scale(${sunScale})` }}>
          <PlanetVisual kind="sun" size={340} rotationSpeed={0.3} />
        </div>
        <div style={{ position: "absolute", top: 720, width: "100%", height: 500 }}>
          <EpisodeOutro
            headline="Berapa Lama Cahaya Matahari Sampai ke Bumi?"
            subline="Saksikan di Episode 3."
          />
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

export const S01E02Bulan: React.FC<EpisodeProps> = ({ episode, voiceoverFiles }) => {
  const { fps } = useVideoConfig();
  const scenes = episode.scenes;

  return (
    <EpisodeShell
      episode={episode}
      accentColor={THEME.colors.cyan}
      secondaryColor={THEME.colors.electricBlue}
      starSeed={202}
      voiceoverFiles={voiceoverFiles}
    >
      <Sequence from={Math.round(scenes[0].startSec * fps)} durationInFrames={Math.round((scenes[0].endSec - scenes[0].startSec) * fps)}>
        <Scene1Hook />
      </Sequence>
      <Sequence from={Math.round(scenes[1].startSec * fps)} durationInFrames={Math.round((scenes[1].endSec - scenes[1].startSec) * fps)}>
        <Scene2Sunlight />
      </Sequence>
      <Sequence from={Math.round(scenes[2].startSec * fps)} durationInFrames={Math.round((scenes[2].endSec - scenes[2].startSec) * fps)}>
        <Scene3OrbitalPhases />
      </Sequence>
      <Sequence from={Math.round(scenes[3].startSec * fps)} durationInFrames={Math.round((scenes[3].endSec - scenes[3].startSec) * fps)}>
        <Scene4CycleFact />
      </Sequence>
      <Sequence from={Math.round(scenes[4].startSec * fps)} durationInFrames={Math.round((scenes[4].endSec - scenes[4].startSec) * fps)}>
        <Scene5Teaser />
      </Sequence>
    </EpisodeShell>
  );
};
