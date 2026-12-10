import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimatedStatistic } from "../components/AnimatedStatistic";
import { EpisodeOutro } from "../components/EpisodeOutro";
import { PlanetComparison } from "../components/PlanetComparison";
import { PlanetVisual } from "../components/PlanetVisual";
import { SceneTransition } from "../components/SceneTransition";
import { ScientificLabel } from "../components/ScientificLabel";
import { EpisodeShell } from "../templates/EpisodeShell";
import { THEME } from "../templates/theme";
import { FONTS } from "../templates/typography";
import type { EpisodeProps } from "./S01E01Bumi";

const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const venusShift = interpolate(frame, [45, 90], [280, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneTransition fadeInFrames={6} fadeOutFrames={10}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            position: "absolute",
            top: 220,
            fontFamily: FONTS.heading,
            fontWeight: 700,
            fontSize: 56,
            textAlign: "center",
            color: THEME.colors.textPrimary,
            paddingInline: 64,
          }}
        >
          TERPANAS:{" "}
          <span style={{ color: THEME.colors.solarOrange }}>BUKAN MERKURIUS!</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 48, marginTop: 40 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <PlanetVisual kind="mercury" size={200} sunAngleDeg={0} />
            <span style={{ fontFamily: FONTS.heading, fontSize: 28, color: THEME.colors.textSecondary, marginTop: 14 }}>
              Merkurius
            </span>
            <span style={{ fontFamily: FONTS.mono, fontSize: 26, color: THEME.colors.cyan }}>
              ~167°C
            </span>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              transform: `translateX(${venusShift}px)`,
            }}
          >
            <PlanetVisual kind="venus" size={280} sunAngleDeg={0} />
            <span style={{ fontFamily: FONTS.heading, fontSize: 32, color: THEME.colors.solarGold, marginTop: 14 }}>
              Venus #1
            </span>
            <span style={{ fontFamily: FONTS.mono, fontSize: 30, fontWeight: 700, color: THEME.colors.solarOrange }}>
              ~464°C
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene2SolarSystem: React.FC = () => {
  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 215, textAlign: "center" }}>
          <div style={{ fontFamily: FONTS.heading, fontWeight: 700, fontSize: 44, color: THEME.colors.textPrimary }}>
            8 PLANET TATA SURYA
          </div>
          <ScientificLabel
            text="Ilustrasi • Urutan dari Matahari • Tidak sesuai skala"
            variant="disclaimer"
            style={{ marginTop: 12 }}
          />
        </div>

        <div style={{ marginTop: 120 }}>
          <PlanetComparison
            layout="grid"
            planets={[
              { name: "1. Merkurius", kind: "mercury", size: 68, subtitle: "Dalam" },
              { name: "2. Venus", kind: "venus", size: 84, subtitle: "Dalam", highlight: true },
              { name: "3. Bumi", kind: "earth", size: 88, subtitle: "Dalam" },
              { name: "4. Mars", kind: "mars", size: 74, subtitle: "Dalam" },
              { name: "5. Jupiter", kind: "jupiter", size: 130, subtitle: "Raksasa" },
              { name: "6. Saturnus", kind: "saturn", size: 112, subtitle: "Raksasa" },
              { name: "7. Uranus", kind: "uranus", size: 92, subtitle: "Raksasa" },
              { name: "8. Neptunus", kind: "neptune", size: 90, subtitle: "Raksasa" },
            ]}
          />
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene3VenusGreenhouse: React.FC = () => {
  const frame = useCurrentFrame();
  const temp = Math.round(interpolate(frame, [0, 120], [167, 464], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }));

  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 230 }}>
          <AnimatedStatistic
            label="Suhu Rata-Rata Venus"
            value={`${temp}°C`}
            unit="Efek Rumah Kaca Atmosfer CO₂ Tebal"
            accentColor={THEME.colors.solarOrange}
          />
        </div>

        <div style={{ position: "relative", marginTop: 60 }}>
          {/* Dense CO2 greenhouse ring */}
          <div
            style={{
              position: "absolute",
              inset: -26,
              borderRadius: "50%",
              border: `6px dashed ${THEME.colors.solarOrange}`,
              opacity: 0.75,
            }}
          />
          <PlanetVisual kind="venus" size={520} sunAngleDeg={0} rotationSpeed={0.2} />
        </div>

        <ScientificLabel
          text="Atmosfer Kaya Karbon Dioksida (CO₂)"
          subtext="Menahan panas Matahari secara ekstrem"
          variant="orange"
          style={{ position: "absolute", bottom: 430 }}
        />
      </AbsoluteFill>
    </SceneTransition>
  );
};

const Scene4JupiterPluto: React.FC = () => {
  return (
    <SceneTransition>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingInline: 64 }}>
        <div style={{ position: "absolute", top: 230 }}>
          <AnimatedStatistic
            label="Klasifikasi Sejak 2006"
            value="Planet Katai"
            unit="Pluto tidak lagi masuk 8 planet utama"
            accentColor={THEME.colors.cyan}
          />
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", gap: 56, marginTop: 80 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <PlanetVisual kind="jupiter" size={380} sunAngleDeg={0} rotationSpeed={0.35} />
            <ScientificLabel text="Jupiter • Planet Terbesar" variant="orange" style={{ marginTop: 18 }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <PlanetVisual kind="pluto" size={110} sunAngleDeg={0} rotationSpeed={0.2} />
            <ScientificLabel text="Pluto • Planet Katai" variant="cyan" style={{ marginTop: 18 }} />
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
        <div style={{ position: "absolute", top: 620, width: "100%", height: 500 }}>
          <EpisodeOutro
            headline="Galaksi Bima Sakti"
            subline="Delapan planet ini hanyalah bagian kecil dari sesuatu yang jauh lebih besar."
          />
        </div>
      </AbsoluteFill>
    </SceneTransition>
  );
};

export const S01E04Planet: React.FC<EpisodeProps> = ({ episode, voiceoverFiles }) => {
  const { fps } = useVideoConfig();
  const scenes = episode.scenes;

  return (
    <EpisodeShell
      episode={episode}
      accentColor={THEME.colors.solarOrange}
      secondaryColor={THEME.colors.cyan}
      starSeed={404}
      voiceoverFiles={voiceoverFiles}
    >
      <Sequence from={Math.round(scenes[0].startSec * fps)} durationInFrames={Math.round((scenes[0].endSec - scenes[0].startSec) * fps)}>
        <Scene1Hook />
      </Sequence>
      <Sequence from={Math.round(scenes[1].startSec * fps)} durationInFrames={Math.round((scenes[1].endSec - scenes[1].startSec) * fps)}>
        <Scene2SolarSystem />
      </Sequence>
      <Sequence from={Math.round(scenes[2].startSec * fps)} durationInFrames={Math.round((scenes[2].endSec - scenes[2].startSec) * fps)}>
        <Scene3VenusGreenhouse />
      </Sequence>
      <Sequence from={Math.round(scenes[3].startSec * fps)} durationInFrames={Math.round((scenes[3].endSec - scenes[3].startSec) * fps)}>
        <Scene4JupiterPluto />
      </Sequence>
      <Sequence from={Math.round(scenes[4].startSec * fps)} durationInFrames={Math.round((scenes[4].endSec - scenes[4].startSec) * fps)}>
        <Scene5Teaser />
      </Sequence>
    </EpisodeShell>
  );
};
