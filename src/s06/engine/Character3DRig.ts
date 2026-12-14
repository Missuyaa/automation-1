import * as THREE from "three";

export type StickmanExpression =
  | "neutral"
  | "shocked"
  | "curious"
  | "focused"
  | "relieved"
  | "smirk"
  | "angry";

export type HeadwearType = "none" | "cap" | "beanie";

export interface Character3DPose {
  /** World hip/pelvis offset relative to character root (meters). */
  pelvisY?: number;
  /** Torso pitch forward(+)/back(-) in radians. */
  torsoPitch?: number;
  /** Torso roll left/right in radians. */
  torsoRoll?: number;
  /** Torso yaw in radians. */
  torsoYaw?: number;

  /** Head pitch, yaw, roll in radians. */
  headPitch?: number;
  headYaw?: number;
  headRoll?: number;

  /** Shoulder rotations (pitch X, roll Z) & elbow bend (X) in radians. */
  leftShoulderX?: number;
  leftShoulderZ?: number;
  leftElbowX?: number;

  rightShoulderX?: number;
  rightShoulderZ?: number;
  rightElbowX?: number;

  /** Hip rotations (pitch X, roll Z) & knee bend (X >= 0 bends backward) in radians. */
  leftHipX?: number;
  leftHipZ?: number;
  leftKneeX?: number;

  rightHipX?: number;
  rightHipZ?: number;
  rightKneeX?: number;

  /** Face state */
  expression?: StickmanExpression;
  lookX?: number;
  lookY?: number;
  blink?: boolean;

  /** Comic emote FX */
  angryPurple?: number; // 0..1
  sweatDrop?: boolean;
  steamPuffs?: number; // 0..1
  gloveClose?: number; // 0..1
}

export interface Character3DOptions {
  jerseyColor: string;
  accentColor: string;
  shoeColor: string;
  jacketColor?: string;
  gloveColor?: string;
  hasGloves?: boolean;
  headwear?: HeadwearType;
  headwearColor?: string;
  hairColor?: string;
  scale?: number;
}

const INK_COLOR = 0x0f172a;

function addCelOutline(
  geometry: THREE.BufferGeometry,
  thickness = 1.09,
  color = INK_COLOR
): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
  });
  const outline = new THREE.Mesh(geometry, mat);
  outline.scale.setScalar(thickness);
  outline.castShadow = false;
  outline.receiveShadow = false;
  return outline;
}

function makeCelMesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  outlineScale = 1.09
): THREE.Group {
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);
  if (outlineScale > 1.0) {
    g.add(addCelOutline(geometry, outlineScale));
  }
  return g;
}

export class Character3DRig {
  public readonly group: THREE.Group;
  public readonly pelvis: THREE.Group;
  public readonly torso: THREE.Group;
  public readonly headGroup: THREE.Group;

  public readonly leftShoulder: THREE.Group;
  public readonly leftElbow: THREE.Group;
  public readonly rightShoulder: THREE.Group;
  public readonly rightElbow: THREE.Group;

  public readonly leftHip: THREE.Group;
  public readonly leftKnee: THREE.Group;
  public readonly rightHip: THREE.Group;
  public readonly rightKnee: THREE.Group;

  public readonly leftHandAnchor: THREE.Group;
  public readonly rightHandAnchor: THREE.Group;

  private readonly headMat: THREE.MeshStandardMaterial;
  private readonly faceCanvas: HTMLCanvasElement;
  private readonly faceCtx: CanvasRenderingContext2D;
  private readonly faceTex: THREE.CanvasTexture;
  private readonly sweatMesh: THREE.Mesh;
  private readonly steamGroup: THREE.Group;
  private readonly contactShadow: THREE.Mesh;
  private lastFaceKey = "";

  private readonly basePelvisY = 0.72;

