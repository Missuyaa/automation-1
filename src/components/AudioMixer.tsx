import React from "react";
import { Audio } from "@remotion/media";
import { Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { EpisodeScene } from "../types/episode";

interface AudioMixerProps {
  scenes: EpisodeScene[];
  voiceoverFiles?: Record<string, string>;
}

const DuckingMusic: React.FC<{ hasVoiceover: boolean }> = ({ hasVoiceover }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 1.5 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 2.5 * fps, durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  // Duck music smoothly when narration is active
  const baseLevel = hasVoiceover ? 0.16 : 0.34;
  const volume = baseLevel * fadeIn * fadeOut;

  return (
    <Audio
      src={staticFile("assets/audio/music/ambient-documentary.wav")}
      volume={volume}
      loop
    />
  );
};

export const AudioMixer: React.FC<AudioMixerProps> = ({ scenes, voiceoverFiles }) => {
  const { fps } = useVideoConfig();
  const hasVoiceover = Boolean(
    voiceoverFiles && Object.keys(voiceoverFiles).length > 0
  );

  return (
    <>
      <DuckingMusic hasVoiceover={hasVoiceover} />

      {scenes.map((scene) => {
        const sceneStartFrame = Math.round(scene.startSec * fps);
        const voPath = voiceoverFiles?.[scene.id] ?? scene.audioFile;

        return (
          <React.Fragment key={scene.id}>
            {voPath && (
              <Sequence from={sceneStartFrame}>
                <Audio src={staticFile(voPath)} volume={0.95} />
              </Sequence>
            )}

            {scene.sfxCues?.map((cue, idx) => {
              const cueFrame = Math.max(
                0,
                sceneStartFrame + Math.round(cue.offsetSec * fps)
              );
              return (
                <Sequence key={`${scene.id}-sfx-${idx}`} from={cueFrame}>
                  <Audio
                    src={staticFile(`assets/audio/sfx/${cue.sfx}.wav`)}
                    volume={cue.volume ?? 0.4}
                  />
                </Sequence>
              );
            })}
          </React.Fragment>
        );
      })}
    </>
  );
};
