import * as THREE from "three";
import type { PenaltyWorld } from "./PenaltyWorld";
import type { StickmanExpression, StickmanPoseState } from "./Stickman2DRig";

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/**
 * Grounded sidestep-walking goalkeeper along the goal line (x = 0 -> -1.95m, staying inside the 3.66m post).
 * When catching=true, brings BOTH gloves together at (-1.95, 0.78, 0.48) to catch and hold the ball.
 */
export function poseKeeper2D(
  world: PenaltyWorld,
  moveProgress: number,
  gloveClose = 0,
  expression: StickmanExpression = "focused",
  lookX = 0,
  lookY = 0,
  opts?: { brushKnee?: number; headTurn?: number; crouchOverride?: number; catching?: boolean }
) {
  const t = clamp01(moveProgress);
  const xPos = lerp(0, -1.95, t);
  const zPos = lerp(0, 0.25, t);
  world.keeper.group.position.set(xPos, 0, zPos);

  // Alternating sidestep stride cycle (2.5 steps across movement) with synchronized opposite arm swing!
  const stepWave = Math.sin(t * Math.PI * 5);
  const strideOpen = t > 0.02 && t < 0.98 ? stepWave * 0.36 : 0.14;
  const stepBounce = t > 0.02 && t < 0.98 ? Math.abs(stepWave) * 0.12 : 0;

  // When catching the ball, both arms reach forward/left together to clasp the ball!
  const leftArmAng = opts?.catching ? -0.95 : lerp(-0.45, -1.25, t) - strideOpen * 0.45;
  const rightArmAng = opts?.catching ? -0.65 : lerp(0.45, 0.75, t) + strideOpen * 0.55;

  const state: StickmanPoseState = {
    crouch: opts?.crouchOverride ?? lerp(0.2, 0.32, t) + stepBounce,
    leanDeg: opts?.catching ? 10 : lerp(0, 14, t),
    leftArmAngle: leftArmAng,
    leftElbowBend: opts?.catching ? -0.35 : lerp(0.45, 0.15, t),
    rightArmAngle: rightArmAng,
    rightElbowBend: opts?.catching ? 0.35 : lerp(-0.45, -0.3, t),
    leftHipAngle: -0.16 - strideOpen,
    leftKneeBend: 0.24 + stepBounce,
    rightHipAngle: 0.16 + strideOpen * 0.8,
    rightKneeBend: -0.22 - stepBounce * 0.5,
    gloveClose: clamp01(gloveClose),
    headTiltDeg: lerp(0, -6, t),
    headTurn: opts?.headTurn ?? lerp(0, 0.45, t),
    expression,
    lookX,
    lookY,
    sweatDrop: expression === "shocked",
  };

  if (opts?.brushKnee && opts.brushKnee > 0) {
    state.rightArmAngle = lerp(state.rightArmAngle, 0.35, opts.brushKnee);
    state.rightElbowBend = lerp(state.rightElbowBend, -0.75, opts.brushKnee);
  }

  world.keeper.update(state, world.camera.position);
}

/**
 * Grounded penalty kicker:
 * - facingDir: +1 (facing front/right) or -1 (facing screen-left toward goal in side views SH06/SH07).
 * - simFrame -20..-5: approaches from behind (z = 13.6 -> 11.18) with alternating strides.
 * - simFrame -5: left plant foot plants firmly beside ball (z = 11.18).
 * - simFrame -5..0: right kicking leg swings forward to strike ball at simFrame = 0.
 */
export function poseKicker2D(world: PenaltyWorld, simFrame: number, facingDir: -1 | 1 = 1) {
  const approachT = clamp01((simFrame + 20) / 15);
  const zPos = lerp(13.6, 11.18, approachT);
  world.kicker.group.position.set(-0.18, 0, zPos);

  const runStride = simFrame < -5 ? Math.sin(approachT * Math.PI * 3.5) * 0.36 * facingDir : 0;
  const swingT = clamp01((simFrame + 5) / 6);
  const kickAngle =
    simFrame < -5 ? runStride : lerp(-0.68 * facingDir, 0.78 * facingDir, swingT);

  const state: StickmanPoseState = {
    crouch: lerp(0.12, 0.22, approachT),
    leanDeg: lerp(-3, 10, swingT) * facingDir,
    // Opposite arm swings forward in sync with leg stride during run-up!
    leftArmAngle: simFrame < -5 ? runStride * 0.9 : lerp(-0.35, -0.82, swingT) * facingDir,
    leftElbowBend: 0.4 * facingDir,
    rightArmAngle: simFrame < -5 ? -runStride * 0.9 : lerp(0.35, 0.75, swingT) * facingDir,
    rightElbowBend: -0.4 * facingDir,
    leftHipAngle: simFrame < -5 ? -runStride : 0.12 * facingDir,
    leftKneeBend: simFrame < -5 ? 0.25 * facingDir : 0.14 * facingDir,
    rightHipAngle: kickAngle,
    rightKneeBend: simFrame < -1 ? 0.45 * facingDir : 0.08 * facingDir,
    gloveClose: 0,
    headTiltDeg: lerp(0, 5, swingT) * facingDir,
    headTurn: facingDir < 0 ? -0.85 : 0.25,
    expression: "focused",
    lookX: 0.3 * facingDir,
    lookY: 0.2,
  };

  world.kicker.update(state, world.camera.position);
}

