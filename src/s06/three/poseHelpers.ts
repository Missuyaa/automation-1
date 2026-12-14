import * as THREE from "three";
import type { StickmanExpression } from "../engine/Character3DRig";
import type { PenaltyWorld } from "./PenaltyWorld";

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/**
 * 3D diving/sidestepping goalkeeper along the goal line (x = 0 -> -1.95m).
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
  world.keeper.group.rotation.y = 0; // faces +Z (toward penalty spot)

  const diveArc = Math.sin(t * Math.PI) * 0.22;
  const isDiving = t > 0.15;

  world.keeper.applyPose({
    pelvisY:
      (opts?.crouchOverride !== undefined ? 0.72 - opts.crouchOverride * 0.16 : lerp(0.68, 0.62, t)) +
      diveArc,
    torsoPitch: lerp(0.12, 0.2, t),
    torsoRoll: isDiving ? lerp(0, 0.55, t) : 0, // leans toward -X (keeper's right)!
    headPitch: -0.08,
    headYaw: opts?.headTurn ?? lerp(0, 0.35, t),
    leftShoulderZ: opts?.catching ? 1.05 : lerp(0.35, 1.35, t),
    leftShoulderX: opts?.catching ? -0.95 : -0.45,
    leftElbowX: opts?.catching ? -0.35 : -0.4,
    rightShoulderZ: opts?.catching ? 0.55 : lerp(-0.35, 0.65, t),
    rightShoulderX: opts?.catching ? -0.9 : opts?.brushKnee ? -0.8 : -0.35,
    rightElbowX: opts?.brushKnee ? -0.9 : -0.45,
    leftHipX: -0.25,
    leftHipZ: lerp(0.08, 0.32, t),
    leftKneeX: 0.45,
    rightHipX: -0.18,
    rightHipZ: lerp(-0.08, -0.38, t),
    rightKneeX: 0.35,
    expression,
    lookX,
    lookY,
    gloveClose,
    sweatDrop: expression === "shocked",
  });
}

/**
 * 3D penalty kicker facing -Z (toward goal at z=0).
 */
export function poseKicker2D(world: PenaltyWorld, simFrame: number, facingDir: -1 | 1 = 1) {
  const approachT = clamp01((simFrame + 20) / 15);
  const zPos = lerp(13.6, 11.18, approachT);
  world.kicker.group.position.set(-0.22, 0, zPos);
  world.kicker.group.rotation.y = facingDir < 0 ? Math.PI - 0.12 : Math.PI; // faces -Z (toward goal at z=0)

  const runStride = simFrame < -5 ? Math.sin(approachT * Math.PI * 3.5) * 0.45 : 0;
  const swingT = clamp01((simFrame + 5) / 6);
  const kickHipX = simFrame < -5 ? runStride : lerp(0.75, -0.95, swingT);

  world.kicker.applyPose({
    pelvisY: lerp(0.72, 0.68, approachT),
    torsoPitch: lerp(0.08, -0.12, swingT),
    leftShoulderX: simFrame < -5 ? -runStride * 0.8 : lerp(-0.4, 0.5, swingT),
    leftShoulderZ: 0.32,
    leftElbowX: -0.45,
    rightShoulderX: simFrame < -5 ? runStride * 0.8 : lerp(0.4, -0.6, swingT),
    rightShoulderZ: -0.32,
    rightElbowX: -0.45,
    leftHipX: simFrame < -5 ? -runStride : -0.12,
    leftKneeX: simFrame < -5 ? 0.3 : 0.18,
    rightHipX: kickHipX,
    rightKneeX: simFrame < -1 ? 0.55 : 0.1,
    expression: "focused",
    lookY: 0.1,
  });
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

export function updateBallForSim(world: PenaltyWorld, simFrame: number, caught: boolean) {
  const flightT = clamp01(simFrame / 15);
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
      world.ball.position.set(-1.95, 0.78, 0.48);
      world.ball.rotation.set(-10, 3, 0);
    }
    updateNetRipple(world, 0);
  } else {
    if (simFrame <= 15) {
      const bx = lerp(0, -3.05, flightT);
      const by = lerp(0.16, 0.42, flightT) + arcY;
      const bz = lerp(11, 0, flightT);
      world.ball.position.set(bx, by, bz);
      world.ball.rotation.set(-flightT * 12, flightT * 4, 0);
      updateNetRipple(world, 0);
    } else {
      const netT = clamp01((simFrame - 15) / 7);
      world.ball.position.set(-3.05, lerp(0.42, 0.22, netT), lerp(0, -1.65, netT));
      world.ball.rotation.set(-12 - netT * 3, 4, 0);
      const rippleEnv = Math.sin(clamp01((simFrame - 17) / 8) * Math.PI);
      updateNetRipple(world, rippleEnv);
    }
  }

  world.ballShadow.position.set(world.ball.position.x, 0.015, world.ball.position.z);
  const hScale = Math.max(0.55, 1 - world.ball.position.y * 0.28);
  world.ballShadow.scale.setScalar(hScale);
}

export function setCamera(
  camera: THREE.PerspectiveCamera,
  pos: [number, number, number],
  target: [number, number, number],
  fov = 46
) {
  camera.fov = fov;
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(target[0], target[1], target[2]);
  camera.updateProjectionMatrix();
}
