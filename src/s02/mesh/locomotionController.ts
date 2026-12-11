import { clamp, lerp, smoothstep, solveTwoBoneIK, type Vec2 } from "./math2d";
import { evaluateSkeleton, getRestWorldPos, type BoneId, type BonePose, type EvaluatedSkeleton } from "./skeleton";
import type { CharacterExpression } from "../rig/types";

export type ViewDirection =
  | "front"
  | "three-quarter-right"
  | "profile-right"
  | "three-quarter-left"
  | "profile-left"
  | "back";

export type LocomotionState =
  | "idle"
  | "walk-start"
  | "walk-loop"
  | "walk-stop"
  | "turn-left"
  | "turn-right"
  | "facing-camera"
  | "talking"
  | "sitting"
  | "pointing"
  | "wave"
  | "thinking"
  | "surprised"
  | "holding-smartphone";

export interface CharacterFrameState {
  worldX: number;
  worldY: number;
  view: ViewDirection;
  state: LocomotionState;
  expression: CharacterExpression;
  skeleton: EvaluatedSkeleton;
  ikTargets: { footL: Vec2; footR: Vec2 };
  blink: number;
  lookX: number;
  speechEnergy: number;
  isSpeaking: boolean;
  /** Depth order of limbs based on view direction */
  drawOrder: Array<"armL" | "armR" | "legL" | "legR" | "torso" | "head">;
}

const THIGH_LEN = 118;
const SHIN_LEN = 116;
const ANKLE_HEIGHT = 28;

/**
 * Evaluates 8-pose walk cycle foot target (in character-local space relative to ground y=0)
 * and foot/toe pitch angles.
 * phase in [0, 1): 0.0=Right contact, 0.125=Down, 0.25=Passing, 0.375=Up,
 *                  0.5=Left contact, 0.625=Down, 0.75=Passing, 0.875=Up.
 */
function evalWalkFoot(
  phase: number,
  strideHalf: number,
  dirSign: 1 | -1,
  amplitude: number
): { ankleLocalX: number; ankleLocalY: number; footAngle: number; toeAngle: number } {
  const p = ((phase % 1) + 1) % 1;
  // Stance phase: [0, 0.5), Swing phase: [0.5, 1.0)
  if (p < 0.5) {
    const s = p / 0.5; // 0..1 across stance
    // Moves backward linearly in local space -> LOCKED in world space!
    const ankleLocalX = lerp(strideHalf, -strideHalf, s) * dirSign * amplitude;
    const ankleLocalY = -ANKLE_HEIGHT;

    // Heel strike (s=0..0.15) -> Flat (0.15..0.7) -> Toe-off (0.7..1.0)
    let footAngle = 0;
    let toeAngle = 0;
    if (s < 0.15) {
      footAngle = lerp(0.28, 0, s / 0.15) * dirSign * amplitude;
    } else if (s > 0.72) {
      const tOff = (s - 0.72) / 0.28;
      footAngle = lerp(0, -0.34, tOff) * dirSign * amplitude;
      toeAngle = lerp(0, 0.36, tOff) * dirSign * amplitude;
    }
    return { ankleLocalX, ankleLocalY, footAngle, toeAngle };
  } else {
    const sw = (p - 0.5) / 0.5; // 0..1 across swing
    const ankleLocalX = lerp(-strideHalf, strideHalf, smoothstep(0.05, 0.95, sw)) * dirSign * amplitude;
    const lift = Math.sin(Math.PI * sw) * 44 * amplitude;
    const ankleLocalY = -ANKLE_HEIGHT - lift;
    const footAngle = lerp(-0.26, 0.26, sw) * dirSign * amplitude;
    const toeAngle = lerp(0.2, 0, sw) * dirSign * amplitude;
    return { ankleLocalX, ankleLocalY, footAngle, toeAngle };
  }
}