  constructor(options: Character3DOptions) {
    const {
      jerseyColor,
      accentColor,
      shoeColor,
      jacketColor = "#1E3A5F",
      gloveColor = "#1D4ED8",
      hasGloves = false,
      headwear = "none",
      headwearColor = jerseyColor,
      hairColor = "#451A03",
      scale = 1,
    } = options;

    this.group = new THREE.Group();
    this.group.scale.setScalar(scale);

    // Grounded contact shadow
    this.contactShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.36, 24),
      new THREE.MeshBasicMaterial({
        color: 0x090d16,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );
    this.contactShadow.rotation.x = -Math.PI / 2;
    this.contactShadow.position.y = 0.012;
    this.group.add(this.contactShadow);

    this.pelvis = new THREE.Group();
    this.pelvis.position.y = this.basePelvisY;
    this.group.add(this.pelvis);

    const limbMat = new THREE.MeshStandardMaterial({
      color: "#1E293B",
      roughness: 0.72,
      metalness: 0.05,
    });
    const shirtMat = new THREE.MeshStandardMaterial({
      color: jerseyColor,
      roughness: 0.65,
      metalness: 0.04,
    });
    const jacketMat = new THREE.MeshStandardMaterial({
      color: jacketColor,
      roughness: 0.68,
      metalness: 0.04,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      roughness: 0.55,
      metalness: 0.05,
    });
    const shortsMat = new THREE.MeshStandardMaterial({
      color: "#1E293B",
      roughness: 0.8,
    });
    const shoeMat = new THREE.MeshStandardMaterial({
      color: shoeColor,
      roughness: 0.55,
      metalness: 0.08,
    });
    const handMat = new THREE.MeshStandardMaterial({
      color: hasGloves ? gloveColor : "#FCEBD9",
      roughness: 0.55,
    });

    // Shorts / Pelvis block
    const shortsGeo = new THREE.CylinderGeometry(0.16, 0.175, 0.14, 16);
    const shorts = makeCelMesh(shortsGeo, shortsMat, 1.08);
    shorts.position.y = 0.02;
    this.pelvis.add(shorts);

    // Torso group (pivots from pelvis)
    this.torso = new THREE.Group();
    this.torso.position.y = 0.08;
    this.pelvis.add(this.torso);

    // Inner tee / hoodie base
    const torsoGeo = new THREE.CylinderGeometry(0.145, 0.16, 0.42, 18);
    const torsoMesh = makeCelMesh(torsoGeo, shirtMat, 1.08);
    torsoMesh.position.y = 0.21;
    this.torso.add(torsoMesh);

    // Open zip-up jacket panels (left & right) + ribbed bottom hem
    for (const side of [-1, 1]) {
      const panelGeo = new THREE.CylinderGeometry(
        0.155,
        0.168,
        0.38,
        14,
        1,
        false,
        side < 0 ? Math.PI * 0.14 : -Math.PI * 0.94,
        Math.PI * 0.8
      );
      const panel = makeCelMesh(panelGeo, jacketMat, 1.05);
      panel.position.y = 0.22;
      this.torso.add(panel);

      // Pocket trim
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.08, 0.025), accentMat);
      pocket.position.set(side * 0.09, 0.12, 0.15);
      pocket.rotation.z = side * -0.18;
      this.torso.add(pocket);

