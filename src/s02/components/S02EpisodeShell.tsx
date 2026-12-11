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
import { NeighborhoodEnvironment } from "../environments/NeighborhoodEnvironments";
import { renderHeldProp } from "../props/StoryProps";
import { LalisyaRig } from "../rig/LalisyaRig";
import { SupportingRig } from "../rig/SupportingRigs";
import type { S02EpisodeData, S02Scene } from "../types";
import { ScienceDiagram } from "../visuals/ScienceDiagrams";

const GROUND_Y = 1430;

const S02SceneRenderer: React.FC<{
  scene: S02Scene;
  sceneStartFrame: number;
  sceneDurationFrames: number;
}> = ({ scene, sceneStartFrame, sceneDurationFrames }) => {
  const frame = useCurrentFrame(); // local frame inside Sequence!
  const { fps } = useVideoConfig();

  // Camera framing zoom & vertical focus
  const camZoom =
    scene.camera === "closeup"
      ? 1.24
      : scene.camera === "reaction"
        ? 1.18
        : scene.camera === "medium"
          ? 1.06
          : 1.0;

  const camY =
    scene.camera === "closeup" || scene.camera === "reaction"
      ? -120
      : scene.camera === "demo"
        ? 40
        : 0;

  const subtlePan = interpolate(frame, [0, Math.max(1, sceneDurationFrames)], [-10, 10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Measured WAV RMS speech energy for this frame
  const speechEnergy =
    scene.speechEnvelope && scene.speechEnvelope.length > 0
      ? scene.speechEnvelope[Math.min(frame, scene.speechEnvelope.length - 1)] ?? 0
      : 0;
  const isLalisyaSpeaking = scene.speaker === "lalisya" && speechEnergy > 0.06;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* Camera wrapper */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${camZoom}) translate(${subtlePan}px, ${camY}px)`,
          transformOrigin: "540px 1080px",
        }}
      >
        <NeighborhoodEnvironment location={scene.location} parallaxX={subtlePan * 1.5} />

        {/* Characters */}
        {scene.characters.map((ch, idx) => {
          const charX =
            ch.moveToX !== undefined
              ? interpolate(frame, [0, Math.max(1, sceneDurationFrames - 10)], [ch.x, ch.moveToX], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : ch.x;
          const charY = ch.y ?? GROUND_Y;
          const charScale = ch.scale ?? 1.15;

          return (
            <React.Fragment key={`${ch.id}-${idx}`}>
              {/* Ground shadow */}
              <div
                style={{
                  position: "absolute",
                  left: charX - 95 * charScale,
                  top: charY - 12,
                  width: 190 * charScale,
                  height: 24,
                  borderRadius: "50%",
                  backgroundColor: "rgba(43, 27, 23, 0.2)",
                  zIndex: 5,
                }}
              />
              {ch.id === "lalisya" ? (
                <LalisyaRig
                  x={charX}
                  y={charY}
                  scale={charScale}
                  facing={ch.facing ?? 1}
                  action={ch.action}
                  expression={ch.expression}
                  lookX={ch.lookX ?? 0}
                  isSpeaking={isLalisyaSpeaking}
                  speechEnergy={speechEnergy}
                  heldProp={renderHeldProp(ch.heldProp)}
                />
              ) : (
                <SupportingRig
                  character={ch.id}
                  x={charX}
                  y={charY}
                  scale={charScale}
                  facing={ch.facing ?? 1}
                  action={ch.action}
                  expression={ch.expression}
                  lookX={ch.lookX ?? 0}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Top Episode/Scene Hook Pill */}
      {scene.onScreenTitle ? (
        <div
          style={{
            position: "absolute",
            top: 84,
            left: 64,
            right: 64,
            padding: "18px 28px",
            borderRadius: 22,
            backgroundColor: "rgba(255, 253, 248, 0.94)",
            border: "3px solid #2B1B17",
            boxShadow: "0 10px 24px rgba(43,27,23,0.12)",
            zIndex: 50,
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 32, fontWeight: 800, color: "#0F5BB5", fontFamily: "sans-serif" }}>
            {scene.onScreenTitle}
          </div>
        </div>
      ) : null}

      {/* Educational Visual Diagram (when active) */}
      <ScienceDiagram visual={scene.educationalVisual} sceneStartFrame={0} />

      {/* Scene Narration Audio */}
      {scene.audioFile ? (
        <Audio src={staticFile(scene.audioFile)} volume={1.0} />
      ) : null}

      {/* Optional SFX */}
      {scene.sfxCues?.map((cue, idx) => (
        <Sequence key={idx} from={Math.max(0, Math.round(cue.offsetSec * fps))}>
          <Audio
            src={staticFile(`assets/audio/sfx/${cue.sfx}.wav`)}
            volume={cue.volume ?? 0.32}
          />
        </Sequence>
      ))}

      {/* unused param guard */}
      {sceneStartFrame < 0 ? null : null}
    </AbsoluteFill>
  );
};

const S02CaptionsOverlay: React.FC<{ episode: S02EpisodeData }> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const captions = useMemo(() => {
    if (episode.captions && episode.captions.length > 0) return episode.captions;
    // Fallback if captions not yet generated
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

  // Group into pages (max 7 words or pageBreakAfter)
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
        bottom: 195,
        left: 56,
        right: 56,
        display: "flex",
        justifyContent: "center",
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(23, 28, 43, 0.88)",
          border: "3px solid #FFFFFF",
          borderRadius: 22,
          padding: "16px 26px",
          maxWidth: 940,
          textAlign: "center",
          boxShadow: "0 12px 28px rgba(0,0,0,0.28)",
          fontFamily: "sans-serif",
          fontSize: 38,
          fontWeight: 800,
          lineHeight: 1.3,
        }}
      >
        {activePage.tokens.map((tok, i) => {
          const isCurrent = currentMs >= tok.startMs && currentMs <= tok.endMs;
          return (
            <span
              key={i}
              style={{
                color: isCurrent ? "#FFD54F" : "#FFFFFF",
              }}
            >
              {tok.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const S02EpisodeShell: React.FC<{ episode: S02EpisodeData }> = ({ episode }) => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#1A1E2B" }}>
      {/* Subtle background documentary music */}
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
            <S02SceneRenderer
              scene={scene}
              sceneStartFrame={from}
              sceneDurationFrames={durationInFrames}
            />
          </Sequence>
        );
      })}

      <S02CaptionsOverlay episode={episode} />
    </AbsoluteFill>
  );
};
