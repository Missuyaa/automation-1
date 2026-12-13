import type { Caption } from "@remotion/captions";
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type {
  MysteryEpisodeData,
  MysteryShotData,
} from "../../../scripts/s05/build-zelva-mystery";
import { ThreeZelvaStationScene } from "./S05Zelva3D";

export type S05ZelvaMysteryProps = {
  episode: MysteryEpisodeData;
};

const MysteryShotRenderer: React.FC<{ shot: MysteryShotData }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const dur = Math.max(1, shot.durationFrames - 1);
  const p = Math.min(1, Math.max(0, frame / dur));

  if (
    shot.visualKind === "video-clip" &&
    typeof shot.videoFile === "string" &&
    shot.videoFile.trim().length > 0
  ) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#0B162C", overflow: "hidden" }}>
        <OffthreadVideo
          src={staticFile(shot.videoFile)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>
    );
  }

  if (shot.visualKind === "threejs-shutter") {
    return (
      <ThreeZelvaStationScene
        shot={{
          id: shot.id,
          shotIndex: shot.shotIndex,
          beat: "shutter-slide",
          dialogue: shot.dialogue,
          startFrame: shot.startFrame,
          endFrameExclusive: shot.endFrameExclusive,
          durationFrames: shot.durationFrames,
          startSec: shot.startSec,
          endSec: shot.endSec,
          audioDelaySec: shot.audioDelaySec,
          audioFile: shot.audioFile,
        }}
      />
    );
  }

  const imgSrc =
    typeof shot.imageFile === "string" && shot.imageFile.trim().length > 0
      ? shot.imageFile
      : "assets/s05/zelva_hybrid/sh04.jpg";

  const scale =
    shot.id === "M12"
      ? interpolate(p, [0, 1], [1.1, 1.0])
      : interpolate(p, [0, 1], [1.0, 1.08]);

  const photoFlash =
    shot.id === "M10" && p > 0.45 && p < 0.65
      ? interpolate(p, [0.45, 0.52, 0.65], [0, 0.85, 0])
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B162C", overflow: "hidden" }}>
      <Img
        src={staticFile(imgSrc)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
        }}
      />
      {shot.id === "M11" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor:
              frame % 10 < 5 ? "rgba(239,68,68,0.16)" : "rgba(59,130,246,0.16)",
            pointerEvents: "none",
          }}
        />
      )}
      {photoFlash > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#FFFFFF",
            opacity: photoFlash,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

const ZelvaMysteryCaptions: React.FC<{ captions: Caption[] }> = ({ captions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const pages = useMemo(() => {
    const result: Array<{ startMs: number; endMs: number; tokens: Caption[] }> = [];
    let chunk: Caption[] = [];
    for (let i = 0; i < captions.length; i++) {
      chunk.push(captions[i]);
      if (captions[i].pageBreakAfter || chunk.length >= 3 || i === captions.length - 1) {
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
        bottom: 320,
        left: 60,
        right: 60,
        display: "flex",
        justifyContent: "center",
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          textAlign: "center",
          fontFamily: "sans-serif",
          fontSize: 52,
          fontWeight: 900,
          lineHeight: 1.2,
          WebkitTextStroke: "3px #000000",
          paintOrder: "stroke fill",
          textShadow: "0 6px 14px rgba(0,0,0,0.85)",
        }}
      >
        {activePage.tokens.map((t, idx) => {
          const isActive = currentMs >= t.startMs && currentMs <= t.endMs;
          return (
            <span
              key={`${t.startMs}-${idx}`}
              style={{ color: isActive ? "#FACC15" : "#FFFFFF" }}
            >
              {t.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const S05ZelvaMystery: React.FC<S05ZelvaMysteryProps> = ({ episode }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B162C" }}>
      <Audio src={staticFile("assets/audio/music/ambient-documentary.wav")} volume={0.14} />

      {episode.shots.map((shot) => {
        const audioDelayFrames = Math.round((shot.audioDelaySec || 0) * episode.fps);
        const hasAudio = typeof shot.audioFile === "string" && shot.audioFile.trim().length > 0;
        const hasSfx = typeof shot.sfxFile === "string" && shot.sfxFile.trim().length > 0;
        return (
          <Sequence
            key={shot.id}
            from={shot.startFrame}
            durationInFrames={shot.durationFrames}
          >
            <MysteryShotRenderer shot={shot} />
            {hasSfx && shot.sfxFile ? (
              <Audio src={staticFile(shot.sfxFile)} volume={0.32} />
            ) : null}
            {hasAudio ? (
              <Sequence from={audioDelayFrames}>
                <Audio src={staticFile(shot.audioFile)} volume={1} />
              </Sequence>
            ) : null}
          </Sequence>
        );
      })}

      <ZelvaMysteryCaptions captions={episode.captions} />
    </AbsoluteFill>
  );
};
