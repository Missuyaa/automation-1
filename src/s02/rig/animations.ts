import { interpolate, spring } from "remotion";
import type { CharacterAction, RigPose } from "./types";

export const NEUTRAL_POSE: RigPose = {
  hipOffsetY: 0,
  hipOffsetX: 0,
  torsoRotate: 0,
  headRotate: 0,
  headOffsetY: 0,
  lookX: 0,
  hairSway: 0,
  upperArmLeft: 10,
  forearmLeft: -8,
  upperArmRight: -10,
  forearmRight: 8,
  thighLeft: 2,
  shinLeft: -2,
  thighRight: -2,
  shinRight: 2,
  leftHandVariant: "default",
  rightHandVariant: "default",
  breathScaleY: 1,
  blink: 0,
};

/**
 * Deterministic natural blinking (every ~3.4 seconds, 140ms blink).
 */
export function computeBlink(frame: number, fps: number, phaseOffset = 0): number {
  const periodFrames = Math.round(fps * 3.4);
  const local = (frame + phaseOffset) % periodFrames;
  const blinkDur = Math.max(4, Math.round(fps * 0.16));
  if (local >= blinkDur) return 0;
  const half = blinkDur / 2;
  return local <= half
    ? interpolate(local, [0, half], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : interpolate(local, [half, blinkDur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
}

/**
 * Linearly blends two RigPoses (t in 0..1).
 */
export function blendPoses(a: RigPose, b: RigPose, t: number): RigPose {
  const k = Math.max(0, Math.min(1, t));
  const lerp = (x: number, y: number) => x + (y - x) * k;
  return {
    hipOffsetY: lerp(a.hipOffsetY, b.hipOffsetY),
    hipOffsetX: lerp(a.hipOffsetX, b.hipOffsetX),
    torsoRotate: lerp(a.torsoRotate, b.torsoRotate),
    headRotate: lerp(a.headRotate, b.headRotate),
    headOffsetY: lerp(a.headOffsetY, b.headOffsetY),
    lookX: lerp(a.lookX, b.lookX),
    hairSway: lerp(a.hairSway, b.hairSway),
    upperArmLeft: lerp(a.upperArmLeft, b.upperArmLeft),
    forearmLeft: lerp(a.forearmLeft, b.forearmLeft),
    upperArmRight: lerp(a.upperArmRight, b.upperArmRight),
    forearmRight: lerp(a.forearmRight, b.forearmRight),
    thighLeft: lerp(a.thighLeft, b.thighLeft),
    shinLeft: lerp(a.shinLeft, b.shinLeft),
    thighRight: lerp(a.thighRight, b.thighRight),
    shinRight: lerp(a.shinRight, b.shinRight),
    leftHandVariant: k >= 0.5 ? b.leftHandVariant : a.leftHandVariant,
    rightHandVariant: k >= 0.5 ? b.rightHandVariant : a.rightHandVariant,
    breathScaleY: lerp(a.breathScaleY, b.breathScaleY),
    blink: Math.max(a.blink, b.blink),
  };
}

export interface PoseOptions {
  /** Frame relative to action start */
  localFrame?: number;
  fps: number;
  /** Optional look direction override (-1..1) */
  lookX?: number;
  /** Optional blink phase offset in frames */
  blinkOffset?: number;
  /** Speech energy 0..1 when talking */
  speechEnergy?: number;
  /** Direction character is facing: 1 = right, -1 = left */
  facing?: 1 | -1;
}

/**
 * Computes a deterministic, frame-driven RigPose for any CharacterAction.
 */
export function computeCharacterPose(
  frame: number,
  action: CharacterAction,
  opts: PoseOptions
): RigPose {
  const { fps, localFrame = frame, lookX = 0, blinkOffset = 0, speechEnergy = 0 } = opts;
  const t = frame / fps;
  const lt = localFrame / fps;

  // Base breathing & blink shared across all actions
  const breath = Math.sin(t * Math.PI * 0.85);
  const breathScaleY = 1 + breath * 0.014;
  const blink = computeBlink(frame, fps, blinkOffset);

  const base: RigPose = {
    ...NEUTRAL_POSE,
    breathScaleY,
    blink,
    lookX,
    headOffsetY: breath * 1.5,
    hairSway: Math.sin(t * 2.1) * 1.2,
  };

  switch (action) {
    case "idle": {
      return {
        ...base,
        torsoRotate: Math.sin(t * 1.1) * 1.2,
        headRotate: Math.sin(t * 0.9 + 0.6) * 2.0,
        upperArmLeft: 10 + Math.sin(t * 1.4) * 2.5,
        forearmLeft: -8 + Math.sin(t * 1.4 + 0.4) * 2,
        upperArmRight: -10 - Math.sin(t * 1.4) * 2.5,
        forearmRight: 8 - Math.sin(t * 1.4 + 0.4) * 2,
      };
    }

    case "walk": {
      // ~1.8 steps/sec
      const cycle = t * Math.PI * 2.2;
      const swing = Math.sin(cycle);
      const liftL = Math.max(0, Math.cos(cycle));
      const liftR = Math.max(0, -Math.cos(cycle));
      return {
        ...base,
        hipOffsetY: -Math.abs(Math.sin(cycle)) * 10,
        torsoRotate: 4 + Math.sin(cycle * 2) * 1.5,
        headRotate: -2 + Math.sin(cycle) * 2.2,
        hairSway: Math.sin(cycle - 0.5) * 4.5,
        thighLeft: swing * 24,
        shinLeft: -liftL * 26 - 4,
        thighRight: -swing * 24,
        shinRight: -liftR * 26 - 4,
        upperArmLeft: -swing * 22 + 8,
        forearmLeft: -18 - Math.max(0, -swing) * 14,
        upperArmRight: swing * 22 - 8,
        forearmRight: 18 + Math.max(0, swing) * 14,
      };
    }

    case "run": {
      const cycle = t * Math.PI * 3.8;
      const swing = Math.sin(cycle);
      const liftL = Math.max(0, Math.cos(cycle));
      const liftR = Math.max(0, -Math.cos(cycle));
      return {
        ...base,
        hipOffsetY: -Math.abs(Math.sin(cycle)) * 18,
        torsoRotate: 11 + Math.sin(cycle * 2) * 2.5,
        headRotate: -5 + Math.sin(cycle) * 3,
        hairSway: -8 + Math.sin(cycle - 0.6) * 7,
        thighLeft: swing * 38,
        shinLeft: -liftL * 46 - 8,
        thighRight: -swing * 38,
        shinRight: -liftR * 46 - 8,
        upperArmLeft: -swing * 36 + 10,
        forearmLeft: -48,
        upperArmRight: swing * 36 - 10,
        forearmRight: 48,
      };
    }

    case "stop": {
      const settle = spring({
        frame: localFrame,
        fps,
        config: { damping: 14, stiffness: 120 },
      });
      return {
        ...base,
        torsoRotate: interpolate(settle, [0, 1], [6, 0]),
        hipOffsetY: interpolate(settle, [0, 0.5, 1], [-8, 4, 0]),
        thighLeft: interpolate(settle, [0, 1], [10, 2]),
        thighRight: interpolate(settle, [0, 1], [-10, -2]),
      };
    }

    case "sit": {
      return {
        ...base,
        hipOffsetY: 96,
        torsoRotate: -3 + Math.sin(t * 1.2) * 1,
        headRotate: Math.sin(t * 0.8) * 2,
        thighLeft: -72,
        shinLeft: 74,
        thighRight: -68,
        shinRight: 70,
        upperArmLeft: 18,
        forearmLeft: -42,
        upperArmRight: -18,
        forearmRight: 42,
      };
    }

    case "wave": {
      const waveCycle = Math.sin(lt * Math.PI * 3.5);
      const lift = spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 140 } });
      return {
        ...base,
        torsoRotate: -3,
        headRotate: 4 + waveCycle * 3,
        upperArmRight: interpolate(lift, [0, 1], [-10, -135]),
        forearmRight: interpolate(lift, [0, 1], [8, 22]) + waveCycle * 22,
        rightHandVariant: "wave",
        upperArmLeft: 14,
        forearmLeft: -12,
      };
    }

    case "point": {
      const lift = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 150 } });
      return {
        ...base,
        torsoRotate: 4,
        headRotate: -3,
        lookX: 0.6,
        upperArmRight: interpolate(lift, [0, 1], [-10, -82]),
        forearmRight: interpolate(lift, [0, 1], [8, -6]),
        rightHandVariant: "point",
        upperArmLeft: 14,
        forearmLeft: -14,
      };
    }

    case "thinking": {
      const lift = spring({ frame: localFrame, fps, config: { damping: 15, stiffness: 120 } });
      return {
        ...base,
        torsoRotate: -3,
        headRotate: 7 + Math.sin(t * 1.4) * 2,
        lookX: -0.4,
        upperArmRight: interpolate(lift, [0, 1], [-10, -45]),
        forearmRight: interpolate(lift, [0, 1], [8, -108]),
        upperArmLeft: 16,
        forearmLeft: -25,
      };
    }

    case "hold": {
      const lift = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 140 } });
      return {
        ...base,
        torsoRotate: 2,
        upperArmRight: interpolate(lift, [0, 1], [-10, -28]),
        forearmRight: interpolate(lift, [0, 1], [8, 72]),
        upperArmLeft: 12,
        forearmLeft: -12,
      };
    }

    case "examine": {
      const lean = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 130 } });
      return {
        ...base,
        torsoRotate: interpolate(lean, [0, 1], [0, 7]),
        headRotate: 6 + Math.sin(t * 1.8) * 2,
        lookX: 0.5,
        upperArmRight: -34,
        forearmRight: 88,
        upperArmLeft: 14,
        forearmLeft: -18,
      };
    }

    case "surprised": {
      const pop = spring({ frame: localFrame, fps, config: { damping: 10, stiffness: 200 } });
      return {
        ...base,
        hipOffsetY: interpolate(pop, [0, 0.4, 1], [0, -16, -4]),
        torsoRotate: interpolate(pop, [0, 1], [0, -6]),
        headRotate: interpolate(pop, [0, 1], [0, -5]),
        upperArmLeft: interpolate(pop, [0, 1], [10, 52]),
        forearmLeft: interpolate(pop, [0, 1], [-8, -58]),
        upperArmRight: interpolate(pop, [0, 1], [-10, -52]),
        forearmRight: interpolate(pop, [0, 1], [8, 58]),
      };
    }

    case "confused": {
      const tilt = spring({ frame: localFrame, fps, config: { damping: 13, stiffness: 130 } });
      return {
        ...base,
        torsoRotate: interpolate(tilt, [0, 1], [0, -4]),
        headRotate: interpolate(tilt, [0, 1], [0, 13]) + Math.sin(t * 1.5) * 1.5,
        upperArmLeft: 24,
        forearmLeft: -54,
        upperArmRight: -22,
        forearmRight: 38,
      };
    }

    case "happy": {
      const bounce = Math.abs(Math.sin(t * Math.PI * 2.4));
      return {
        ...base,
        hipOffsetY: -bounce * 14,
        torsoRotate: Math.sin(t * 3.5) * 3,
        headRotate: Math.sin(t * 3.5 + 0.5) * 4,
        hairSway: Math.sin(t * 5) * 4,
        upperArmLeft: 42 + bounce * 16,
        forearmLeft: -38,
        upperArmRight: -42 - bounce * 16,
        forearmRight: 38,
        rightHandVariant: "wave",
      };
    }

    case "talking": {
      const gesture = Math.sin(t * Math.PI * 2.1);
      const energyBoost = speechEnergy * 16;
      return {
        ...base,
        torsoRotate: gesture * 2.2,
        headRotate: Math.sin(t * 2.8) * (2.5 + speechEnergy * 3.5),
        headOffsetY: breath * 1.5 - speechEnergy * 2,
        upperArmLeft: 18 + gesture * 10 + energyBoost * 0.4,
        forearmLeft: -34 - Math.abs(gesture) * 14,
        upperArmRight: -20 - gesture * 12 - energyBoost * 0.5,
        forearmRight: 32 + Math.abs(gesture) * 16,
      };
    }

    case "listening": {
      // Periodic attentive nod
      const nodPhase = (t * 0.65) % 1;
      const nod = nodPhase < 0.25 ? Math.sin((nodPhase / 0.25) * Math.PI) * 6 : 0;
      return {
        ...base,
        torsoRotate: 2,
        headRotate: -4 + nod,
        lookX: 0.35,
        upperArmLeft: 12,
        forearmLeft: -16,
        upperArmRight: -12,
        forearmRight: 16,
      };
    }
  }
}

/**
 * Synchronizes horizontal walk/run position with the gait cycle to prevent foot sliding.
 * Returns X displacement in pixels for a given elapsed frame count.
 */
export function computeLocomotionX(
  framesElapsed: number,
  fps: number,
  mode: "walk" | "run",
  direction: 1 | -1 = 1
): number {
  const pxPerSec = mode === "walk" ? 155 : 310;
  return (framesElapsed / fps) * pxPerSec * direction;
}