      // Hoodie drawstring
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 8), accentMat);
      cord.position.set(side * 0.042, 0.34, 0.158);
      this.torso.add(cord);
    }

    // Ribbed bottom hem cuff
    const hemGeo = new THREE.CylinderGeometry(0.168, 0.17, 0.055, 18);
    const hem = makeCelMesh(hemGeo, accentMat, 1.06);
    hem.position.y = 0.04;
    this.torso.add(hem);

    // Hoodie collar & back hood
    const collarGeo = new THREE.TorusGeometry(0.115, 0.036, 10, 20);
    const collarMesh = makeCelMesh(collarGeo, accentMat, 1.08);
    collarMesh.rotation.x = Math.PI / 2 - 0.15;
    collarMesh.position.set(0, 0.415, -0.02);
    this.torso.add(collarMesh);

    const backHood = makeCelMesh(new THREE.SphereGeometry(0.135, 14, 12), accentMat, 1.07);
    backHood.scale.set(1.1, 0.62, 0.85);
    backHood.position.set(0, 0.38, -0.12);
    this.torso.add(backHood);

    // Head group (organic oval/jawed head, NOT a pure sphere!)
    this.headGroup = new THREE.Group();
    this.headGroup.position.y = 0.46;
    this.torso.add(this.headGroup);

    this.headMat = new THREE.MeshStandardMaterial({
      color: "#FCEBD9",
      roughness: 0.62,
      metalness: 0.02,
    });
    const headGeo = new THREE.SphereGeometry(0.275, 28, 24);
    const headBase = new THREE.Mesh(headGeo, this.headMat);
    headBase.scale.set(0.96, 1.05, 0.92);
    headBase.position.y = 0.275;
    headBase.castShadow = true;
    headBase.receiveShadow = true;
    this.headGroup.add(headBase);

    const headOutline = addCelOutline(headGeo, 1.07);
    headOutline.scale.set(0.96 * 1.07, 1.05 * 1.07, 0.92 * 1.07);
    headOutline.position.y = 0.275;
    this.headGroup.add(headOutline);

    // 2D Expressive Face Canvas mounted cleanly on front of 3D head
    this.faceCanvas = document.createElement("canvas");
    this.faceCanvas.width = 512;
    this.faceCanvas.height = 512;
    this.faceCtx = this.faceCanvas.getContext("2d")!;
    this.faceTex = new THREE.CanvasTexture(this.faceCanvas);
    this.faceTex.colorSpace = THREE.SRGBColorSpace;
    this.faceTex.minFilter = THREE.LinearFilter;

    const facePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.46),
      new THREE.MeshBasicMaterial({
        map: this.faceTex,
        transparent: true,
        depthWrite: false,
      })
    );
    facePlane.position.set(0, 0.265, 0.265);
    this.headGroup.add(facePlane);

    // Hair tuft on back/top of head
    const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.78 });
    const hairGeo = new THREE.SphereGeometry(0.27, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.48);
    const hairMesh = makeCelMesh(hairGeo, hairMat, 1.06);
    hairMesh.scale.set(1.06, 0.95, 0.96);
    hairMesh.position.set(0, 0.285, -0.02);
    hairMesh.rotation.x = -0.22;
    this.headGroup.add(hairMesh);

    // Optional 3D Headwear (casual beanie with ribbed cuff or visor cap)
    if (headwear === "cap" || headwear === "beanie") {
      const capMat = new THREE.MeshStandardMaterial({ color: headwearColor, roughness: 0.72 });
      const domeGeo = new THREE.SphereGeometry(0.28, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.46);
      const dome = makeCelMesh(domeGeo, capMat, 1.06);
      dome.scale.set(0.98, 0.95, 0.95);
      dome.position.set(0, 0.33, -0.01);
      dome.rotation.x = -0.18;
      this.headGroup.add(dome);

      if (headwear === "beanie") {
        // Ribbed folded beanie cuff
        const cuffGeo = new THREE.TorusGeometry(0.255, 0.042, 12, 24);
        const cuff = makeCelMesh(cuffGeo, capMat, 1.06);
        cuff.rotation.x = Math.PI / 2 - 0.2;
        cuff.position.set(0, 0.39, 0.0);
        this.headGroup.add(cuff);
      } else if (headwear === "cap") {
        const visorGeo = new THREE.CylinderGeometry(0.26, 0.28, 0.035, 18, 1, false, -Math.PI * 0.4, Math.PI * 0.8);
        const visor = makeCelMesh(visorGeo, accentMat, 1.07);
        visor.position.set(0, 0.43, 0.14);
        visor.rotation.x = 0.16;
        this.headGroup.add(visor);
      }
    }

    // Sweat drop emote (hidden by default)
    const sweatGeo = new THREE.ConeGeometry(0.038, 0.11, 12);
    this.sweatMesh = new THREE.Mesh(
      sweatGeo,
      new THREE.MeshStandardMaterial({ color: "#38BDF8", roughness: 0.2, metalness: 0.1 })
    );
    this.sweatMesh.position.set(0.26, 0.42, 0.14);
    this.sweatMesh.rotation.z = -0.25;
    this.sweatMesh.visible = false;
    this.headGroup.add(this.sweatMesh);

    // Steam puffs emote (hidden by default)
    this.steamGroup = new THREE.Group();
    const steamMat = new THREE.MeshStandardMaterial({ color: "#F8FAFC", roughness: 0.9 });
    const puffOffsets = [
      [-0.28, 0.56, 0, 0.08],
      [-0.36, 0.68, 0.03, 0.11],
      [0.28, 0.56, 0, 0.08],
      [0.36, 0.68, 0.03, 0.11],
    ];
    for (const [px, py, pz, r] of puffOffsets) {
      const puff = makeCelMesh(new THREE.SphereGeometry(r, 12, 10), steamMat, 1.12);
      puff.position.set(px, py, pz);
      this.steamGroup.add(puff);
    }
    this.steamGroup.visible = false;
    this.headGroup.add(this.steamGroup);

    // Helper to build articulated 3D arm (jacket sleeves + ribbed cuffs!)
    const buildArm = (side: -1 | 1) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.18, 0.37, 0);
      this.torso.add(shoulder);

      const sleeve = makeCelMesh(new THREE.SphereGeometry(0.056, 12, 10), jacketMat, 1.12);
      shoulder.add(sleeve);

      const upperGeo = new THREE.CylinderGeometry(0.044, 0.04, 0.22, 12);
      const upper = makeCelMesh(upperGeo, jacketMat, 1.12);
      upper.position.y = -0.11;
      shoulder.add(upper);

      const elbow = new THREE.Group();
      elbow.position.y = -0.22;
      shoulder.add(elbow);

      const elbowJoint = makeCelMesh(new THREE.SphereGeometry(0.041, 10, 8), jacketMat, 1.12);
      elbow.add(elbowJoint);

      const foreGeo = new THREE.CylinderGeometry(0.04, 0.035, 0.19, 12);
      const fore = makeCelMesh(foreGeo, jacketMat, 1.12);
      fore.position.y = -0.095;
      elbow.add(fore);

      // Ribbed wrist cuff
      const cuffGeo = new THREE.CylinderGeometry(0.038, 0.036, 0.04, 12);
      const cuff = makeCelMesh(cuffGeo, accentMat, 1.12);
      cuff.position.y = -0.195;
      elbow.add(cuff);

      const handAnchor = new THREE.Group();
      handAnchor.position.y = -0.23;
      elbow.add(handAnchor);

      const handGeo = hasGloves
        ? new THREE.SphereGeometry(0.068, 14, 12)
        : new THREE.SphereGeometry(0.044, 12, 10);
      const hand = makeCelMesh(handGeo, handMat, 1.12);
      if (hasGloves) hand.scale.set(1.05, 1.25, 0.72);
      handAnchor.add(hand);

      return { shoulder, elbow, handAnchor };
    };

    const lArm = buildArm(-1);
    this.leftShoulder = lArm.shoulder;
    this.leftElbow = lArm.elbow;
    this.leftHandAnchor = lArm.handAnchor;

    const rArm = buildArm(1);
    this.rightShoulder = rArm.shoulder;
    this.rightElbow = rArm.elbow;
    this.rightHandAnchor = rArm.handAnchor;

    // Helper to build articulated 3D leg
    const buildLeg = (side: -1 | 1) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.085, -0.02, 0);
      this.pelvis.add(hip);

      const thighGeo = new THREE.CylinderGeometry(0.036, 0.03, 0.32, 10);
      const thigh = makeCelMesh(thighGeo, limbMat, 1.16);
      thigh.position.y = -0.16;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.y = -0.32;
      hip.add(knee);

      const kneeJoint = makeCelMesh(new THREE.SphereGeometry(0.032, 10, 8), limbMat, 1.16);
      knee.add(kneeJoint);

      const shinGeo = new THREE.CylinderGeometry(0.03, 0.024, 0.32, 10);
      const shin = makeCelMesh(shinGeo, limbMat, 1.16);
      shin.position.y = -0.16;
      knee.add(shin);

      // 3D Shoe pointing +Z (character forward)
      const shoeGeo = new THREE.CapsuleGeometry(0.048, 0.11, 6, 12);
      const shoe = makeCelMesh(shoeGeo, shoeMat, 1.12);
      shoe.rotation.x = Math.PI / 2;
      shoe.scale.set(1.0, 1.0, 0.78);
      shoe.position.set(0, -0.34, 0.045);
      knee.add(shoe);

      return { hip, knee };
    };

    const lLeg = buildLeg(-1);
    this.leftHip = lLeg.hip;
    this.leftKnee = lLeg.knee;

    const rLeg = buildLeg(1);
    this.rightHip = rLeg.hip;
    this.rightKnee = rLeg.knee;

    this.drawFace("neutral", 0, 0, false);
  }

  private drawFace(
    expression: StickmanExpression,
    lookX: number,
    lookY: number,
    blink: boolean
  ) {
    const key = `${expression}|${lookX.toFixed(2)}|${lookY.toFixed(2)}|${blink}`;
    if (key === this.lastFaceKey) return;
    this.lastFaceKey = key;

    const ctx = this.faceCtx;
    const W = 512;
    const H = 512;
    ctx.clearRect(0, 0, W, H);

    const cx = W * 0.5;
    const cy = H * 0.5;

    // Rosy cheeks
    ctx.fillStyle = "rgba(251, 113, 133, 0.36)";
    ctx.beginPath();
    ctx.ellipse(cx - 105, cy + 38, 32, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 105, cy + 38, 32, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    const eyeY = cy - 22;
    const eyeOffsets = [-64, 64];
    const pxOff = lookX * 14;
    const pyOff = -lookY * 12;

    for (const ex of eyeOffsets) {
      const x = cx + ex;
      if (blink) {
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 12;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x - 32, eyeY);
        ctx.lineTo(x + 32, eyeY);
        ctx.stroke();
      } else {
        const rx = expression === "shocked" ? 42 : 36;
        const ry = expression === "shocked" ? 48 : 42;
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.ellipse(x, eyeY, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Pupil
        const pr = expression === "shocked" ? 11 : 15;
        ctx.fillStyle = "#0F172A";
        ctx.beginPath();
        ctx.arc(x + pxOff, eyeY + pyOff, pr, 0, Math.PI * 2);
        ctx.fill();

        // Double specular dots
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(x + pxOff - 5, eyeY + pyOff - 6, 5.5, 0, Math.PI * 2);
        ctx.arc(x + pxOff + 5, eyeY + pyOff + 4, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Thick expressive eyebrows
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 15;
    ctx.lineCap = "round";
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      const bx = cx + side * 64;
      let by = eyeY - 62;
      let tilt = 0;
      if (expression === "focused" || expression === "angry") {
        tilt = side * -16;
        by += 8;
      } else if (expression === "shocked" || expression === "curious") {
        by -= 12;
        tilt = side * 8;
      } else if (expression === "relieved") {
        by -= 6;
      }
      ctx.beginPath();
      ctx.moveTo(bx - 30, by - tilt);
      ctx.lineTo(bx + 30, by + tilt);
      ctx.stroke();
    }

    // Dynamic Mouth
    const my = cy + 68;
    ctx.strokeStyle = "#0F172A";
    ctx.fillStyle = "#0F172A";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";

    if (expression === "shocked") {
      ctx.fillStyle = "#7F1D1D";
      ctx.beginPath();
      ctx.ellipse(cx, my + 8, 28, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expression === "relieved") {
      // Big toothy happy smile
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(cx, my - 6, 46, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (expression === "angry") {
      // Gritted teeth rectangle
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(cx - 40, my - 10, 80, 34, 12);
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx - 40, my + 7);
      ctx.lineTo(cx + 40, my + 7);
      ctx.stroke();
    } else if (expression === "curious") {
      ctx.beginPath();
      ctx.moveTo(cx - 26, my + 8);
      ctx.quadraticCurveTo(cx, my - 6, cx + 28, my + 10);
      ctx.stroke();
    } else if (expression === "smirk") {
      ctx.beginPath();
      ctx.moveTo(cx - 24, my + 6);
      ctx.quadraticCurveTo(cx + 12, my + 22, cx + 38, my - 8);
      ctx.stroke();
    } else if (expression === "focused") {
      ctx.beginPath();
      ctx.moveTo(cx - 28, my + 4);
      ctx.lineTo(cx + 28, my + 4);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(cx, my - 4, 28, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }

    this.faceTex.needsUpdate = true;
  }

  public applyPose(p: Character3DPose) {
    this.pelvis.position.y = p.pelvisY ?? this.basePelvisY;

    this.torso.rotation.set(
      p.torsoPitch ?? 0,
      p.torsoYaw ?? 0,
      p.torsoRoll ?? 0
    );

    this.headGroup.rotation.set(
      p.headPitch ?? 0,
      p.headYaw ?? 0,
      p.headRoll ?? 0
    );

    this.leftShoulder.rotation.set(p.leftShoulderX ?? 0, 0, p.leftShoulderZ ?? 0.15);
    this.leftElbow.rotation.set(p.leftElbowX ?? -0.25, 0, 0);

    this.rightShoulder.rotation.set(p.rightShoulderX ?? 0, 0, p.rightShoulderZ ?? -0.15);
    this.rightElbow.rotation.set(p.rightElbowX ?? -0.25, 0, 0);

    this.leftHip.rotation.set(p.leftHipX ?? 0, 0, p.leftHipZ ?? 0.04);
    this.leftKnee.rotation.set(p.leftKneeX ?? 0, 0, 0);

    this.rightHip.rotation.set(p.rightHipX ?? 0, 0, p.rightHipZ ?? -0.04);
    this.rightKnee.rotation.set(p.rightKneeX ?? 0, 0, 0);

    // Purple angry head tint
    const purple = Math.max(0, Math.min(1, p.angryPurple ?? 0));
    const baseCol = new THREE.Color("#FFF8F0");
    const angryCol = new THREE.Color("#9333EA");
    this.headMat.color.copy(baseCol).lerp(angryCol, purple);

    this.sweatMesh.visible = Boolean(p.sweatDrop);
    const steam = p.steamPuffs ?? 0;
    this.steamGroup.visible = steam > 0.05;
    if (this.steamGroup.visible) {
      this.steamGroup.scale.setScalar(0.75 + steam * 0.45);
      this.steamGroup.position.y = steam * 0.08;
    }

    this.drawFace(
      p.expression ?? "neutral",
      p.lookX ?? 0,
      p.lookY ?? 0,
      Boolean(p.blink)
    );
  }
}
