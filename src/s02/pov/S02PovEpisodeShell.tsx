import { Audio } from "@remotion/media";
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { buildBaselineCaptions } from "../../templates/captionsHelper";
import type { S02EpisodeData, S02Scene } from "../../shared/types/episode";
import { CameraRig, type CameraPerspective } from "../../shared/scenes/CameraRig";
import { PovBackground, type PovLocationId } from "./PovBackgrounds";
import { PovE01Visual } from "./PovE01Visuals";
import { PovE02Visual } from "./PovE02Visuals";
import { PovE03Visual } from "./PovE03Visuals";
import { PovE04Visual } from "./PovE04Visuals";
import { PovE05Visual } from "./PovE05Visuals";

function mapLocation(scene: S02Scene): PovLocationId {
  if (scene.narrativeStage === "demonstration" || scene.narrativeStage === "explanation") {
    if (scene.educationalVisual !== "none") return "visualization-space";
  }
  return scene.location as PovLocationId;
}

function mapPerspective(scene: S02Scene): CameraPerspective {
  if (scene.educationalVisual !== "none") return "science";
  if (scene.camera === "closeup") return "object-closeup";
  if (scene.camera === "reaction") return "supporting-closeup";
  if (scene.camera === "establishing") return "establishing";
  if (scene.camera === "medium") return "medium";
  return "pov";
}

const S02PovSceneRenderer: React.FC<{
  episodeId: string;
  scene: S02Scene;
  sceneDurationFrames: number;
}> = ({ episodeId, scene, sceneDurationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const panX = interpolate(frame, [0, Math.max(1, sceneDurationFrames)], [-20, 20], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const speechEnergy =
    scene.speechEnvelope && scene.speechEnvelope.length > 0
      ? scene.speechEnvelope[Math.min(frame, scene.speechEnvelope.length - 1)] ?? 0
      : 0;

  const location = mapLocation(scene);
  const perspective = mapPerspective(scene);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CameraRig perspective={perspective} durationFrames={sceneDurationFrames}>
        <PovBackground location={location} panX={panX} />

        {episodeId === "S02E01" ? (
          <PovE01Visual
            sceneId={scene.id}
            speechEnergy={speechEnergy}
            sceneDurationFrames={sceneDurationFrames}
          />
        ) : episodeId === "S02E02" ? (
          <PovE02Visual sceneId={scene.id} sceneDurationFrames={sceneDurationFrames} />
        ) : episodeId === "S02E03" ? (
          <PovE03Visual sceneId={scene.id} />
        ) : episodeId === "S02E04" ? (
          <PovE04Visual sceneId={scene.id} />
        ) : (
          <PovE05Visual sceneId={scene.id} />
        )}
      </CameraRig>

      {/* Compact channel & story context pill */}
      <div
        style={{
          position: "absolute",
          top: 70,
          left: 52,
          right: 52,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          zIndex: 45,
        }}
      >
        <div
          style={{
            padding: "7px 20px",
            borderRadius: 999,
            backgroundColor: "#0F5BB5",
            color: "#FFFFFF",
            fontSize: 20,
            fontWeight: 800,
            fontFamily: "sans-serif",
            border: "2px solid #2B1B17",
          }}
        >
          MAKSUDNYA GIMANA SIH • {episodeId}
        </div>
        {scene.onScreenTitle ? (
          <div
            style={{
              padding: "13px 24px",
              borderRadius: 20,
              backgroundColor: "rgba(255, 253, 248, 0.94)",
              border: "3px solid #2B1B17",
              boxShadow: "0 10px 22px rgba(0,0,0,0.14)",
              fontSize: 30,
              fontWeight: 800,
              color: "#1E293B",
              fontFamily: "sans-serif",
              textAlign: "center",
              maxWidth: 940,
            }}
          >
            {scene.onScreenTitle}
          </div>
        ) : null}
      </div>

      {scene.audioFile ? <Audio src={staticFile(scene.audioFile)} volume={1.0} /> : null}

      {scene.sfxCues?.map((cue, idx) => (
        <Sequence key={idx} from={Math.max(0, Math.round(cue.offsetSec * fps))}>
          <Audio
            src={staticFile(`assets/audio/sfx/${cue.sfx}.wav`)}
            volume={cue.volume ?? 0.3}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const PovCaptionsOverlay: React.FC<{ episode: S02EpisodeData }> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const captions = useMemo(() => {
    if (episode.captions && episode.captions.length > 0) return episode.captions;
    return buildBaselineCaptions({
      ...(episode as unknown as Parameters<typeof buildBaselineCaptions>[0]),
      scenes: episode.scenes.map((s) => ({
        ...s,
        type: "explanation",
        voiceOver: s.dialogue,
        visualNotes: "",
      })),
    });
  }, [episode]);

  const pages = useMemo(() => {
    const result: Array<{ startMs: number; endMs: number; tokens: typeof captions }> = [];
    let chunk: typeof captions = [];
    for (let i = 0; i < captions.length; i++) {
      chunk.push(captions[i]);
      if (captions[i].pageBreakAfter || chunk.length >= 7 || i === captions.length - 1) {
        result.push({
          startMs: chunk[0].startMs,
          endMs: chunk[chunk.length - 1].endMs,
          tokens: chunk,
        });
        chunk = [];
      }
    }
    return result;
  }, [captions]);

  const activePage = pages.find((p) => currentMs >= p.startMs && currentMs <= p.endMs);
  if (!activePage) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 200,
        left: 52,
        right: 52,
        display: "flex",
        justifyContent: "center",
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(15, 23, 42, 0.90)",
          border: "3px solid #FFFFFF",
          borderRadius: 24,
          padding: "16px 26px",
          maxWidth: 940,
          textAlign: "center",
          boxShadow: "0 14px 32px rgba(0,0,0,0.34)",
          fontFamily: "sans-serif",
          fontSize: 38,
          fontWeight: 800,
          lineHeight: 1.32,
        }}
      >
        {activePage.tokens.map((tok, i) => {
          const isCurrent = currentMs >= tok.startMs && currentMs <= tok.endMs;
          return (
            <span key={i} style={{ color: isCurrent ? "#FFD54F" : "#FFFFFF" }}>
              {tok.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const S02PovEpisodeShell: React.FC<{ episode: S02EpisodeData }> = ({ episode }) => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <Audio
        src={staticFile("assets/audio/music/ambient-documentary.wav")}
        volume={0.055}
        loop
      />

      {episode.scenes.map((scene) => {
        const from = Math.round(scene.startSec * fps);
        const durationInFrames = Math.max(1, Math.round((scene.endSec - scene.startSec) * fps));
        return (
          <Sequence key={scene.id} from={from} durationInFrames={durationInFrames}>
            <S02PovSceneRenderer
              episodeId={episode.id}
              scene={scene}
              sceneDurationFrames={durationInFrames}
            />
          </Sequence>
        );
      })}

      <PovCaptionsOverlay episode={episode} />
    </AbsoluteFill>
  );
};
