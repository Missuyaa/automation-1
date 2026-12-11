export type CharacterId = "lalisya" | "bimo" | "rara" | "dito";

export type CharacterExpression =
  | "neutral"
  | "happy"
  | "talking"
  | "surprised"
  | "confused"
  | "thinking";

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
  | "listening";

export type HandVariant = "default" | "wave" | "point";

export interface RigPose {
  /** Vertical offset of pelvis from standing height (positive = down, negative = up) */
  hipOffsetY: number;
  /** Horizontal offset of pelvis */
  hipOffsetX: number;
  /** Torso tilt in degrees */
  torsoRotate: number;
  /** Head tilt in degrees */
  headRotate: number;
  /** Head vertical bob in px */
  headOffsetY: number;
  /** Look direction (-1 left, 0 center, 1 right) */
  lookX: number;
  /** Secondary hair sway in degrees */
  hairSway: number;
  /** Left shoulder / upper arm angle in degrees (viewer's left) */
  upperArmLeft: number;
  /** Left forearm angle relative to upper arm in degrees */
  forearmLeft: number;
  /** Right shoulder / upper arm angle in degrees (viewer's right) */
  upperArmRight: number;
  /** Right forearm angle relative to upper arm in degrees */
  forearmRight: number;
  /** Left thigh angle in degrees */
  thighLeft: number;
  /** Left shin angle relative to thigh in degrees */
  shinLeft: number;
  /** Right thigh angle in degrees */
  thighRight: number;
  /** Right shin angle relative to thigh in degrees */
  shinRight: number;
  /** Optional hand swap for viewer's left hand */
  leftHandVariant: HandVariant;
  /** Optional hand swap for viewer's right hand */
  rightHandVariant: HandVariant;
  /** Breathing scale factor for torso */
  breathScaleY: number;
  /** Blink amount 0 (open) to 1 (closed) */
  blink: number;
}

export interface LipSyncFrame {
  /** Normalized speech energy 0..1 measured from WAV RMS */
  energy: number;
  /** Whether the character is actively speaking at this frame */
  isSpeaking: boolean;
}
