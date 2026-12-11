import { Mat2D, type Vec2 } from "./math2d";

export type BoneId =
  | "root"
  | "pelvis"
  | "spine"
  | "chest"
  | "neck"
  | "head"
  | "shoulderL"
  | "upperArmL"
  | "forearmL"
  | "handL"
  | "shoulderR"
  | "upperArmR"
  | "forearmR"
  | "handR"
  | "hipL"
  | "thighL"
  | "shinL"
  | "footL"
  | "toeL"
  | "hipR"
  | "thighR"
  | "shinR"
  | "footR"
  | "toeR";

export interface BoneDef {
  id: BoneId;
  parent: BoneId | null;
  restX: number;
  restY: number;
  restAngle: number; // radians
}

export interface BonePose {
  x?: number;
  y?: number;
  angle?: number; // radians
  sx?: number;
  sy?: number;
}

export interface EvaluatedSkeleton {
  worldMats: Record<BoneId, Mat2D>;
  skinMats: Record<BoneId, Mat2D>;
  worldPositions: Record<BoneId, Vec2>;
}

/**
 * Lalisya's rest-pose bone hierarchy in local character space (origin (0,0) at ground between feet).
 * Total standing height ~620px.
 */
export const LALISYA_BONE_DEFS: BoneDef[] = [
  { id: "root", parent: null, restX: 0, restY: 0, restAngle: 0 },
  { id: "pelvis", parent: "root", restX: 0, restY: -265, restAngle: 0 },
  { id: "spine", parent: "pelvis", restX: 0, restY: -45, restAngle: 0 },
  { id: "chest", parent: "spine", restX: 0, restY: -75, restAngle: 0 },
  { id: "neck", parent: "chest", restX: 0, restY: -42, restAngle: 0 },
  { id: "head", parent: "neck", restX: 0, restY: -24, restAngle: 0 },

  // Left arm (viewer's left in front view; far/near in side views)
  { id: "shoulderL", parent: "chest", restX: -44, restY: -10, restAngle: 0 },
  { id: "upperArmL", parent: "shoulderL", restX: 0, restY: 0, restAngle: Math.PI / 2 },
  { id: "forearmL", parent: "upperArmL", restX: 92, restY: 0, restAngle: 0 },
  { id: "handL", parent: "forearmL", restX: 84, restY: 0, restAngle: 0 },

  // Right arm
  { id: "shoulderR", parent: "chest", restX: 44, restY: -10, restAngle: 0 },
  { id: "upperArmR", parent: "shoulderR", restX: 0, restY: 0, restAngle: Math.PI / 2 },
  { id: "forearmR", parent: "upperArmR", restX: 92, restY: 0, restAngle: 0 },
  { id: "handR", parent: "forearmR", restX: 84, restY: 0, restAngle: 0 },

  // Left leg
  { id: "hipL", parent: "pelvis", restX: -24, restY: 8, restAngle: 0 },
  { id: "thighL", parent: "hipL", restX: 0, restY: 0, restAngle: Math.PI / 2 },
  { id: "shinL", parent: "thighL", restX: 118, restY: 0, restAngle: 0 },
  { id: "footL", parent: "shinL", restX: 116, restY: 0, restAngle: -Math.PI / 2 },
  { id: "toeL", parent: "footL", restX: 28, restY: 0, restAngle: 0 },

  // Right leg
  { id: "hipR", parent: "pelvis", restX: 24, restY: 8, restAngle: 0 },
  { id: "thighR", parent: "hipR", restX: 0, restY: 0, restAngle: Math.PI / 2 },
  { id: "shinR", parent: "thighR", restX: 118, restY: 0, restAngle: 0 },
  { id: "footR", parent: "shinR", restX: 116, restY: 0, restAngle: -Math.PI / 2 },
  { id: "toeR", parent: "footR", restX: 28, restY: 0, restAngle: 0 },
];

// Precompute inverse rest matrices once
const REST_WORLD: Record<string, Mat2D> = {};
const INV_REST_WORLD: Record<string, Mat2D> = {};

for (const b of LALISYA_BONE_DEFS) {
  const local = Mat2D.fromTRS(b.restX, b.restY, b.restAngle);
  const world = b.parent ? Mat2D.mul(REST_WORLD[b.parent], local) : local;
  REST_WORLD[b.id] = world;
  INV_REST_WORLD[b.id] = Mat2D.invert(world);
}

/**
 * Evaluates world transforms and LBS skinning matrices for all bones.
 */
export function evaluateSkeleton(
  overrides: Partial<Record<BoneId, BonePose>>,
  rootOffset: Vec2 = { x: 0, y: 0 },
  scaleX = 1,
  scaleY = 1
): EvaluatedSkeleton {
  const worldMats = {} as Record<BoneId, Mat2D>;
  const skinMats = {} as Record<BoneId, Mat2D>;
  const worldPositions = {} as Record<BoneId, Vec2>;

  for (const b of LALISYA_BONE_DEFS) {
    const ov = overrides[b.id];
    const x = ov?.x ?? b.restX;
    const y = ov?.y ?? b.restY;
    const angle = ov?.angle ?? b.restAngle;
    const sx = ov?.sx ?? 1;
    const sy = ov?.sy ?? 1;

    let local = Mat2D.fromTRS(x, y, angle, sx, sy);
    if (b.id === "root") {
      local = Mat2D.fromTRS(rootOffset.x + x, rootOffset.y + y, angle, scaleX * sx, scaleY * sy);
    }
    const world = b.parent ? Mat2D.mul(worldMats[b.parent], local) : local;
    worldMats[b.id] = world;
    skinMats[b.id] = Mat2D.mul(world, INV_REST_WORLD[b.id]);
    worldPositions[b.id] = Mat2D.transformPoint(world, { x: 0, y: 0 });
  }

  return { worldMats, skinMats, worldPositions };
}

export function getRestWorldPos(boneId: BoneId): Vec2 {
  return Mat2D.transformPoint(REST_WORLD[boneId], { x: 0, y: 0 });
}
