import type { ChibiCharacterId } from "./InteractionTimeline";

export interface ContactInteractionSpec {
  actor: ChibiCharacterId;
  target: ChibiCharacterId;
  actingHand: "left" | "right";
  targetPart: "forearm" | "hand" | "prop";
  /** Target contact point in target-character local space */
  targetLocalOffset: { x: number; y: number };
  approachSec: number;
  contactStartSec: number;
  contactEndSec: number;
  releaseSec: number;
  targetReaction: string;
}

/**
 * Computes the actor's wrist position in actor-local coordinates so that
 * the actor's fingertips touch the exact world-space target contact point,
 * accounting for both characters' world positions and scales.
 */
export function computeContactWristTarget(params: {
  actorX: number;
  actorY: number;
  actorScale: number;
  targetX: number;
  targetY: number;
  targetScale: number;
  targetLocalOffset: { x: number; y: number };
  /** Fingertip offset from wrist in actor-local coordinates */
  fingertipOffset?: { x: number; y: number };
}): { wristX: number; wristY: number } {
  const {
    actorX,
    actorY,
    actorScale,
    targetX,
    targetY,
    targetScale,
    targetLocalOffset,
    fingertipOffset = { x: -12, y: -6 },
  } = params;

  const worldContactX = targetX + targetLocalOffset.x * targetScale;
  const worldContactY = targetY + targetLocalOffset.y * targetScale;

  const wristX = (worldContactX - actorX) / actorScale - fingertipOffset.x;
  const wristY = (worldContactY - actorY) / actorScale - fingertipOffset.y;

  return { wristX, wristY };
}

/**
 * Computes normalized approach/contact/release phase [0..1] for coordinated interactions.
 * Returns { blend: 0..1 (arm extension), isTouching: boolean, oscillation: -1..1 }.
 */
export function evaluateContactPhase(
  localSec: number,
  spec: ContactInteractionSpec,
  frame: number
): { blend: number; isTouching: boolean; oscillation: number } {
  if (localSec < spec.approachSec) {
    return { blend: 0, isTouching: false, oscillation: 0 };
  }
  if (localSec < spec.contactStartSec) {
    const t =
      (localSec - spec.approachSec) /
      Math.max(0.05, spec.contactStartSec - spec.approachSec);
    return { blend: t, isTouching: false, oscillation: 0 };
  }
  if (localSec <= spec.contactEndSec) {
    return {
      blend: 1,
      isTouching: true,
      oscillation: Math.sin(frame * 0.55),
    };
  }
  if (localSec < spec.releaseSec) {
    const t =
      1 -
      (localSec - spec.contactEndSec) /
        Math.max(0.05, spec.releaseSec - spec.contactEndSec);
    return { blend: Math.max(0, t), isTouching: false, oscillation: 0 };
  }
  return { blend: 0, isTouching: false, oscillation: 0 };
}