export interface SolvePoseInput {
  frame: number;
  fps: number;
  worldX: number;
  worldY: number;
  view: ViewDirection;
  state: LocomotionState;
  expression: CharacterExpression;
  /** Normalized walk cycle phase [0, 1) synchronized with worldX displacement */
  walkPhase?: number;
  /** Walk blend amplitude 0..1 for walk-start / walk-stop */
  walkAmp?: number;
  /** Action-local frame for springs/transitions */
  localFrame?: number;
  lookX?: number;
  speechEnergy?: number;
  isSpeaking?: boolean;
}

export function solveLalisyaMeshFrame(input: SolvePoseInput): CharacterFrameState {
  const {
    frame,
    fps,
    worldX,
    worldY,
    view,
    state,
    expression,
    walkPhase = 0,
    walkAmp = 0,
    localFrame = frame,
    lookX = 0,
    speechEnergy = 0,
    isSpeaking = false,
  } = input;

  const t = frame / fps;
  const lt = localFrame / fps;

  // Deterministic natural blink every ~3.4s
  const blinkPeriod = Math.round(fps * 3.4);
  const blinkLocal = frame % blinkPeriod;
  const blinkDur = Math.max(4, Math.round(fps * 0.16));
  const blink =
    blinkLocal < blinkDur
      ? blinkLocal <= blinkDur / 2
        ? blinkLocal / (blinkDur / 2)
        : 1 - (blinkLocal - blinkDur / 2) / (blinkDur / 2)
      : 0;

  const isSideRight = view === "profile-right" || view === "three-quarter-right";
  const isSideLeft = view === "profile-left" || view === "three-quarter-left";
  const isProfile = view === "profile-right" || view === "profile-left";
  const dirSign: 1 | -1 = isSideLeft ? -1 : 1;

  // Width foreshortening for side/3-4 views
  const bodyWidthScale = isProfile ? 0.68 : isSideRight || isSideLeft ? 0.84 : 1.0;

  // Compute bone overrides
  const overrides: Partial<Record<BoneId, BonePose>> = {};

  // Subtle idle breathing
  const breath = Math.sin(t * Math.PI * 0.9);
  let pelvisYOffset = breath * 2;
  let spineAngle = 0;
  let chestAngle = 0;
  let headAngle = Math.sin(t * 0.9) * 0.03;

  // Walk cycle 8-pose vertical bob & torso counter-motion
  const isWalking =
    state === "walk-start" || state === "walk-loop" || state === "walk-stop" || walkAmp > 0.01;
  const amp = state === "walk-loop" ? 1 : walkAmp;

  if (isWalking && amp > 0.01) {
    // 2 vertical bobs per full gait cycle: Down at 0.125/0.625, Up at 0.375/0.875
    const bob = -Math.sin(walkPhase * Math.PI * 4) * 10 * amp;
    pelvisYOffset += bob;
    spineAngle = 0.06 * dirSign * amp;
    chestAngle = Math.cos(walkPhase * Math.PI * 2) * 0.05 * amp;
    headAngle = -0.04 * dirSign * amp + Math.sin(walkPhase * Math.PI * 2) * 0.03 * amp;
  }

  // Action-specific upper body poses (relaxed A-pose in front/back idle matches girl-turnaround.png)
  const idleArmOut = view === "front" || view === "back" ? 0.25 : 0.08;
  let upperArmLAngle = Math.PI / 2 + idleArmOut;
  let forearmLAngle = view === "front" || view === "back" ? -0.08 : 0.04;
  let upperArmRAngle = Math.PI / 2 - idleArmOut;
  let forearmRAngle = view === "front" || view === "back" ? 0.08 : -0.04;

  if (isWalking && amp > 0.01) {
    // Opposite arm & leg swing (phase=0 -> Right leg forward, so Left arm forward!)
    const swing = Math.cos(walkPhase * Math.PI * 2) * 0.45 * amp;
    if (isSideRight || isSideLeft) {
      upperArmLAngle = Math.PI / 2 - swing * dirSign;
      forearmLAngle = -0.25 * dirSign - Math.max(0, swing * dirSign) * 0.25;
      upperArmRAngle = Math.PI / 2 + swing * dirSign;
      forearmRAngle = -0.25 * dirSign - Math.max(0, -swing * dirSign) * 0.25;
    } else {
      upperArmLAngle = Math.PI / 2 + 0.12 - swing * 0.6;
      upperArmRAngle = Math.PI / 2 - 0.12 + swing * 0.6;
    }
  } else if (state === "wave") {
    const p = smoothstep(0, 0.35, lt);
    const waveOsc = Math.sin(lt * Math.PI * 3.8) * 0.35;
    upperArmRAngle = lerp(Math.PI / 2 - 0.12, -1.25, p);
    forearmRAngle = lerp(0.1, -0.85, p) + waveOsc * p;
    headAngle = 0.05 + waveOsc * 0.12;
  } else if (state === "pointing") {
    const p = clamp(lt * 3.2, 0, 1);
    upperArmRAngle = lerp(Math.PI / 2 - 0.12, 0.22, smoothstep(0, 1, p));
    forearmRAngle = lerp(0.1, -0.05, smoothstep(0, 1, p));
    headAngle = -0.05;
  } else if (state === "talking") {
    const g = Math.sin(t * Math.PI * 2.2);
    const e = speechEnergy * 0.35;
    upperArmLAngle = Math.PI / 2 + 0.22 + g * 0.14 + e;
    forearmLAngle = -0.55 - Math.abs(g) * 0.2;
    upperArmRAngle = Math.PI / 2 - 0.22 - g * 0.16 - e;
    forearmRAngle = 0.55 + Math.abs(g) * 0.22;
    headAngle = Math.sin(t * 2.8) * (0.04 + speechEnergy * 0.06);
  } else if (state === "surprised") {
    const pop = smoothstep(0, 0.25, lt);
    pelvisYOffset -= pop * 8;
    spineAngle = -0.07 * pop;
    upperArmLAngle = lerp(Math.PI / 2 + 0.12, Math.PI / 2 + 0.65, pop);
    forearmLAngle = lerp(-0.1, -0.85, pop);
    upperArmRAngle = lerp(Math.PI / 2 - 0.12, Math.PI / 2 - 0.65, pop);
    forearmRAngle = lerp(0.1, 0.85, pop);
  } else if (state === "thinking") {
    upperArmRAngle = Math.PI / 2 - 0.55;
    forearmRAngle = -1.65;
    headAngle = 0.11;
  } else if (state === "holding-smartphone") {
    upperArmRAngle = Math.PI / 2 - 0.45;
    forearmRAngle = -1.1;
  } else if (state === "sitting") {
    pelvisYOffset += 92;
  } else if (state === "turn-right" || state === "turn-left") {
    pelvisYOffset -= Math.sin(clamp(lt * 2, 0, 1) * Math.PI) * 5;
  }

  // First pass: evaluate upper body & hip positions
  const restPelvis = getRestWorldPos("pelvis");
  overrides.pelvis = { y: restPelvis.y + pelvisYOffset };
  overrides.spine = { angle: spineAngle };
  overrides.chest = { angle: chestAngle, sy: 1 + breath * 0.012 };
  overrides.head = { angle: headAngle };

  // Side view brings hips/shoulders closer horizontally
  const hipSpread = isProfile ? 4 : isSideRight || isSideLeft ? 14 : 24;
  const shoulderSpread = isProfile ? 6 : isSideRight || isSideLeft ? 28 : 48;
  overrides.hipL = { x: -hipSpread };
  overrides.hipR = { x: hipSpread };
  overrides.shoulderL = { x: -shoulderSpread };
  overrides.shoulderR = { x: shoulderSpread };

  overrides.upperArmL = { angle: upperArmLAngle };
  overrides.forearmL = { angle: forearmLAngle };
  overrides.upperArmR = { angle: upperArmRAngle };
  overrides.forearmR = { angle: forearmRAngle };

  const preSkel = evaluateSkeleton(overrides, { x: worldX, y: worldY }, bodyWidthScale, 1);

  // Two-bone IK for Legs with stance-phase world-space foot locking!
  const strideHalf = isSideRight || isSideLeft ? 105 : 28;
  const bendSign: 1 | -1 = isSideLeft ? 1 : -1; // Knee bends forward in facing direction!

  const footRData = isWalking
    ? evalWalkFoot(walkPhase, strideHalf, dirSign, amp)
    : { ankleLocalX: hipSpread, ankleLocalY: -ANKLE_HEIGHT, footAngle: 0, toeAngle: 0 };

  const footLData = isWalking
    ? evalWalkFoot(walkPhase + 0.5, strideHalf, dirSign, amp)
    : { ankleLocalX: -hipSpread, ankleLocalY: -ANKLE_HEIGHT, footAngle: 0, toeAngle: 0 };

  // In profile/3-4 walk, center both feet along the walk line (with slight depth offset)
  const targetAnkleR: Vec2 = {
    x: worldX + (isWalking && (isSideRight || isSideLeft) ? footRData.ankleLocalX : hipSpread * bodyWidthScale),
    y: worldY + footRData.ankleLocalY,
  };
  const targetAnkleL: Vec2 = {
    x: worldX + (isWalking && (isSideRight || isSideLeft) ? footLData.ankleLocalX : -hipSpread * bodyWidthScale),
    y: worldY + footLData.ankleLocalY,
  };

  if (state === "sitting") {
    overrides.thighL = { angle: Math.PI / 2 - 1.25 };
    overrides.shinL = { angle: 1.25 };
    overrides.thighR = { angle: Math.PI / 2 - 1.2 };
    overrides.shinR = { angle: 1.2 };
  } else if (!isWalking) {
    // Grounded straight stance in all non-walking poses (idle, turn, pointing, talking, etc.)
    overrides.thighL = { angle: Math.PI / 2 };
    overrides.shinL = { angle: 0 };
    overrides.footL = { angle: -Math.PI / 2 };
    overrides.toeL = { angle: 0 };
    overrides.thighR = { angle: Math.PI / 2 };
    overrides.shinR = { angle: 0 };
    overrides.footR = { angle: -Math.PI / 2 };
    overrides.toeR = { angle: 0 };
  } else {
    const hipLWorld = preSkel.worldPositions.hipL;
    const hipRWorld = preSkel.worldPositions.hipR;

    const ikL = solveTwoBoneIK(hipLWorld, targetAnkleL, THIGH_LEN, SHIN_LEN, bendSign);
    const ikR = solveTwoBoneIK(hipRWorld, targetAnkleR, THIGH_LEN, SHIN_LEN, bendSign);

    overrides.thighL = { angle: ikL.angle1 };
    overrides.shinL = { angle: ikL.angle2 - ikL.angle1 };
    overrides.footL = { angle: -ikL.angle2 + footLData.footAngle };
    overrides.toeL = { angle: footLData.toeAngle };

    overrides.thighR = { angle: ikR.angle1 };
    overrides.shinR = { angle: ikR.angle2 - ikR.angle1 };
    overrides.footR = { angle: -ikR.angle2 + footRData.footAngle };
    overrides.toeR = { angle: footRData.toeAngle };
  }

  const finalSkel = evaluateSkeleton(overrides, { x: worldX, y: worldY }, bodyWidthScale, 1);

  // Near-side vs Far-side limb depth ordering
  const drawOrder: CharacterFrameState["drawOrder"] = isSideRight
    ? ["armL", "legL", "torso", "legR", "head", "armR"]
    : isSideLeft
      ? ["armR", "legR", "torso", "legL", "head", "armL"]
      : view === "back"
        ? ["armL", "armR", "legL", "legR", "torso", "head"]
        : ["legL", "legR", "torso", "armL", "armR", "head"];

  return {
    worldX,
    worldY,
    view,
    state,
    expression,
    skeleton: finalSkel,
    ikTargets: { footL: targetAnkleL, footR: targetAnkleR },
    blink,
    lookX,
    speechEnergy,
    isSpeaking,
    drawOrder,
  };
}
