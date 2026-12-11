import type { CharacterExpression } from "./types";

export interface PartSpec {
  src: string;
  naturalWidth: number;
  naturalHeight: number;
  /** Display width in Lalisya's base 620px-tall rig coordinate space */
  displayWidth: number;
  displayHeight: number;
  /** Pivot point in display pixels from top-left of the image */
  pivotX: number;
  pivotY: number;
}

const BASE = "assets/s02/characters/lalisya";

// Scale factor from original ~380px PNGs to Lalisya's ~620px-tall rig space
const PART_SCALE = 0.62;
const HEAD_SCALE = 0.45;

function makePart(
  file: string,
  w: number,
  h: number,
  pivotNaturalX: number,
  pivotNaturalY: number,
  scale = PART_SCALE
): PartSpec {
  return {
    src: `${BASE}/${file}`,
    naturalWidth: w,
    naturalHeight: h,
    displayWidth: Math.round(w * scale),
    displayHeight: Math.round(h * scale),
    pivotX: Math.round(pivotNaturalX * scale),
    pivotY: Math.round(pivotNaturalY * scale),
  };
}

export const LALISYA_PARTS = {
  torso: makePart("parts/torso.png", 383, 321, 207, 290),
  upperArmLeft: makePart("parts/upper-arm-left.png", 383, 332, 212, 62),
  upperArmRight: makePart("parts/upper-arm-right.png", 369, 333, 156, 62),
  forearmLeft: makePart("parts/forearm-left.png", 361, 325, 214, 52),
  forearmRight: makePart("parts/forearm-right.png", 384, 341, 174, 68),
  handPoint: makePart("parts/hand-point.png", 383, 308, 120, 155, 0.48),
  handWave: makePart("parts/hand-wave.png", 369, 318, 186, 218, 0.50),
  thighLeft: makePart("parts/thigh-left.png", 384, 341, 190, 48),
  thighRight: makePart("parts/thigh-right.png", 368, 341, 192, 48),
  shinLeft: makePart("parts/shin-left.png", 384, 327, 204, 36),
  shinRight: makePart("parts/shin-right.png", 384, 326, 210, 36),
} as const;

export const LALISYA_EXPRESSIONS: Record<CharacterExpression, PartSpec> = {
  neutral: makePart("expressions/neutral.png", 512, 512, 268, 405, HEAD_SCALE),
  happy: makePart("expressions/happy.png", 512, 512, 256, 405, HEAD_SCALE),
  talking: makePart("expressions/talking.png", 512, 512, 244, 405, HEAD_SCALE),
  surprised: makePart("expressions/surprised.png", 512, 512, 270, 405, HEAD_SCALE),
  confused: makePart("expressions/confused.png", 512, 512, 244, 405, HEAD_SCALE),
  thinking: makePart("expressions/thinking.png", 512, 512, 256, 405, HEAD_SCALE),
};

/**
 * Calibrated joint attachment offsets in Lalisya's rig space.
 * Origin (0, 0) is the ground contact point between her feet.
 */
export const LALISYA_JOINTS = {
  /** Hip center height above ground (feet at y=0) */
  hipY: -268,
  /** Hip left/right offset from center */
  hipLeftX: -25,
  hipRightX: 25,
  /** Knee offset from hip (overlaps thigh & shin cleanly) */
  kneeY: 122,
  /** Torso pivot (bottom hem) relative to hip */
  torsoY: 14,
  /** Shoulder sockets relative to torso pivot (bottom hem) */
  shoulderLeftX: -48,
  shoulderRightX: 48,
  shoulderY: -134,
  /** Elbow offset from shoulder */
  elbowLeftX: -32,
  elbowRightX: 32,
  elbowY: 108,
  /** Neck & head attachment relative to torso pivot */
  neckY: -164,
  headY: -180,
} as const;

export const LALISYA_COLORS = {
  outline: "#2B1B17",
  skin: "#F4B07A",
  skinShadow: "#D98D57",
  blush: "#F28B72",
  hair: "#4A2C23",
  hairclip: "#F5B935",
  sweater: "#0F5BB5",
  sweaterShadow: "#0B438A",
  pants: "#1D253C",
  mouthInner: "#7D292B",
  tongue: "#E06D73",
} as const;
