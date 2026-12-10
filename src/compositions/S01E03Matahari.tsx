import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimatedStatistic } from "../components/AnimatedStatistic";
import { EpisodeOutro } from "../components/EpisodeOutro";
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
  const minutesAgo = Math.round(interpolate(frame, [0, 120], [0, 8]));

  return (
    <SceneTransition fadeInFrames={6} fadeOutFrames={10}>
      <SpaceCamera zoomFrom={0.95} zoomTo={1.2}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <PlanetVisual kind="sun" size={640} rotationSpeed={0.25} />
        </AbsoluteFill>
      </SpaceCamera>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 220, paddingInline: 64 }}>
        <div
          style={{
            fontFamily: FONTS.heading,
            fontWeight: 700,
            fontSize: 58,
            lineHeight: 1.1,
            textAlign: "center",
            color: THEME.colors.textPrimary,
            textShadow: "0 6px 28px rgba(0,0,0,0.85)",
          }}
        >
          CAHAYA DARI{" "}
          <span style={{ color: THEME.colors.solarGold }}>MASA LALU</span>
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: FONTS.mono,
            fontSize: 28,
            fontWeight: 700,
            color: THEME.colors.cyan,
            padding: "8px 20px",
            borderRadius: 999,
            backgroundColor: "rgba(5, 11, 26, 0.78)",
            border: `1px solid ${THEME.colors.cyan}66`,
          }}
        >
          T - 00:0{minutesAgo}:20
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene2Distance: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const lineProgress = interpolate(frame, [10, durationInFrames * 0.7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 230 }}>
          <AnimatedStatistic
            label="Jarak Rata-Rata (1 AU)"
            value="150.000.000 km"
            unit="Matahari ke Bumi"
            accentColor={THEME.colors.solarGold}
          />
        </div>

        <ScientificLabel
          text="Ilustrasi • Tidak sesuai skala"
          variant="disclaimer"
          style={{ position: "absolute", top: 455 }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: 900,
            marginTop: 80,
            position: "relative",
          }}
        >
          <PlanetVisual kind="sun" size={260} rotationSpeed={0.25} />
          <svg width={440} height={80}>
            <line
              x1={10}
              y1={40}
              x2={10 + 420 * lineProgress}
              y2={40}
              stroke={THEME.colors.cyan}
              strokeWidth={4}
              strokeDasharray="10 8"
            />
          </svg>
          <PlanetVisual kind="earth" size={140} sunAngleDeg={0} rotationSpeed={0.6} />
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene3SpeedOfLight: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(frame, [0, durationInFrames - 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const totalSec = Math.round(p * 500); // 8m 20s = 500s
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const timerStr = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 230 }}>
          <AnimatedStatistic
            label="Waktu Tempuh Cahaya"
            value={timerStr}
            unit="Kecepatan ~300.000 km/detik"
            accentColor={THEME.colors.cyan}
          />
        </div>

        {/* Light photon traveling from Sun (left) to Earth (right) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: 920,
            marginTop: 80,
            position: "relative",
          }}
        >
          <PlanetVisual kind="sun" size={200} rotationSpeed={0.2} />
          <div style={{ flex: 1, height: 6, backgroundColor: "rgba(255,255,255,0.12)", margin: "0 16px", position: "relative" }}>
            <div
              style={{
                width: `${p * 100}%`,
                height: "100%",
                background: `linear-gradient(90deg, ${THEME.colors.solarGold}, ${THEME.colors.cyan})`,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: `${p * 100}%`,
                top: -10,
                width: 26,
                height: 26,
                marginLeft: -13,
                borderRadius: "50%",
                backgroundColor: "#FFFFFF",
                boxShadow: `0 0 24px ${THEME.colors.solarGold}`,
              }}
            />
          </div>
          <PlanetVisual kind="earth" size={140} sunAngleDeg={0} rotationSpeed={0.6} />
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene4NuclearFusion: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame * 0.14) * 0.06;

  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 230 }}>
          <AnimatedStatistic
            label="Fusi Nuklir Inti Matahari"
            value="H → He"
            unit="Hidrogen bergabung menjadi Helium"
            accentColor={THEME.colors.solarOrange}
          />
        </div>

        {/* Cutaway Sun core diagram */}
        <div
          style={{
            position: "relative",
            width: 480,
            height: 480,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginTop: 60,
          }}
        >
          <PlanetVisual kind="sun" size={540} rotationSpeed={0.2} />
          <div
            style={{
              position: "absolute",
              width: 190,
              height: 190,
              borderRadius: "50%",
              background: "radial-gradient(circle, #FFFFFF 0%, #FFE066 55%, #FF7A18 100%)",
              border: "3px solid #FFFFFF",
              transform: `scale(${pulse})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 50px #FFD15C",
            }}
          >
            <span style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 28, color: "#081229" }}>
              INTI FUSI
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene5Teaser: React.FC = () => {
  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 340, display: "flex", gap: 60 }}>
          <PlanetVisual kind="mercury" size={180} sunAngleDeg={0} />
          <PlanetVisual kind="venus" size={240} sunAngleDeg={0} />
        </div>
        <div style={{ position: "absolute", top: 720, width: "100%", height: 500 }}>
          <EpisodeOutro
            headline="Planet Terdekat Ternyata Bukan yang Paling Panas!"
            subline="Kok bisa? Cari tahu di Episode 4."
          />
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

export const S01E03Matahari: React.FC<EpisodeProps> = ({ episode, voiceoverFiles }) => {
  const { fps } = useVideoConfig();
  const scenes = episode.scenes;

  return (
    <EpisodeShell
      episode={episode}
      accentColor={THEME.colors.solarOrange}
      secondaryColor={THEME.colors.electricBlue}
      starSeed={303}
      voiceoverFiles={voiceoverFiles}
    >
      <Sequence from={Math.round(scenes[0].startSec * fps)} durationInFrames={Math.round((scenes[0].endSec - scenes[0].startSec) * fps)}>
        <Scene1Hook />
      </Sequence>
      <Sequence from={Math.round(scenes[1].startSec * fps)} durationInFrames={Math.round((scenes[1].endSec - scenes[1].startSec) * fps)}>
        <Scene2Distance />
      </Sequence>
      <Sequence from={Math.round(scenes[2].startSec * fps)} durationInFrames={Math.round((scenes[2].endSec - scenes[2].startSec) * fps)}>
        <Scene3SpeedOfLight />
      </Sequence>
      <Sequence from={Math.round(scenes[3].startSec * fps)} durationInFrames={Math.round((scenes[3].endSec - scenes[3].startSec) * fps)}>
        <Scene4NuclearFusion />
      </Sequence>
      <Sequence from={Math.round(scenes[4].startSec * fps)} durationInFrames={Math.round((scenes[4].endSec - scenes[4].startSec) * fps)}>
        <Scene5Teaser />
      </Sequence>
    </EpisodeShell>
  );
};
