import type { Caption } from "@remotion/captions";
import type { FactClaim } from "../../types/episode";

export type CharacterId = "lalisya" | "bimo" | "rara" | "dito";
export type CharacterExpression = "neutral" | "happy" | "talking" | "surprised" | "confused" | "thinking";
export type CharacterAction =
  | "idle"
  | "walk"
  | "run"
  | "stop"
  | "sit"
  | "wave"
  | "point"
  | "thinking"
  | "hold"
  | "examine"
  | "surprised"
  | "confused"
  | "happy"
  | "talking"
  | "listening"
  | "gentleTickle"
  | "tickleReaction"
  | "selfTickle"
  | "coverEars"
  | "drinking"
  | "handingObject"
  | "curious";

export type S02LocationId =
  | "bedroom"
  | "living-room"
  | "kitchen"
  | "front-yard"
  | "residential-street"
  | "playground"
  | "covered-area";

export type CameraFraming =
  | "establishing"
  | "medium"
  | "closeup"
  | "reaction"
  | "demo";

export type EducationalVisualId =
  | "none"
  | "bone-conduction"
  | "cerebellum-prediction"
  | "blind-spot-eye"
  | "blind-spot-test"
  | "trpm8-menthol"
  | "color-afterimage"
  | "color-test";

export interface SceneCharacterPlacement {
  id: CharacterId;
  x: number;
  y?: number;
  scale?: number;
  facing?: 1 | -1;
  action: CharacterAction;
  expression: CharacterExpression;
  lookX?: number;
  /** Optional movement path over the scene duration */
  moveToX?: number;
  heldProp?: string;
}

export interface S02Scene {
  id: string;
  title: string;
  narrativeStage:
    | "unexpected-event"
    | "question"
    | "investigation"
    | "demonstration"
    | "explanation"
    | "conclusion-teaser";
  startSec: number;
  endSec: number;
  audioDelaySec?: number;
  location: S02LocationId;
  camera: CameraFraming;
  speaker: CharacterId;
  dialogue: string;
  characters: SceneCharacterPlacement[];
  props?: string[];
  educationalVisual: EducationalVisualId;
  onScreenTitle?: string;
  audioFile?: string;
  /** Per-frame normalized RMS speech energy (0..1 at 30fps) measured from WAV */
  speechEnvelope?: number[];
  sfxCues?: Array<{
    sfx: "whoosh" | "data-reveal" | "impact" | "interface" | "riser" | "final-transition";
    offsetSec: number;
    volume?: number;
  }>;
  transitionToNext?: "cut" | "slide" | "fade";
}

export interface S02EpisodeData {
  id: string;
  season: "s02";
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
  scenes: S02Scene[];
  captions?: Caption[];
  thumbnailSceneIndex: number;
  thumbnailFrameOffset: number;
}
