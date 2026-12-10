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
  const scale = interpolate(frame, [0, 150], [1.4, 0.28], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneTransition fadeInFrames={6} fadeOutFrames={10}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: `scale(${scale})` }}>
          <PlanetVisual kind="earth" size={500} sunAngleDeg={0} rotationSpeed={0.8} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 220, paddingInline: 64 }}>
        <div
          style={{
            fontFamily: FONTS.heading,
            fontWeight: 700,
            fontSize: 58,
            textAlign: "center",
            color: THEME.colors.textPrimary,
            textShadow: "0 6px 28px rgba(0,0,0,0.85)",
          }}
        >
          SEBERAPA KECIL{" "}
          <span style={{ color: THEME.colors.cyan }}>KITA?</span>
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene2SolarSystemStars: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const angle = interpolate(frame, [0, durationInFrames], [0, Math.PI * 1.4]);

  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            position: "absolute",
            top: 230,
            fontFamily: FONTS.heading,
            fontWeight: 700,
            fontSize: 42,
            textAlign: "center",
            color: THEME.colors.textPrimary,
            paddingInline: 64,
          }}
        >
          SATU BINTANG DI ANTARA{" "}
          <span style={{ color: THEME.colors.solarGold }}>MILIARAN</span>
        </div>

        <OrbitPath rx={260} ry={260} centerX={540} centerY={960} progressAngleRad={angle} orbiterRadius={14} />
        <div style={{ position: "absolute", left: 540 - 70, top: 960 - 70 }}>
          <PlanetVisual kind="sun" size={140} rotationSpeed={0.25} />
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene3MilkyWay: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 0.75 + Math.sin(frame * 0.12) * 0.25;

  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 215 }}>
          <AnimatedStatistic
            label="Diameter Cakram Bima Sakti"
            value="100.000+"
            unit="Tahun Cahaya (Jarak tempuh cahaya 1 tahun)"
            accentColor={THEME.colors.cyan}
          />
        </div>

        <ScientificLabel
          text="Ilustrasi • Rekonstruksi Artistik"
          variant="disclaimer"
          style={{ position: "absolute", top: 445 }}
        />

        <SpaceCamera zoomFrom={0.95} zoomTo={1.06}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", marginTop: 60 }}>
            <div
              style={{
                position: "relative",
                width: 900,
                height: 590,
                borderRadius: 28,
                overflow: "hidden",
                background: "radial-gradient(circle at 50% 50%, #16244A 0%, #060C1E 68%, #030612 100%)",
                border: `1.5px solid ${THEME.colors.cardBorder}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {/* Barred Spiral Milky Way (4 logarithmic arms + central bar) */}
              <svg width={820} height={540} viewBox="0 0 820 540">
                <defs>
                  <radialGradient id="galCore" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFF8DC" stopOpacity="1" />
                    <stop offset="35%" stopColor="#FFD27D" stopOpacity="0.85" />
                    <stop offset="75%" stopColor="#4D88FF" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#030612" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {/* Outer galactic halo */}
                <ellipse cx={410} cy={270} rx={360} ry={215} fill="url(#galCore)" opacity={0.55} />
                {/* Spiral arms */}
                {[0, 90, 180, 270].map((rot, idx) => (
                  <g key={idx} transform={`translate(410 270) rotate(${rot}) scale(1.25 0.78)`}>
                    <path
                      d="M 28 0 C 85 -28, 145 -80, 175 -140 C 195 -180, 150 -225, 80 -235"
                      fill="none"
                      stroke={idx % 2 === 0 ? "#8CC8FF" : "#A6BFFF"}
                      strokeWidth={22}
                      strokeLinecap="round"
                      opacity={0.34}
                    />
                    <path
                      d="M 28 0 C 85 -28, 145 -80, 175 -140 C 195 -180, 150 -225, 80 -235"
                      fill="none"
                      stroke="#E6F2FF"
                      strokeWidth={6}
                      strokeLinecap="round"
                      opacity={0.55}
                    />
                  </g>
                ))}
                {/* Central galactic bar */}
                <ellipse
                  cx={410}
                  cy={270}
                  rx={72}
                  ry={28}
                  transform="rotate(-22 410 270)"
                  fill="#FFE6A3"
                  opacity={0.92}
                />
                {/* Diameter scale bar */}
                <line x1={90} y1={495} x2={730} y2={495} stroke={THEME.colors.cyan} strokeWidth={2.5} />
                <line x1={90} y1={485} x2={90} y2={505} stroke={THEME.colors.cyan} strokeWidth={2.5} />
                <line x1={730} y1={485} x2={730} y2={505} stroke={THEME.colors.cyan} strokeWidth={2.5} />
              </svg>
              {/* Solar System location marker (~26,000 ly from center) */}
              <div
                style={{
                  position: "absolute",
                  left: "60%",
                  top: "61%",
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  backgroundColor: THEME.colors.cyan,
                  border: "3px solid #FFFFFF",
                  opacity: pulse,
                  boxShadow: `0 0 20px ${THEME.colors.cyan}`,
                }}
              />
              <ScientificLabel
                text="Posisi Tata Surya"
                variant="cyan"
                style={{ position: "absolute", left: "63.5%", top: "58%" }}
              />
            </div>
          </AbsoluteFill>
        </SpaceCamera>
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene4GalacticOrbit: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const angle = interpolate(frame, [0, durationInFrames], [0, Math.PI * 1.2]);

  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 230 }}>
          <AnimatedStatistic
            label="Orbit Mengelilingi Pusat Galaksi"
            value="~230 Juta"
            unit="Tahun untuk satu kali putaran penuh"
            accentColor={THEME.colors.solarGold}
          />
        </div>

        <OrbitPath
          rx={330}
          ry={210}
          centerX={540}
          centerY={980}
          strokeColor="rgba(255, 179, 71, 0.45)"
          progressAngleRad={angle}
          orbiterRadius={18}
          orbiterColor={THEME.colors.solarGold}
        />

        {/* Galactic center glow */}
        <div
          style={{
            position: "absolute",
            left: 540 - 65,
            top: 980 - 65,
            width: 130,
            height: 130,
            borderRadius: "50%",
            background: "radial-gradient(circle, #FFF8DC 0%, #FFB347 45%, transparent 75%)",
            boxShadow: "0 0 60px rgba(255, 179, 71, 0.7)",
          }}
        />
        <ScientificLabel
          text="Pusat Galaksi Bima Sakti"
          variant="orange"
          style={{ position: "absolute", top: 1065 }}
        />
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene5Finale: React.FC = () => {
  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <EpisodeOutro
          isFinale
          headline="FAKTA SEMESTA — SEASON 1 COMPLETE"
          subline="Bima Sakti hanyalah satu dari begitu banyak galaksi di alam semesta. Perjalanan kita baru saja dimulai."
        />
      </AbsoluteFill>
    </SceneTransition>
  );
};

export const S01E05BimaSakti: React.FC<EpisodeProps> = ({ episode, voiceoverFiles }) => {
  const { fps } = useVideoConfig();
  const scenes = episode.scenes;

  return (
    <EpisodeShell
      episode={episode}
      accentColor={THEME.colors.electricBlue}
      secondaryColor={THEME.colors.solarOrange}
      starSeed={505}
      voiceoverFiles={voiceoverFiles}
    >
      <Sequence from={Math.round(scenes[0].startSec * fps)} durationInFrames={Math.round((scenes[0].endSec - scenes[0].startSec) * fps)}>
        <Scene1Hook />
      </Sequence>
      <Sequence from={Math.round(scenes[1].startSec * fps)} durationInFrames={Math.round((scenes[1].endSec - scenes[1].startSec) * fps)}>
        <Scene2SolarSystemStars />
      </Sequence>
      <Sequence from={Math.round(scenes[2].startSec * fps)} durationInFrames={Math.round((scenes[2].endSec - scenes[2].startSec) * fps)}>
        <Scene3MilkyWay />
      </Sequence>
      <Sequence from={Math.round(scenes[3].startSec * fps)} durationInFrames={Math.round((scenes[3].endSec - scenes[3].startSec) * fps)}>
        <Scene4GalacticOrbit />
      </Sequence>
      <Sequence from={Math.round(scenes[4].startSec * fps)} durationInFrames={Math.round((scenes[4].endSec - scenes[4].startSec) * fps)}>
        <Scene5Finale />
      </Sequence>
    </EpisodeShell>
  );
};
