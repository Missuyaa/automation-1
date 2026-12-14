import type { Caption } from "@remotion/captions";

export interface S05ShotData {
  id: string;
  shotIndex: number;
  label: string;
  clipFile: string;
  clipReady: boolean;
  cameraShake: boolean;
  dialogue: string;
  startFrame: number;
  endFrameExclusive: number;
  durationFrames: number;
  startSec: number;
  endSec: number;
  audioDelaySec: number;
  audioFile: string;
  sfxFile?: string;
}

export interface S05EpisodeData {
  id: string;
  season: "s05";
  episodeNumber: number;
  title: string;
  fps: number;
  width: number;
  height: number;
  durationInFrames: number;
  durationSec: number;
  shots: S05ShotData[];
  captions: Caption[];
}

export type OwlShotData = S05ShotData;
export type OwlEpisodeData = S05EpisodeData;
