import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { Character3DRig } from "../engine/Character3DRig";
import { BurstVfx } from "../engine/VfxSystem";

export interface PenaltyWorld {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  composer: EffectComposer;
  render: () => void;
  keeper: Character3DRig;
  kicker: Character3DRig;
  vfx: BurstVfx;
  ball: THREE.Mesh;
  ballShadow: THREE.Mesh;
  netMesh: THREE.Mesh;
  netBasePos: Float32Array;
  plantRing: THREE.Mesh;
  rulerGroup: THREE.Group;
  rulerBar: THREE.Mesh;
  dispose: () => void;
}

function createSunsetEquirectTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, "#1E293B");
  grad.addColorStop(0.28, "#7C2D12");
  grad.addColorStop(0.46, "#EA580C");
  grad.addColorStop(0.55, "#FBBF24");
  grad.addColorStop(0.62, "#FDE68A");
  grad.addColorStop(1.0, "#14532D");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Warm afternoon sun disc for IBL specular reflections
  const sunGrad = ctx.createRadialGradient(740, 215, 8, 740, 215, 110);
  sunGrad.addColorStop(0, "rgba(255, 251, 235, 1)");
  sunGrad.addColorStop(0.25, "rgba(253, 224, 71, 0.7)");
  sunGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
  ctx.fillStyle = sunGrad;
  ctx.fillRect(620, 95, 240, 240);

  // Soft golden clouds
  ctx.fillStyle = "rgba(254, 243, 199, 0.16)";
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.ellipse((i * 95 + 40) % 1024, 150 + (i % 3) * 24, 75, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPitchTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext("2d")!;

  const b = document.createElement("canvas");
  b.width = 1024;
  b.height = 1024;
  const btx = b.getContext("2d")!;

  const stripes = 18;
  const sh = c.height / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#15803D" : "#1CA34D";
    ctx.fillRect(0, i * sh, c.width, sh + 1);
    btx.fillStyle = i % 2 === 0 ? "#707070" : "#909090";
    btx.fillRect(0, i * sh, b.width, sh + 1);
  }

  // Organic grass blades & turf speckle
  for (let i = 0; i < 6000; i++) {
    const x = (i * 197) % 1024;
    const y = (i * 313) % 1024;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.06)";
    ctx.fillRect(x, y, 2, 5);
    btx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.22)";
    btx.fillRect(x, y, 2, 5);
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 4);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 4);

  return { map, bumpMap };
}

function createSoccerBallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#F8FAFC";
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = "#0F172A";
  const spots = [
    [32, 32],
    [96, 32],
    [160, 32],
    [224, 32],
    [64, 96],
    [128, 96],
    [192, 96],
  ];
  for (const [cx, cy] of spots) {
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
      const px = cx + Math.cos(a) * 16;
      const py = cy + Math.sin(a) * 16;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPenaltyWorld(width = 1080, height = 1920): PenaltyWorld {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setSize(width, height, false);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();

  // HDRI-style Equirectangular sky + PMREM environment lighting
  const envEquirect = createSunsetEquirectTexture();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromEquirectangular(envEquirect);
  scene.background = envEquirect;
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.85;
  scene.fog = new THREE.Fog("#F59E0B", 24, 72);
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 160);

  // Post-processing Composer with subtle warm Bloom
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.22, 0.45, 1.15);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  // Sun + Hemisphere Fill
  const hemi = new THREE.HemisphereLight("#FEF3C7", "#14532D", 0.75);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight("#FFFBEB", 2.2);
  sun.position.set(11, 16, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -15;
  sun.shadow.camera.right = 15;
  sun.shadow.camera.top = 18;
  sun.shadow.camera.bottom = -8;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 48;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  // PBR Pitch Ground
  const { map: pitchMap, bumpMap: pitchBump } = createPitchTextures();
  const pitch = new THREE.Mesh(
    new THREE.PlaneGeometry(72, 72),
    new THREE.MeshStandardMaterial({
      map: pitchMap,
      bumpMap: pitchBump,
      bumpScale: 0.04,
      roughness: 0.88,
      metalness: 0.02,
    })
  );
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.set(0, 0, 10);
  pitch.receiveShadow = true;
  scene.add(pitch);

  // White Pitch Markings
  const lineMat = new THREE.MeshBasicMaterial({ color: "#F8FAFC" });
  const addLine = (w: number, d: number, x: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lineMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.012, z);
    scene.add(m);
  };
  addLine(36, 0.14, 0, 0); // Goal line (z = 0)
  addLine(18.32, 0.12, 0, 5.5);
  addLine(0.12, 5.5, -9.16, 2.75);
  addLine(0.12, 5.5, 9.16, 2.75);
  addLine(40.32, 0.14, 0, 16.5);
  addLine(0.14, 16.5, -20.16, 8.25);
  addLine(0.14, 16.5, 20.16, 8.25);

  // Penalty spot at (0, 0.014, 11)
  const spot = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), lineMat);
  spot.rotation.x = -Math.PI / 2;
  spot.position.set(0, 0.014, 11);
  scene.add(spot);

  // Regulation Goal at z = 0 (width = 7.32m, height = 2.44m)
  const postMat = new THREE.MeshStandardMaterial({
    color: "#F8FAFC",
    roughness: 0.28,
    metalness: 0.25,
  });
  const postGeo = new THREE.CylinderGeometry(0.075, 0.075, 2.44, 18);
  const leftPost = new THREE.Mesh(postGeo, postMat);
  leftPost.position.set(-3.66, 1.22, 0);
  leftPost.castShadow = true;
  scene.add(leftPost);

  const rightPost = new THREE.Mesh(postGeo, postMat);
  rightPost.position.set(3.66, 1.22, 0);
  rightPost.castShadow = true;
  scene.add(rightPost);

  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 7.47, 18), postMat);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.set(0, 2.44, 0);
  crossbar.castShadow = true;
  scene.add(crossbar);

  const backBarGeo = new THREE.CylinderGeometry(0.04, 0.04, 2.2, 10);
  for (const sx of [-3.66, 3.66]) {
    const topSupport = new THREE.Mesh(backBarGeo, postMat);
    topSupport.rotation.x = Math.PI / 2;
    topSupport.position.set(sx, 2.42, -1.1);
    scene.add(topSupport);
    const botSupport = new THREE.Mesh(backBarGeo, postMat);
    botSupport.rotation.x = Math.PI / 2;
    botSupport.position.set(sx, 0.04, -1.1);
    scene.add(botSupport);
    const backVert = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.44, 10), postMat);
    backVert.position.set(sx, 1.22, -2.2);
    scene.add(backVert);
  }

  // Subtle dimmed deformable 3D Goal Net
  const netGeo = new THREE.PlaneGeometry(7.32, 2.44, 18, 8);
  const netBasePos = new Float32Array(netGeo.attributes.position.array);
  const netMat = new THREE.MeshBasicMaterial({
    color: "#CBD5E1",
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });
  const netMesh = new THREE.Mesh(netGeo, netMat);
  netMesh.position.set(0, 1.22, -2.2);
  scene.add(netMesh);

  for (const sx of [-3.66, 3.66]) {
    const sideNet = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.44, 8, 8), netMat);
    sideNet.rotation.y = Math.PI / 2;
    sideNet.position.set(sx, 1.22, -1.1);
    scene.add(sideNet);
  }
  const topNet = new THREE.Mesh(new THREE.PlaneGeometry(7.32, 2.2, 16, 8), netMat);
  topNet.rotation.x = Math.PI / 2;
  topNet.position.set(0, 2.44, -1.1);
  scene.add(topNet);

  // Stadium Perimeter Boards + Bleachers + Trees for Rich Depth
  const boardMat = new THREE.MeshStandardMaterial({ color: "#0F172A", roughness: 0.65 });
  const adAccentMat = new THREE.MeshStandardMaterial({ color: "#1D4ED8", roughness: 0.5 });
  const backBoard = new THREE.Mesh(new THREE.BoxGeometry(36, 0.95, 0.25), boardMat);
  backBoard.position.set(0, 0.48, -5.2);
  scene.add(backBoard);
  const adStrip = new THREE.Mesh(new THREE.BoxGeometry(35.8, 0.35, 0.27), adAccentMat);
  adStrip.position.set(0, 0.55, -5.2);
  scene.add(adStrip);

  // Stepped Stadium Bleachers behind goal
  const standMat = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.85 });
  for (let tier = 0; tier < 4; tier++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(38, 0.8, 1.6), standMat);
    step.position.set(0, 0.8 + tier * 0.75, -7.2 - tier * 1.4);
    step.receiveShadow = true;
    scene.add(step);
  }

  // Stylized Trees behind the stands
  const trunkMat = new THREE.MeshStandardMaterial({ color: "#78350F", roughness: 0.9 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: "#14532D", roughness: 0.85 });
  for (const tx of [-15, -10, -5, 5, 10, 15]) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 2.4, 8), trunkMat);
    trunk.position.set(tx, 1.2, -13.5);
    scene.add(trunk);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4, 1), foliageMat);
    crown.position.set(tx, 3.2, -13.5);
    scene.add(crown);
  }

  // Emissive Stadium Floodlights (picked up by UnrealBloomPass!)
  const poleMat = new THREE.MeshStandardMaterial({ color: "#334155", metalness: 0.5, roughness: 0.5 });
  const lampMat = new THREE.MeshStandardMaterial({
    color: "#FEF08A",
    emissive: "#FDE047",
    emissiveIntensity: 2.2,
  });
  for (const [fx, fz] of [
    [-16, -6.5],
    [16, -6.5],
    [-19, 22],
    [19, 22],
  ]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 14, 10), poleMat);
    pole.position.set(fx, 7, fz);
    scene.add(pole);
    const head = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.95, 0.4), poleMat);
    head.position.set(fx, 14, fz);
    head.lookAt(0, 0, 5);
    scene.add(head);
    const bulb = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.65), lampMat);
    bulb.position.set(fx, 14, fz);
    bulb.lookAt(0, 0, 5);
    bulb.translateZ(0.22);
    scene.add(bulb);
  }

  // Full 3D Articulated Stickman Characters
  const keeper = new Character3DRig({
    jerseyColor: "#1D4ED8",
    accentColor: "#FACC15",
    shoeColor: "#F8FAFC",
    gloveColor: "#1D4ED8",
    hasGloves: true,
    headwear: "cap",
    headwearColor: "#1D4ED8",
    scale: 1.05,
  });
  scene.add(keeper.group);

  const kicker = new Character3DRig({
    jerseyColor: "#EA580C",
    accentColor: "#FFFFFF",
    shoeColor: "#F97316",
    headwear: "cap",
    headwearColor: "#EA580C",
    scale: 1.05,
  });
  scene.add(kicker.group);

  const vfx = new BurstVfx("#FACC15", 12, 0.06);
  scene.add(vfx.group);

  // Soccer Ball with PBR sheen
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 28, 28),
    new THREE.MeshStandardMaterial({
      map: createSoccerBallTexture(),
      roughness: 0.28,
      metalness: 0.08,
    })
  );
  ball.castShadow = true;
  scene.add(ball);

  const ballShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.19, 18),
    new THREE.MeshBasicMaterial({ color: "#090D16", transparent: true, opacity: 0.38, depthWrite: false })
  );
  ballShadow.rotation.x = -Math.PI / 2;
  ballShadow.position.y = 0.015;
  scene.add(ballShadow);

  // Plant-foot highlight ring (SH06/SH07)
  const plantRing = new THREE.Mesh(
    new THREE.RingGeometry(0.25, 0.35, 32),
    new THREE.MeshBasicMaterial({ color: "#FACC15", side: THREE.DoubleSide })
  );
  plantRing.rotation.x = -Math.PI / 2;
  plantRing.position.set(-0.28, 0.02, 11.05);
  plantRing.visible = false;
  scene.add(plantRing);

  // 11m ruler bar (SH08)
  const rulerGroup = new THREE.Group();
  const rulerBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.04, 11),
    new THREE.MeshBasicMaterial({ color: "#FACC15" })
  );
  rulerBar.position.set(1.2, 0.04, 5.5);
  rulerGroup.add(rulerBar);
  rulerGroup.visible = false;
  scene.add(rulerGroup);

  return {
    scene,
    camera,
    renderer,
    composer,
    render: () => composer.render(),
    keeper,
    kicker,
    vfx,
    ball,
    ballShadow,
    netMesh,
    netBasePos,
    plantRing,
    rulerGroup,
    rulerBar,
    dispose: () => {
      envEquirect.dispose();
      envRT.dispose();
      pitchMap.dispose();
      pitchBump.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
