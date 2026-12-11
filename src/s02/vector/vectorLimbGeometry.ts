import type { Vec2 } from "../mesh/math2d";

export function normalize(v: Vec2): Vec2 {
  const len = Math.hypot(v.x, v.y) || 1;
  return { x: v.x / len, y: v.y / len };
}

export function perp(v: Vec2): Vec2 {
  return { x: -v.y, y: v.x };
}

export function add(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function mul(v: Vec2, s: number): Vec2 {
  return { x: v.x * s, y: v.y * s };
}

/**
 * Generates a continuous smooth Bézier SVG path for a 2-segment limb (A -> B -> C)
 * such as Shoulder -> Elbow -> Wrist or Hip -> Knee -> Ankle.
 * Avoids rigid rectangular joints and sharp broken corners.
 */
export function buildContinuousLimbPath(
  a: Vec2,
  b: Vec2,
  c: Vec2,
  rA: number,
  rB: number,
  rC: number
): string {
  const dirAB = normalize({ x: b.x - a.x, y: b.y - a.y });
  const dirBC = normalize({ x: c.x - b.x, y: c.y - b.y });
  const dirMid = normalize(add(dirAB, dirBC));

  const nA = perp(dirAB);
  const nB = perp(dirMid);
  const nC = perp(dirBC);

  const aL = add(a, mul(nA, rA));
  const aR = add(a, mul(nA, -rA));
  const bL = add(b, mul(nB, rB));
  const bR = add(b, mul(nB, -rB));
  const cL = add(c, mul(nC, rC));
  const cR = add(c, mul(nC, -rC));

  // Smooth quadratic control points along segments
  const abMidL = add(mul(add(aL, bL), 0.5), mul(nA, 0.5));
  const bcMidL = add(mul(add(bL, cL), 0.5), mul(nC, 0.5));
  const bcMidR = add(mul(add(cR, bR), 0.5), mul(nC, -0.5));
  const abMidR = add(mul(add(bR, aR), 0.5), mul(nA, -0.5));

  // Cap at A (shoulder/hip rounded cap)
  const capA = add(a, mul(dirAB, -rA * 0.72));

  return [
    `M ${aL.x.toFixed(1)},${aL.y.toFixed(1)}`,
    `Q ${abMidL.x.toFixed(1)},${abMidL.y.toFixed(1)} ${bL.x.toFixed(1)},${bL.y.toFixed(1)}`,
    `Q ${bcMidL.x.toFixed(1)},${bcMidL.y.toFixed(1)} ${cL.x.toFixed(1)},${cL.y.toFixed(1)}`,
    `L ${cR.x.toFixed(1)},${cR.y.toFixed(1)}`,
    `Q ${bcMidR.x.toFixed(1)},${bcMidR.y.toFixed(1)} ${bR.x.toFixed(1)},${bR.y.toFixed(1)}`,
    `Q ${abMidR.x.toFixed(1)},${abMidR.y.toFixed(1)} ${aR.x.toFixed(1)},${aR.y.toFixed(1)}`,
    `Q ${capA.x.toFixed(1)},${capA.y.toFixed(1)} ${aL.x.toFixed(1)},${aL.y.toFixed(1)}`,
    "Z",
  ].join(" ");
}

/**
 * Computes a subtle inner joint fold line at elbow/knee.
 */
export function buildJointCreasePath(a: Vec2, b: Vec2, c: Vec2, width: number): string {
  const dirAB = normalize({ x: b.x - a.x, y: b.y - a.y });
  const dirBC = normalize({ x: c.x - b.x, y: c.y - b.y });
  const cross = dirAB.x * dirBC.y - dirAB.y * dirBC.x;
  if (Math.abs(cross) < 0.14) return "";
  const dirMid = normalize(add(dirAB, dirBC));
  const nB = perp(dirMid);
  const side = cross > 0 ? 1 : -1;
  const p1 = add(b, mul(nB, side * width * 0.15));
  const p2 = add(b, mul(nB, side * width * 0.75));
  return `M ${p1.x.toFixed(1)},${p1.y.toFixed(1)} Q ${b.x.toFixed(1)},${b.y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
}
