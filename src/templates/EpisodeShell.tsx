import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { AudioMixer } from "../components/AudioMixer";
import { CinematicBackground } from "../components/CinematicBackground";
import { DocumentaryCaption } from "../components/DocumentaryCaption";
import { EpisodeBadge } from "../components/EpisodeBadge";
import { StarField } from "../components/StarField";
import { buildBaselineCaptions } from "./captionsHelper";
import type { EpisodeData } from "../types/episode";

interface EpisodeShellProps {
  episode: EpisodeData;
  accentColor?: string;
  secondaryColor?: string;
  starSeed?: number;
  voiceoverFiles?: Record<string, string>;
  children: React.ReactNode;
}

export const EpisodeShell: React.FC<EpisodeShellProps> = ({
  episode,
  accentColor,
  secondaryColor,
  starSeed = 101,
  voiceoverFiles,
  children,
}) => {
  const captions = useMemo(() => buildBaselineCaptions(episode), [episode]);

  return (
    <AbsoluteFill>
      <CinematicBackground
        accentColor={accentColor}
        secondaryColor={secondaryColor}
      />
      <StarField seed={starSeed} count={150} parallaxSpeed={0.32} />

      <AbsoluteFill>{children}</AbsoluteFill>

      <EpisodeBadge episodeId={episode.id} seriesName="FAKTA SEMESTA" />
      <DocumentaryCaption captions={captions} />
      <AudioMixer scenes={episode.scenes} voiceoverFiles={voiceoverFiles} />
    </AbsoluteFill>
  );
};
