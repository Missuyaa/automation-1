import type { Caption } from "@remotion/captions";

export type SceneType =
  | "hook"
  | "explanation"
  | "demonstration"
  | "answer"
  | "teaser"
  | "finale";

export interface FactClaim {
  claim: string;
  valueOrMetric?: string;
  sourceUrl: string;
  verificationStatus: "verified" | "illustrative" | string;
  notes: string;
}

export interface BilingualPhrase {
  en: string;
  id: string;
}

export interface EpisodeScene {
  id: string;
  title: string;
  type: SceneType | string;
  startSec: number;
  endSec: number;
  voiceOver: string;
  voiceOverEn?: string;
  phrases?: BilingualPhrase[];
  onScreenText?: string;
  dataHighlight?: {
    label: string;
    value: string;
    unit?: string;
  };
  visualNotes: string;
  accuracyNotes?: string;
  sfxCues?: Array<{
    sfx: "whoosh" | "data-reveal" | "impact" | "interface" | "riser" | "final-transition" | string;
    offsetSec: number;
    volume?: number;
  }>;
  audioFile?: string;
}

export interface EpisodeData {
  id: string;
  season: string;
  episodeNumber: number;
  slug: string;
  outputFilename: string;
  seriesName: string;
  seasonTitle: string;
  editorialTitle: string;
  youtubeTitle: string;
  youtubeDescriptionSummary: string;
  tags: string[];
  hashtags: string[];
  durationSec: number;
  fps: number;
  width: number;
  height: number;
  sources: string[];
  factChecks: FactClaim[];
  scenes: EpisodeScene[];
  captions?: Caption[];
  thumbnailSceneIndex: number;
  thumbnailFrameOffset: number;
}
