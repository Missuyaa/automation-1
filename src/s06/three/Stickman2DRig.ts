import * as THREE from "three";

export type StickmanExpression = "neutral" | "shocked" | "curious" | "focused" | "relieved";

export type StickmanPoseState = {
  // Normalized pose parameters
  crouch: number; // 0..1
  leanDeg: number; // -65..65 (tilts body laterally)
  leftArmAngle: number; // radians from down
  leftElbowBend: number; // -1..1
  rightArmAngle: number;
  rightElbowBend: number;
  leftHipAngle: number;
  leftKneeBend: number;
  rightHipAngle: number;
  rightKneeBend: number;
  gloveClose: number; // 0 = open, 1 = closed
  headTiltDeg: number;
  headTurn: number; // -1 (look left) .. 0 (front) .. +1 (look right)
  expression: StickmanExpression;
  lookX: number;
  lookY: number;
  brushKnee?: number; // 0..1 for SH04
  sweatDrop?: boolean;
};

export interface Stickman2D {
  group: THREE.Group;
  plane: THREE.Mesh;
  shadow: THREE.Mesh;
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  update: (state: StickmanPoseState, cameraPos: THREE.Vector3) => void;
  dispose: () => void;
}

const INK = "#0F172A";

function drawTaperedLimb(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  wStart: number,
  wEnd: number,
  color = "#1E293B"
) {
  // Draw thick dark outline + inner fill along a 2-segment curved limb
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Outer ink stroke
  ctx.strokeStyle = INK;
  ctx.lineWidth = wStart + 8;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(x1, y1, x2, y2);
  ctx.stroke();

  // Inner limb fill (slightly tapered via two strokes)
  ctx.strokeStyle = color;
  ctx.lineWidth = wStart;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();

  ctx.lineWidth = wEnd;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawShoe(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleRad: number,
  color: string,
  dir: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  const toeX = dir >= 0 ? 28 : -28;
  ctx.ellipse(toeX * 0.35, 4, 30, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Sole highlight
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, 10);
  ctx.lineTo(18, 10);
  ctx.stroke();
  ctx.restore();
}

function drawGlove(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleRad: number,
  closeAmount: number,
  primaryColor: string,
  accentColor: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);

  const w = 26 - closeAmount * 7;
  const h = 32;

  // Cuff
  ctx.fillStyle = accentColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.roundRect(-w * 0.68, -h - 10, w * 1.36, 16, 6);
  ctx.fill();
  ctx.stroke();

  // Palm / mitt
  ctx.fillStyle = primaryColor;
  ctx.beginPath();
  ctx.roundRect(-w, -h * 0.65, w * 2, h * 1.5, 16);
  ctx.fill();
  ctx.stroke();

  // Thumb
  if (closeAmount < 0.7) {
    ctx.beginPath();
    ctx.ellipse(w * 0.95, 0, 10, 14, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function createStickman2D(options: {
  role: "keeper" | "kicker";
  jerseyColor: string;
  accentColor: string;
  shoeColor: string;
  heightMeters?: number;
}): Stickman2D {
  const { role, jerseyColor, accentColor, shoeColor, heightMeters = 1.85 } = options;

  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  const planeW = heightMeters * 0.75;
  const planeH = heightMeters;
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.04,
    side: THREE.DoubleSide,
  });

  const plane = new THREE.Mesh(new THREE.PlaneGeometry(planeW, planeH), mat);
  // groundY = 945px; shoe bottom = 945 + 18 = 963px. Align 963px to world y = +0.015m so shoes NEVER sink into grass!
  plane.position.y = planeH * 0.5 - ((1024 - 963) / 1024) * planeH + 0.015;

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 24),
    new THREE.MeshBasicMaterial({
      color: "#090D16",
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.rotation.z = -0.55;
  shadow.scale.set(1.55, 0.85, 1);
  shadow.position.set(-0.18, 0.015, -0.14);

  const group = new THREE.Group();
  group.add(shadow);
  group.add(plane);

  const renderCharacter = (s: StickmanPoseState) => {
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Anchor feet at groundY = 945 inside 1024px canvas so shoes NEVER sink below y = 0 even when leaning!
    const groundY = 945;
    const crouchPx = s.crouch * 52;
    const bodyHeightPx = 295 - crouchPx;

    // Keep feet planted at groundY; apply lean only to upper body (hips upward) so BOTH shoes stay at exact y = 0!
    ctx.save();
    ctx.translate(W * 0.5, groundY - bodyHeightPx);

    // --- LEGS (grounded cleanly at y = bodyHeightPx) ---
    const legLen1 = 145;
    const legLen2 = 140;
    const makeLegCoords = (side: -1 | 1, hipAng: number, kneeBend: number) => {
      const hx = side * 34;
      const hy = 12;
      const kx = hx + Math.sin(hipAng) * legLen1;
      const ky = hy + Math.cos(hipAng) * legLen1;
      const fx = kx + Math.sin(hipAng + kneeBend) * legLen2;
      const fy = Math.min(bodyHeightPx, ky + Math.cos(hipAng + kneeBend) * legLen2);
      return { hx, hy, kx, ky, fx, fy };
    };

    const lLeg = makeLegCoords(-1, s.leftHipAngle, s.leftKneeBend);
    const rLeg = makeLegCoords(1, s.rightHipAngle, s.rightKneeBend);

    drawTaperedLimb(ctx, lLeg.hx, lLeg.hy, lLeg.kx, lLeg.ky, lLeg.fx, lLeg.fy, 20, 14);
    drawShoe(ctx, lLeg.fx, lLeg.fy, s.headTurn * 0.15, shoeColor, s.headTurn >= -0.1 ? 1 : -1);

    drawTaperedLimb(ctx, rLeg.hx, rLeg.hy, rLeg.kx, rLeg.ky, rLeg.fx, rLeg.fy, 20, 14);
    drawShoe(ctx, rLeg.fx, rLeg.fy, s.headTurn * 0.15, shoeColor, s.headTurn >= -0.1 ? 1 : -1);

    // Pivot upper body lean from the hips so legs stay 100% grounded!
    ctx.rotate((s.leanDeg * Math.PI) / 180);

    // --- BACK ARM ---
    const armLen1 = 115;
    const armLen2 = 110;
    const lShoulderX = -56;
    const lShoulderY = -175;
    const lElbowX = lShoulderX + Math.sin(s.leftArmAngle) * armLen1;
    const lElbowY = lShoulderY + Math.cos(s.leftArmAngle) * armLen1;
    const lHandX = lElbowX + Math.sin(s.leftArmAngle + s.leftElbowBend) * armLen2;
    const lHandY = lElbowY + Math.cos(s.leftArmAngle + s.leftElbowBend) * armLen2;

    drawTaperedLimb(ctx, lShoulderX, lShoulderY, lElbowX, lElbowY, lHandX, lHandY, 17, 13);
    if (role === "keeper") {
      drawGlove(ctx, lHandX, lHandY, -s.leftArmAngle * 0.5, s.gloveClose, jerseyColor, accentColor);
    } else {
      ctx.fillStyle = "#1E293B";
      ctx.beginPath();
      ctx.arc(lHandX, lHandY, 15, 0, Math.PI * 2);
      ctx.fill();
    }

    // --- SHORTS + JERSEY TORSO (2D Cartoon Illustration Style!) ---
    // Shorts
    ctx.fillStyle = "#0F172A";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(-52, -26, 104, 62, 18);
    ctx.fill();
    ctx.stroke();

    // Jersey Body (tapered shoulders -> waist)
    ctx.fillStyle = jerseyColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-64, -190);
    ctx.quadraticCurveTo(0, -205, 64, -190);
    ctx.lineTo(50, -18);
    ctx.quadraticCurveTo(0, -10, -50, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chest stripe
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.rect(-54, -135, 108, 28);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.strokeRect(-54, -135, 108, 28);

    // Jersey collar
    ctx.fillStyle = accentColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, -190, 28, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft cel shadow on right side of jersey
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    ctx.beginPath();
    ctx.moveTo(22, -190);
    ctx.lineTo(64, -190);
    ctx.lineTo(50, -18);
    ctx.lineTo(18, -15);
    ctx.closePath();
    ctx.fill();

    // --- NECK ---
    ctx.strokeStyle = INK;
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(0, -195);
    ctx.lineTo(0, -238);
    ctx.stroke();

    // --- HEAD (~1/3 standing height: R = 132px!) ---
    ctx.save();
    ctx.translate(0, -345);
    ctx.rotate((s.headTiltDeg * Math.PI) / 180);

    const R = 132;
    const faceShiftX = s.headTurn * 36;

    // Ears
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    if (s.headTurn < 0.7) {
      ctx.beginPath();
      ctx.ellipse(-R + 6, 8, 18, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (s.headTurn > -0.7) {
      ctx.beginPath();
      ctx.ellipse(R - 6, 8, 18, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Round white head with thick outline
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Subtle rim shade on head
    ctx.fillStyle = "rgba(148, 163, 184, 0.22)";
    ctx.beginPath();
    ctx.arc(0, 0, R - 5, -0.35 * Math.PI, 0.45 * Math.PI);
    ctx.fill();

    // Rosy cheeks
    ctx.fillStyle = "rgba(244, 114, 182, 0.36)";
    ctx.beginPath();
    ctx.ellipse(faceShiftX - 62, 26, 20, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(faceShiftX + 62, 26, 20, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute cartoon nose curve
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(faceShiftX + (s.headTurn >= 0 ? 4 : -4), 14, 7, 0.2 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Unique expressive comic eyes (asymmetrical charm + expressive lids!)
    const eyeScaleY = s.expression === "shocked" ? 1.28 : s.expression === "focused" ? 0.78 : 1.0;
    for (const side of [-1, 1]) {
      const ex = faceShiftX + side * 36;
      const ey = -12;
      const asym = s.expression === "curious" && side === 1 ? 1.16 : 1.0;
      ctx.save();
      ctx.translate(ex, ey);
      ctx.scale(1, eyeScaleY * asym);
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 29, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(s.lookX * 8, s.lookY * 6, s.expression === "shocked" ? 8 : 12, 0, Math.PI * 2);
      ctx.fill();

      // Double anime/cartoon eye sparkles
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(s.lookX * 8 - 5, s.lookY * 6 - 5, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(s.lookX * 8 + 4, s.lookY * 6 + 4, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Thick expressive eyebrows
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10.5;
    ctx.lineCap = "round";
    const browY = s.expression === "shocked" ? -60 : s.expression === "focused" ? -40 : -50;
    ctx.beginPath();
    ctx.moveTo(faceShiftX - 62, browY + (s.expression === "focused" ? 10 : 0));
    ctx.quadraticCurveTo(faceShiftX - 36, browY - 14, faceShiftX - 16, browY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(faceShiftX + 16, browY - (s.expression === "curious" ? 16 : 0));
    ctx.quadraticCurveTo(faceShiftX + 36, browY - 14, faceShiftX + 62, browY + (s.expression === "focused" ? 10 : 0));
    ctx.stroke();

    // Mouth (expressive & playful!)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    if (s.expression === "shocked") {
      ctx.fillStyle = "#991B1B";
      ctx.beginPath();
      ctx.ellipse(faceShiftX, 48, 19, 25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#F87171";
      ctx.beginPath();
      ctx.ellipse(faceShiftX, 60, 10, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.expression === "relieved") {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(faceShiftX, 32, 30, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (s.expression === "curious") {
      ctx.beginPath();
      ctx.moveTo(faceShiftX - 20, 46);
      ctx.quadraticCurveTo(faceShiftX, 32, faceShiftX + 20, 48);
      ctx.stroke();
    } else if (s.expression === "focused") {
      // Confident smirk
      ctx.beginPath();
      ctx.moveTo(faceShiftX - 18, 44);
      ctx.quadraticCurveTo(faceShiftX + 4, 54, faceShiftX + 24, 38);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(faceShiftX - 18, 42);
      ctx.quadraticCurveTo(faceShiftX, 54, faceShiftX + 18, 42);
      ctx.stroke();
    }

    // Cute hair tuft peeking under cap!
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(faceShiftX - 30, -48);
    ctx.quadraticCurveTo(faceShiftX - 12, -22, faceShiftX + 6, -46);
    ctx.quadraticCurveTo(faceShiftX + 18, -24, faceShiftX + 34, -48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sporty Cap (Topi) with thick ink outline
    ctx.fillStyle = jerseyColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(0, -34, R * 0.96, Math.PI * 1.05, Math.PI * 1.95);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cap brim pointing in look direction
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    const brimDir = s.headTurn >= -0.05 ? 1 : -1;
    ctx.ellipse(brimDir * 52, -44, 78, 16, brimDir * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Comic sparkle stars on relieved catch!
    if (s.expression === "relieved") {
      ctx.fillStyle = "#FACC15";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      for (const [sx, sy] of [
        [-115, -75],
        [118, -65],
      ]) {
        ctx.beginPath();
        ctx.moveTo(sx, sy - 16);
        ctx.lineTo(sx + 5, sy - 5);
        ctx.lineTo(sx + 16, sy);
        ctx.lineTo(sx + 5, sy + 5);
        ctx.lineTo(sx, sy + 16);
        ctx.lineTo(sx - 5, sy + 5);
        ctx.lineTo(sx - 16, sy);
        ctx.lineTo(sx - 5, sy - 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // Sweat drop
    if (s.sweatDrop) {
      ctx.fillStyle = "#38BDF8";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(94, -40);
      ctx.quadraticCurveTo(112, -14, 94, 0);
      ctx.quadraticCurveTo(76, -14, 94, -40);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore(); // end head

    // --- FRONT ARM (in front of torso) ---
    const rShoulderX = 56;
    const rShoulderY = -175;
    const rElbowX = rShoulderX + Math.sin(s.rightArmAngle) * armLen1;
    const rElbowY = rShoulderY + Math.cos(s.rightArmAngle) * armLen1;
    const rHandX = rElbowX + Math.sin(s.rightArmAngle + s.rightElbowBend) * armLen2;
    const rHandY = rElbowY + Math.cos(s.rightArmAngle + s.rightElbowBend) * armLen2;

    drawTaperedLimb(ctx, rShoulderX, rShoulderY, rElbowX, rElbowY, rHandX, rHandY, 17, 13);
    if (role === "keeper") {
      drawGlove(ctx, rHandX, rHandY, -s.rightArmAngle * 0.5, s.gloveClose, jerseyColor, accentColor);
    } else {
      ctx.fillStyle = "#1E293B";
      ctx.beginPath();
      ctx.arc(rHandX, rHandY, 15, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    texture.needsUpdate = true;
  };

  return {
    group,
    plane,
    shadow,
    canvas,
    texture,
    update: (state, cameraPos) => {
      renderCharacter(state);
      // Billboard Y-axis toward camera so the 2D illustration always faces the lens cleanly
      const dx = cameraPos.x - group.position.x;
      const dz = cameraPos.z - group.position.z;
      plane.rotation.y = Math.atan2(dx, dz);
    },
    dispose: () => {
      texture.dispose();
      mat.dispose();
      plane.geometry.dispose();
      shadow.geometry.dispose();
    },
  };
}
