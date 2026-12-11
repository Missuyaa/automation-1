export interface Vec2 {
  x: number;
  y: number;
}

/** 2D affine matrix [a, b, c, d, tx, ty] representing:
 *  x' = a*x + c*y + tx
 *  y' = b*x + d*y + ty
 */
export type Mat2D = [number, number, number, number, number, number];

export const Mat2D = {
  identity(): Mat2D {
    return [1, 0, 0, 1, 0, 0];
  },

  fromTRS(x: number, y: number, angleRad: number, sx = 1, sy = 1): Mat2D {
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);
    return [cos * sx, sin * sx, -sin * sy, cos * sy, x, y];
  },

  mul(m1: Mat2D, m2: Mat2D): Mat2D {
    const [a1, b1, c1, d1, tx1, ty1] = m1;
    const [a2, b2, c2, d2, tx2, ty2] = m2;
    return [
      a1 * a2 + c1 * b2,
      b1 * a2 + d1 * b2,
      a1 * c2 + c1 * d2,
      b1 * c2 + d1 * d2,
      a1 * tx2 + c1 * ty2 + tx1,
      b1 * tx2 + d1 * ty2 + ty1,
    ];
  },

  invert(m: Mat2D): Mat2D {
    const [a, b, c, d, tx, ty] = m;
    const det = a * d - b * c;
    if (Math.abs(det) < 1e-8) return Mat2D.identity();
    const invDet = 1 / det;
    return [
      d * invDet,
      -b * invDet,
      -c * invDet,
      a * invDet,
      (c * ty - d * tx) * invDet,
      (b * tx - a * ty) * invDet,
    ];
  },

  transformPoint(m: Mat2D, p: Vec2): Vec2 {
    return {
      x: m[0] * p.x + m[2] * p.y + m[4],
      y: m[1] * p.x + m[3] * p.y + m[5],
    };
  },
};

export interface TwoBoneIKResult {
  /** World position of middle joint (knee or elbow) */
  joint: Vec2;
  /** World position of end effector (ankle or wrist) */
  end: Vec2;
  /** World angle (radians) of upper bone (thigh or upperArm) */
  angle1: number;
  /** World angle (radians) of lower bone (shin or forearm) */
  angle2: number;
}

/**
 * Analytical two-bone Inverse Kinematics solver using Law of Cosines.
 * Clamps reach to prevent over-stretching and enforces natural bend direction.
 *
 * @param root World position of hip or shoulder
 * @param target Desired world position of ankle or wrist
 * @param len1 Length of upper bone
 * @param len2 Length of lower bone
 * @param bendSign +1 or -1 to control knee/elbow bend side
 */
export function solveTwoBoneIK(
  root: Vec2,
  target: Vec2,
  len1: number,
  len2: number,
  bendSign: 1 | -1
): TwoBoneIKResult {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const rawDist = Math.hypot(dx, dy);

  const minDist = Math.abs(len1 - len2) + 0.5;
  const maxDist = len1 + len2 - 0.5;
  const dist = Math.max(minDist, Math.min(maxDist, rawDist));

  const baseAngle = Math.atan2(dy, dx);
  const cosA = Math.max(
    -1,
    Math.min(1, (len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist))
  );
  const angleOffset = Math.acos(cosA);

  const angle1 = baseAngle + bendSign * angleOffset;
  const joint: Vec2 = {
    x: root.x + Math.cos(angle1) * len1,
    y: root.y + Math.sin(angle1) * len1,
  };

  const end: Vec2 = {
    x: root.x + (rawDist > 1e-4 ? (dx / rawDist) * dist : 0),
    y: root.y + (rawDist > 1e-4 ? (dy / rawDist) * dist : dist),
  };

  const angle2 = Math.atan2(end.y - joint.y, end.x - joint.x);
  return { joint, end, angle1, angle2 };
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}
