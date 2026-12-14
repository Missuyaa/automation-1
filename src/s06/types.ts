import type { Caption } from "@remotion/captions";

export interface S06ShotData {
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

export interface S06EpisodeData {
  id: string;
  season: "s06";
  episodeNumber: number;
  title: string;
  fps: number;
  width: number;
  height: number;
  durationInFrames: number;
  durationSec: number;
  shots: S06ShotData[];
  captions: Caption[];
}
