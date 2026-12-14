import * as THREE from "three";
import { Character3DRig } from "../engine/Character3DRig";
import { BurstVfx } from "../engine/VfxSystem";
import {
  addOutlinedBox,
  createS06World,
  GOLDEN_HOUR_THEME,
  type S06WorldContext,
} from "../engine/WorldBuilder";

export interface S06E02World {
  ctx: S06WorldContext;
  // Scene groups
  roomGroup: THREE.Group;
  packetGroup: THREE.Group;

  // Characters in Room
  sender: Character3DRig;
  receiver: Character3DRig;

  // Room props
  senderPhoneScreen: THREE.Mesh;
  receiverPhoneScreen: THREE.Mesh;
  senderScreenCanvas: HTMLCanvasElement;
  senderScreenTex: THREE.CanvasTexture;
  receiverScreenCanvas: HTMLCanvasElement;
  receiverScreenTex: THREE.CanvasTexture;
  signalBarsGroup: THREE.Group;
  portalRing: THREE.Mesh;

  // Packet World props
  chatCard: THREE.Mesh;
  extraChatCard: THREE.Mesh;
  photoBoxGroup: THREE.Group;
  photoBoxLidL: THREE.Mesh;
  photoBoxLidR: THREE.Mesh;
  catRevealPlane: THREE.Mesh;
  pointerCard: THREE.Mesh;
  stallRing: THREE.Mesh;
  storageBeacon: THREE.Mesh;

  vfx: BurstVfx;
  updatePhoneScreens: (opts: {
    senderSpinnerDeg: number;
    senderHasPhoto: boolean;
    receiverHasText: boolean;
    receiverHasPhoto: boolean;
  }) => void;
  dispose: () => void;
}

/**
 * Draws our original cute cat sitting inside a yellow cardboard box.
 */
function drawCatInYellowBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.translate(x, y);

  // Soft studio backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#E0F2FE");
  bg.addColorStop(1, "#BAE6FD");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 18);
  ctx.fill();

  const cx = w * 0.5;
  const boxY = h * 0.54;
  const boxW = w * 0.62;
  const boxH = h * 0.36;

  // Cat ears & head peeking out of box
  ctx.fillStyle = "#F8FAFC";
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = Math.max(3, w * 0.022);

  // Left ear
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.19, boxY - h * 0.06);
  ctx.lineTo(cx - w * 0.22, boxY - h * 0.28);
  ctx.lineTo(cx - w * 0.05, boxY - h * 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right ear
  ctx.beginPath();
  ctx.moveTo(cx + w * 0.19, boxY - h * 0.06);
  ctx.lineTo(cx + w * 0.22, boxY - h * 0.28);
  ctx.lineTo(cx + w * 0.05, boxY - h * 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner pink ears
  ctx.fillStyle = "#FDA4AF";
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.17, boxY - h * 0.1);
  ctx.lineTo(cx - w * 0.19, boxY - h * 0.22);
  ctx.lineTo(cx - w * 0.09, boxY - h * 0.15);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + w * 0.17, boxY - h * 0.1);
  ctx.lineTo(cx + w * 0.19, boxY - h * 0.22);
  ctx.lineTo(cx + w * 0.09, boxY - h * 0.15);
  ctx.fill();

  // Cat head
  ctx.fillStyle = "#FFFBEB";
  ctx.beginPath();
  ctx.ellipse(cx, boxY - h * 0.04, w * 0.21, h * 0.17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Big staring eyes
  ctx.fillStyle = "#0F172A";
  ctx.beginPath();
  ctx.arc(cx - w * 0.08, boxY - h * 0.06, w * 0.036, 0, Math.PI * 2);
  ctx.arc(cx + w * 0.08, boxY - h * 0.06, w * 0.036, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(cx - w * 0.09, boxY - h * 0.075, w * 0.013, 0, Math.PI * 2);
  ctx.arc(cx + w * 0.07, boxY - h * 0.075, w * 0.013, 0, Math.PI * 2);
  ctx.fill();

  // Cute pink nose & :3 mouth
  ctx.fillStyle = "#FB7185";
  ctx.beginPath();
  ctx.arc(cx, boxY - h * 0.01, w * 0.018, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = Math.max(2, w * 0.014);
  ctx.beginPath();
  ctx.arc(cx - w * 0.024, boxY + h * 0.01, w * 0.024, 0, Math.PI);
  ctx.arc(cx + w * 0.024, boxY + h * 0.01, w * 0.024, 0, Math.PI);
  ctx.stroke();

  // Yellow cardboard box
  ctx.fillStyle = "#FACC15";
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = Math.max(3, w * 0.022);
  ctx.beginPath();
  ctx.roundRect(cx - boxW * 0.5, boxY, boxW, boxH, 8);
  ctx.fill();
  ctx.stroke();

  // Box flap
  ctx.fillStyle = "#EAB308";
  ctx.beginPath();
  ctx.roundRect(cx - boxW * 0.52, boxY - h * 0.02, boxW * 1.04, h * 0.08, 5);
  ctx.fill();
  ctx.stroke();

  // Little paws gripping box edge
  ctx.fillStyle = "#FFFBEB";
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.14, boxY + h * 0.01, w * 0.045, h * 0.032, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + w * 0.14, boxY + h * 0.01, w * 0.045, h * 0.032, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function createChatCardTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#FEF9C3"; // cream-white
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.roundRect(10, 10, 492, 236, 36);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#0F172A";
  ctx.font = "900 56px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Nih fotonya!", 256, 128);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPointerCardTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 384;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#2563EB";
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.roundRect(10, 10, 364, 236, 34);
  ctx.fill();
  ctx.stroke();

  // Location pin icon
  ctx.fillStyle = "#FACC15";
  ctx.beginPath();
  ctx.arc(110, 108, 42, Math.PI, 0);
  ctx.lineTo(110, 192);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(110, 108, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 40px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("AMBIL", 175, 118);
  ctx.font = "700 28px sans-serif";
  ctx.fillStyle = "#BAE6FD";
  ctx.fillText("LINK FOTO", 175, 160);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMountainBoxTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#D97706";
  ctx.fillRect(0, 0, 256, 256);

  // Tape strip
  ctx.fillStyle = "#FDE047";
  ctx.fillRect(108, 0, 40, 256);

  // Small mountain icon label
  ctx.fillStyle = "#FEF3C7";
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(48, 56, 160, 144, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#0284C7";
  ctx.beginPath();
  ctx.moveTo(64, 176);
  ctx.lineTo(112, 104);
  ctx.lineTo(156, 176);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#0369A1";
  ctx.beginPath();
  ctx.moveTo(118, 176);
  ctx.lineTo(156, 120);
  ctx.lineTo(192, 176);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#F59E0B";
  ctx.beginPath();
  ctx.arc(168, 88, 16, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCatSquareTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  drawCatInYellowBox(ctx, 0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawPhoneChatUI(
  ctx: CanvasRenderingContext2D,
  role: "sender" | "receiver",
  opts: {
    spinnerDeg: number;
    hasText: boolean;
    hasPhoto: boolean;
    isLoadingPhoto: boolean;
  }
) {
  const W = 512;
  const H = 960;
  ctx.clearRect(0, 0, W, H);

  // Wallpaper
  ctx.fillStyle = "#ECE5DD";
  ctx.fillRect(0, 0, W, H);

  // Header bar
  ctx.fillStyle = role === "sender" ? "#0F766E" : "#1E40AF";
  ctx.fillRect(0, 0, W, 118);

  // Avatar
  ctx.fillStyle = role === "sender" ? "#1D4ED8" : "#FACC15";
  ctx.beginPath();
  ctx.arc(72, 62, 32, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 34px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(role === "sender" ? "Teman (Biru)" : "Teman (Kuning)", 122, 62);
  ctx.font = "600 22px sans-serif";
  ctx.fillStyle = "#CCFBF1";
  ctx.fillText("online", 122, 94);

  // Message 1: "Nih fotonya!"
  if (opts.hasText) {
    const isOut = role === "sender";
    const bx = isOut ? 140 : 32;
    ctx.fillStyle = isOut ? "#DCF8C6" : "#FFFFFF";
    ctx.strokeStyle = "rgba(0,0,0,0.12)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx, 160, 340, 96, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0F172A";
    ctx.font = "800 34px sans-serif";
    ctx.fillText("Nih fotonya!", bx + 28, 218);
  }

  // Message 2: Cat Photo (or loading thumbnail)
  if (opts.hasPhoto || opts.isLoadingPhoto) {
    const isOut = role === "sender";
    const px = isOut ? 120 : 32;
    const py = 290;
    const pw = 360;
    const ph = 360;

    ctx.fillStyle = isOut ? "#DCF8C6" : "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(px - 12, py - 12, pw + 24, ph + 24, 28);
    ctx.fill();

    drawCatInYellowBox(ctx, px, py, pw, ph);

    if (opts.isLoadingPhoto) {
      // Dim overlay + spinning upload ring
      ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 18);
      ctx.fill();

      const cx = px + pw / 2;
      const cy = py + ph / 2;
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.arc(cx, cy, 58, 0, Math.PI * 2);
      ctx.stroke();

      const start = (opts.spinnerDeg * Math.PI) / 180;
      ctx.strokeStyle = "#FACC15";
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx, cy, 58, start, start + Math.PI * 1.25);
      ctx.stroke();
    }
  }
}

export function createS06E02World(width = 1080, height = 1920): S06E02World {
  const ctx = createS06World(GOLDEN_HOUR_THEME, width, height);
  const { scene } = ctx;

  // =====================================================
  // 1. REAL ROOM GROUP (SH01, SH02, SH03, SH09)
  // =====================================================
  const roomGroup = new THREE.Group();
  scene.add(roomGroup);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.85 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  roomGroup.add(floor);

  // Stylized living-room backdrop wall & warm window glow
  const backWall = addOutlinedBox(roomGroup, 18, 8, 0.4, "#FDE68A", 1.01);
  backWall.position.set(0, 4, -4.5);

  const rug = new THREE.Mesh(
    new THREE.CircleGeometry(3.8, 32),
    new THREE.MeshStandardMaterial({ color: "#B45309", roughness: 0.92 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.y = 0.008;
  rug.receiveShadow = true;
  roomGroup.add(rug);

  // Sender (Yellow hoodie tee + navy jacket + ochre beanie) & Receiver (Blue hoodie tee + charcoal jacket + blue beanie)
  const sender = new Character3DRig({
    jerseyColor: "#FACC15",
    jacketColor: "#1E3A5F",
    accentColor: "#EAB308",
    shoeColor: "#D97706",
    headwear: "beanie",
    headwearColor: "#D97706",
    hairColor: "#451A03",
  });
  sender.group.position.set(-0.85, 0, 0);
  roomGroup.add(sender.group);

  const receiver = new Character3DRig({
    jerseyColor: "#2563EB",
    jacketColor: "#1E293B",
    accentColor: "#60A5FA",
    shoeColor: "#2563EB",
    headwear: "beanie",
    headwearColor: "#0284C7",
    hairColor: "#1E293B",
  });
  receiver.group.position.set(0.85, 0, 0);
  roomGroup.add(receiver.group);

  // 3D Smartphones attached to each character's right hand (or positioned cleanly)
  const buildPhone = (bodyColor: string) => {
    const g = new THREE.Group();
    const chassis = addOutlinedBox(g, 0.24, 0.44, 0.028, bodyColor, 1.06);
    chassis.castShadow = true;

    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 960;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.21, 0.39),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    screen.position.z = 0.016;
    g.add(screen);
    return { g, screen, canvas, tex };
  };

  const sPhone = buildPhone("#0F172A");
  sPhone.g.position.set(-0.62, 1.02, 0.42);
  roomGroup.add(sPhone.g);

  const rPhone = buildPhone("#0F172A");
  rPhone.g.position.set(0.62, 1.02, 0.42);
  roomGroup.add(rPhone.g);

  // Signal bars above sender phone (SH02)
  const signalBarsGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const bar = addOutlinedBox(
      signalBarsGroup,
      0.045,
      0.07 + i * 0.05,
      0.03,
      "#22C55E",
      1.08
    );
    bar.position.set((i - 1.5) * 0.075, (0.07 + i * 0.05) * 0.5, 0);
  }
  signalBarsGroup.position.set(-0.62, 1.38, 0.42);
  signalBarsGroup.visible = false;
  roomGroup.add(signalBarsGroup);

  // Glowing round portal ring for SH03 match cut
  const portalRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.03, 14, 36),
    new THREE.MeshBasicMaterial({ color: "#FACC15" })
  );
  portalRing.position.set(-0.62, 1.02, 0.46);
  portalRing.visible = false;
  roomGroup.add(portalRing);

  // =====================================================
  // 2. PACKET SORTING WORLD GROUP (SH04..SH08)
  // =====================================================
  const packetGroup = new THREE.Group();
  packetGroup.visible = false;
  scene.add(packetGroup);

  const pFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.MeshStandardMaterial({ color: "#0F172A", roughness: 0.88 })
  );
  pFloor.rotation.x = -Math.PI / 2;
  pFloor.receiveShadow = true;
  packetGroup.add(pFloor);

  // Grid lines on sorting floor for depth
  const grid = new THREE.GridHelper(36, 36, "#38BDF8", "#1E293B");
  grid.position.y = 0.01;
  packetGroup.add(grid);

  // Sender Phone Terminal (LEFT x = -2.65)
  const senderMon = new THREE.Group();
  senderMon.position.set(-2.65, 0, 0);
  addOutlinedBox(senderMon, 0.95, 1.85, 0.3, "#FACC15", 1.03).position.y = 0.95;
  addOutlinedBox(senderMon, 0.76, 1.48, 0.33, "#1E293B", 1.02).position.y = 0.98;
  packetGroup.add(senderMon);

  // Receiver Phone Terminal (RIGHT x = +2.65)
  const receiverMon = new THREE.Group();
  receiverMon.position.set(2.65, 0, 0);
  addOutlinedBox(receiverMon, 0.95, 1.85, 0.3, "#2563EB", 1.03).position.y = 0.95;
  addOutlinedBox(receiverMon, 0.76, 1.48, 0.33, "#1E293B", 1.02).position.y = 0.98;
  packetGroup.add(receiverMon);

  // Media Storage Vault (TOP CENTER x = 0, y = 2.5, z = -1.0)
  const vault = new THREE.Group();
  vault.position.set(0, 2.5, -1.0);
  addOutlinedBox(vault, 1.9, 1.3, 1.2, "#0284C7", 1.03);
  addOutlinedBox(vault, 1.5, 0.75, 1.25, "#0F172A", 1.02);
  const storageBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 16, 14),
    new THREE.MeshBasicMaterial({ color: "#22C55E" })
  );
  storageBeacon.position.set(0, 0.85, 0);
  vault.add(storageBeacon);
  packetGroup.add(vault);

  // Lower Text Rail (straight track at y=0.25, z=0.7)
  const textRail = addOutlinedBox(packetGroup, 5.2, 0.14, 0.6, "#475569", 1.02);
  textRail.position.set(0, 0.25, 0.7);

  // Upload & Download Ramps connecting Sender -> Vault -> Receiver
  const rampMat = new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.6 });
  const upRamp = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.14, 0.65), rampMat);
  upRamp.position.set(-1.15, 1.65, -0.5);
  upRamp.rotation.z = 0.62;
  upRamp.rotation.y = 0.36;
  packetGroup.add(upRamp);

  const downRamp = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.14, 0.65), rampMat);
  downRamp.position.set(1.15, 1.65, -0.5);
  downRamp.rotation.z = -0.62;
  downRamp.rotation.y = -0.36;
  packetGroup.add(downRamp);

  // Cream-White Chat Card ("Nih fotonya!")
  const chatCardTex = createChatCardTexture();
  const chatCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.45, 0.14),
    new THREE.MeshStandardMaterial({ map: chatCardTex, roughness: 0.45 })
  );
  chatCard.castShadow = true;
  packetGroup.add(chatCard);

  const extraChatCard = chatCard.clone();
  extraChatCard.visible = false;
  packetGroup.add(extraChatCard);

  // Dark-Yellow Sealed Photo Box with Mountain Label
  const photoBoxGroup = new THREE.Group();
  const boxTex = createMountainBoxTexture();
  const boxBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.75, 0.75),
    new THREE.MeshStandardMaterial({ map: boxTex, roughness: 0.55 })
  );
  boxBody.castShadow = true;
  photoBoxGroup.add(boxBody);

  const lidMat = new THREE.MeshStandardMaterial({ color: "#CA8A04", roughness: 0.55 });
  const photoBoxLidL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.75), lidMat);
  photoBoxLidL.position.set(-0.19, 0.38, 0);
  photoBoxGroup.add(photoBoxLidL);

  const photoBoxLidR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.75), lidMat);
  photoBoxLidR.position.set(0.19, 0.38, 0);
  photoBoxGroup.add(photoBoxLidR);

  // Cat image inside box (revealed when opened at receiver!)
  const catTex = createCatSquareTexture();
  const catRevealPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82, 0.82),
    new THREE.MeshBasicMaterial({ map: catTex, side: THREE.DoubleSide })
  );
  catRevealPlane.position.set(0, 0.42, 0);
  catRevealPlane.visible = false;
  photoBoxGroup.add(catRevealPlane);
  packetGroup.add(photoBoxGroup);

  // Blue Pointer Card with Location Pin
  const pointerTex = createPointerCardTexture();
  const pointerCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.78, 0.52, 0.14),
    new THREE.MeshStandardMaterial({ map: pointerTex, roughness: 0.45 })
  );
  pointerCard.castShadow = true;
  pointerCard.visible = false;
  packetGroup.add(pointerCard);

  // Single Stall Indicator Ring for SH06
  const stallRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.055, 12, 32),
    new THREE.MeshBasicMaterial({ color: "#EF4444" })
  );
  stallRing.visible = false;
  packetGroup.add(stallRing);

  const vfx = new BurstVfx("#FACC15", 12, 0.06);
  scene.add(vfx.group);

  const sCtx = sPhone.canvas.getContext("2d")!;
  const rCtx = rPhone.canvas.getContext("2d")!;

  const updatePhoneScreens: S06E02World["updatePhoneScreens"] = ({
    senderSpinnerDeg,
    senderHasPhoto,
    receiverHasText,
    receiverHasPhoto,
  }) => {
    drawPhoneChatUI(sCtx, "sender", {
      spinnerDeg: senderSpinnerDeg,
      hasText: true,
      hasPhoto: senderHasPhoto,
      isLoadingPhoto: senderHasPhoto,
    });
    sPhone.tex.needsUpdate = true;

    drawPhoneChatUI(rCtx, "receiver", {
      spinnerDeg: 0,
      hasText: receiverHasText,
      hasPhoto: receiverHasPhoto,
      isLoadingPhoto: false,
    });
    rPhone.tex.needsUpdate = true;
  };

  return {
    ctx,
    roomGroup,
    packetGroup,
    sender,
    receiver,
    senderPhoneScreen: sPhone.screen,
    receiverPhoneScreen: rPhone.screen,
    senderScreenCanvas: sPhone.canvas,
    senderScreenTex: sPhone.tex,
    receiverScreenCanvas: rPhone.canvas,
    receiverScreenTex: rPhone.tex,
    signalBarsGroup,
    portalRing,
    chatCard,
    extraChatCard,
    photoBoxGroup,
    photoBoxLidL,
    photoBoxLidR,
    catRevealPlane,
    pointerCard,
    stallRing,
    storageBeacon,
    vfx,
    updatePhoneScreens,
    dispose: () => {
      sPhone.tex.dispose();
      rPhone.tex.dispose();
      chatCardTex.dispose();
      pointerTex.dispose();
      boxTex.dispose();
      catTex.dispose();
      ctx.dispose();
    },
  };
}