export function updateNetRipple(world: PenaltyWorld, netImpact: number) {
  const pos = world.netMesh.geometry.attributes.position;
  const base = world.netBasePos;
  const amp = clamp01(netImpact) * 0.55;

  for (let i = 0; i < pos.count; i++) {
    const bx = base[i * 3];
    const by = base[i * 3 + 1];
    const bz = base[i * 3 + 2];
    const dx = bx - -3.05;
    const dy = by - (0.42 - 1.22);
    const dist = Math.sqrt(dx * dx + dy * dy);
    const push = amp * Math.exp(-dist * 1.1);
    pos.setXYZ(i, bx, by, bz - push);
  }
  pos.needsUpdate = true;
}

/**
 * Position ball along the penalty trajectory:
 * - simFrame <= 0: stationary on penalty spot (0, 0.16, 11).
 * - caught=false: flies from (0, 0.16, 11) to (-3.05, 0.42, 0) at simFrame=15, then into net.
 * - caught=true: flies from (0, 0.16, 11) directly into keeper's gloves at (-1.95, 0.78, 0.48) at simFrame=15,
 *   and STAYS caught in the keeper's hands for simFrame >= 15!
 */
export function updateBallForSim(world: PenaltyWorld, simFrame: number, caught: boolean) {
  const flightT = clamp01(simFrame / 15);
  // Subtle parabolic arc so ball visibly rises slightly off the turf after kick
  const arcY = Math.sin(flightT * Math.PI) * 0.24;

  if (simFrame <= 0) {
    world.ball.position.set(0, 0.16, 11);
    world.ball.rotation.set(0, 0, 0);
    updateNetRipple(world, 0);
  } else if (caught) {
    if (simFrame < 15) {
      const bx = lerp(0, -1.95, flightT);
      const by = lerp(0.16, 0.78, flightT) + arcY;
      const bz = lerp(11, 0.48, flightT);
      world.ball.position.set(bx, by, bz);
      world.ball.rotation.set(-flightT * 10, flightT * 3, 0);
    } else {
      // Held securely in keeper's blue gloves!
      world.ball.position.set(-1.95, 0.78, 0.48);
      world.ball.rotation.set(-10, 3, 0);
    }
    updateNetRipple(world, 0);
  } else if (simFrame <= 15) {
    const bx = lerp(0, -3.05, flightT);
    const by = lerp(0.16, 0.42, flightT) + arcY;
    const bz = lerp(11, 0, flightT);
    world.ball.position.set(bx, by, bz);
    world.ball.rotation.set(-flightT * 10, flightT * 3, 0);
    updateNetRipple(world, 0);
  } else {
    const netT = clamp01((simFrame - 15) / 7);
    const bx = lerp(-3.05, -3.25, netT);
    const by = lerp(0.42, 0.32, netT);
    const bz = lerp(0, -1.8, netT);
    world.ball.position.set(bx, by, bz);
    world.ball.rotation.set(-10 - netT * 3, 3, 0);
    updateNetRipple(world, Math.sin(netT * Math.PI * 0.8));
  }

  world.ballShadow.position.set(world.ball.position.x, 0.015, world.ball.position.z);
  const s = clamp01(1 - world.ball.position.y * 0.18);
  world.ballShadow.scale.setScalar(s);
}

export function setCamera(
  camera: THREE.PerspectiveCamera,
  pos: [number, number, number],
  target: [number, number, number],
  fov = 46
) {
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(target[0], target[1], target[2]);
  if (camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
}
