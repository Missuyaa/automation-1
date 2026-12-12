import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import {
  PILOT_DURATION_SEC,
  S02ChibiInteractionPilot,
} from "../pilot/S02ChibiInteractionPilot";
import { EpisodeStage } from "../../shared/scenes/EpisodeStage";
import type { S02EpisodeData } from "../../shared/types/episode";

export type S02EpisodeProps = {
  episode: S02EpisodeData;
};

export const S02E01: React.FC<S02EpisodeProps> = ({ episode }) => {
  const { fps } = useVideoConfig();
  const pilotFrames = Math.ceil(PILOT_DURATION_SEC * fps);
  const tailFrames = Math.ceil((episode.durationSec ?? 32) * fps);

  return (
    <AbsoluteFill>
      <Sequence durationInFrames={pilotFrames}>
        <S02ChibiInteractionPilot />
      </Sequence>
      <Sequence from={pilotFrames} durationInFrames={tailFrames}>
        <EpisodeStage episode={episode} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const S02E02: React.FC<S02EpisodeProps> = ({ episode }) => (
  <EpisodeStage episode={episode} />
);

export const S02E03: React.FC<S02EpisodeProps> = ({ episode }) => (
  <EpisodeStage episode={episode} />
);

export const S02E04: React.FC<S02EpisodeProps> = ({ episode }) => (
  <EpisodeStage episode={episode} />
);

export const S02E05: React.FC<S02EpisodeProps> = ({ episode }) => (
  <EpisodeStage episode={episode} />
);
