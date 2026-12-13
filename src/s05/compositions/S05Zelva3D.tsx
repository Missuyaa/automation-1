import type { Caption } from "@remotion/captions";
import React, { useEffect, useMemo, useRef } from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import type {
  Zelva3DBeat,
  Zelva3DEpisode,
  Zelva3DShot,
} from "../../../scripts/s05/build-zelva-3d";

export type S05Zelva3DProps = {
  episode: Zelva3DEpisode;
};

function createToonGradient(): THREE.DataTexture {
  const colors = new Uint8Array([80, 170, 255]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

const OUTLINE_MAT = new THREE.MeshBasicMaterial({
  color: "#0B0F19",
  side: THREE.BackSide,
});

function addCelMesh(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  color: string,
  gradientMap: THREE.DataTexture,
  outlineScale = 1.055,
  castShadow = true
): THREE.Mesh {
  const mat = new THREE.MeshToonMaterial({ color, gradientMap });
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;

  if (outlineScale > 1) {
    const outline = new THREE.Mesh(geometry, OUTLINE_MAT);
    outline.scale.setScalar(outlineScale);
    mesh.add(outline);
  }
  parent.add(mesh);
  return mesh;
}

interface CharacterRig {
  root: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  mouth: THREE.Mesh;
}

function buildToonCharacter(
  gradient: THREE.DataTexture,
  opts: {
    shirtColor: string;
    pantsColor: string;
    skinColor: string;
    hairColor: string;
    isLalisya?: boolean;
    hasCap?: boolean;
    hasGlasses?: boolean;
  }
): CharacterRig {
  const root = new THREE.Group();

  // Pelvis / hips
  const pelvis = addCelMesh(
    root,
    new THREE.SphereGeometry(0.22, 18, 14),
    opts.pantsColor,
    gradient
  );
  pelvis.position.y = 0.85;
  pelvis.scale.set(1.1, 0.75, 0.85);

  // Torso
  const torso = addCelMesh(
    root,
    new THREE.CylinderGeometry(0.24, 0.21, 0.62, 20),
    opts.shirtColor,
    gradient
  );
  torso.position.y = 1.2;

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.12, 0.82, 0);
  const lLegMesh = addCelMesh(
    leftLeg,
    new THREE.CapsuleGeometry(0.095, 0.56, 8, 14),
    opts.pantsColor,
    gradient
  );
  lLegMesh.position.y = -0.36;
  const lShoe = addCelMesh(
    leftLeg,
    new THREE.BoxGeometry(0.18, 0.12, 0.28),
    "#F8FAFC",
    gradient,
    1.07
  );
  lShoe.position.set(0, -0.74, 0.05);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.12, 0.82, 0);
  const rLegMesh = addCelMesh(
    rightLeg,
    new THREE.CapsuleGeometry(0.095, 0.56, 8, 14),
    opts.pantsColor,
    gradient
  );
  rLegMesh.position.y = -0.36;
  const rShoe = addCelMesh(
    rightLeg,
    new THREE.BoxGeometry(0.18, 0.12, 0.28),
    "#F8FAFC",
    gradient,
    1.07
  );
  rShoe.position.set(0, -0.74, 0.05);
  root.add(rightLeg);

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.3, 1.44, 0);
  const lArmMesh = addCelMesh(
    leftArm,
    new THREE.CapsuleGeometry(0.075, 0.44, 8, 14),
    opts.shirtColor,
    gradient
  );
  lArmMesh.position.y = -0.24;
  const lHand = addCelMesh(
    leftArm,
    new THREE.SphereGeometry(0.085, 14, 12),
    opts.skinColor,
    gradient,
    1.08
  );
  lHand.position.y = -0.52;
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.3, 1.44, 0);
  const rArmMesh = addCelMesh(
    rightArm,
    new THREE.CapsuleGeometry(0.075, 0.44, 8, 14),
    opts.shirtColor,
    gradient
  );
  rArmMesh.position.y = -0.24;
  const rHand = addCelMesh(
    rightArm,
    new THREE.SphereGeometry(0.085, 14, 12),
    opts.skinColor,
    gradient,
    1.08
  );
  rHand.position.y = -0.52;
  root.add(rightArm);

  // Head group
  const head = new THREE.Group();
  head.position.y = 1.76;
  const headSphere = addCelMesh(
    head,
    new THREE.SphereGeometry(0.28, 24, 20),
    opts.skinColor,
    gradient,
    1.045
  );
  headSphere.scale.set(1.02, 1.06, 0.96);

  // Eyes
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: "#FFFFFF" });
  const pupilMat = new THREE.MeshBasicMaterial({ color: "#0B0F19" });
  [-0.095, 0.095].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), eyeWhiteMat);
    eye.position.set(ex, 0.02, 0.235);
    eye.scale.set(1, 1.15, 0.5);
    head.add(eye);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), pupilMat);
    pupil.position.set(ex, 0.02, 0.258);
    head.add(pupil);
  });

  // Eyebrows
  const browMat = new THREE.MeshBasicMaterial({ color: "#0B0F19" });
  const leftBrow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.024, 0.03), browMat);
  leftBrow.position.set(-0.095, 0.105, 0.25);
  head.add(leftBrow);

  const rightBrow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.024, 0.03), browMat);
  rightBrow.position.set(0.095, 0.105, 0.25);
  head.add(rightBrow);

  // Mouth
  const mouth = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.032, 0.03),
    new THREE.MeshBasicMaterial({ color: "#7F1D1D" })
  );
  mouth.position.set(0, -0.11, 0.25);
  head.add(mouth);

  // Hair
  if (opts.isLalisya) {
    // Brown bob hair + yellow triangle hairclip
    const hairTop = addCelMesh(
      head,
      new THREE.SphereGeometry(0.305, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.44),
      opts.hairColor,
      gradient,
      1.04
    );
    hairTop.position.y = 0.09;

    const bobLeft = addCelMesh(
      head,
      new THREE.CapsuleGeometry(0.11, 0.24, 8, 12),
      opts.hairColor,
      gradient,
      1.05
    );
    bobLeft.position.set(-0.23, -0.06, -0.02);

    const bobRight = addCelMesh(
      head,
      new THREE.CapsuleGeometry(0.11, 0.24, 8, 12),
      opts.hairColor,
      gradient,
      1.05
    );
    bobRight.position.set(0.23, -0.06, -0.02);

    const clip = addCelMesh(
      head,
      new THREE.ConeGeometry(0.055, 0.09, 3),
      "#FACC15",
      gradient,
      1.08
    );
    clip.position.set(-0.23, 0.13, 0.18);
    clip.rotation.z = -0.6;
  } else {
    const hairCap = addCelMesh(
      head,
      new THREE.SphereGeometry(0.295, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
      opts.hairColor,
      gradient,
      1.04
    );
    hairCap.position.y = 0.02;
  }

  if (opts.hasCap) {
    const cap = addCelMesh(
      head,
      new THREE.CylinderGeometry(0.28, 0.29, 0.14, 18),
      "#0F172A",
      gradient,
      1.05
    );
    cap.position.y = 0.22;
    const brim = addCelMesh(
      head,
      new THREE.BoxGeometry(0.34, 0.03, 0.22),
      "#0F172A",
      gradient,
      1.05
    );
    brim.position.set(0, 0.16, 0.22);
  }

  if (opts.hasGlasses) {
    const glassMat = new THREE.MeshBasicMaterial({ color: "#0B0F19" });
    [-0.095, 0.095].forEach((gx) => {
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 8, 20), glassMat);
      frame.position.set(gx, 0.02, 0.262);
      head.add(frame);
    });
  }

  root.add(head);
  return { root, head, leftArm, rightArm, leftLeg, rightLeg, leftBrow, rightBrow, mouth };
}

export const ThreeZelvaStationScene: React.FC<{ shot: Zelva3DShot }> = ({ shot }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    lalisya: CharacterRig;
    stalker: CharacterRig;
    commuter: CharacterRig;
    officer: CharacterRig;
    shutter: THREE.Mesh;
    flashlightBeam: THREE.Mesh;
    phoneGroup: THREE.Group;
    prisonBars: THREE.Group;
    policeLight: THREE.PointLight;
    particles: THREE.Points;
  } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const gradient = createToonGradient();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#111D33");
    scene.fog = new THREE.FogExp2("#111D33", 0.045);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);

    // Zelva signature warm/cool 3D lighting
    const hemi = new THREE.HemisphereLight("#38BDF8", "#7C2D12", 0.9);
    scene.add(hemi);

    const warmKey = new THREE.DirectionalLight("#FDBA74", 2.1);
    warmKey.position.set(4.5, 7.5, 4.0);
    warmKey.castShadow = true;
    warmKey.shadow.bias = -0.003;
    warmKey.shadow.mapSize.set(1024, 1024);
    scene.add(warmKey);

    const coolRim = new THREE.DirectionalLight("#38BDF8", 1.35);
    coolRim.position.set(-5.0, 4.0, -4.5);
    scene.add(coolRim);

    const policeLight = new THREE.PointLight("#EF4444", 0, 12);
    policeLight.position.set(0, 3.2, 2.0);
    scene.add(policeLight);

    // 3D Station platform floor + yellow tactile strip
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.4, 24),
      new THREE.MeshToonMaterial({ color: "#1E293B", gradientMap: gradient })
    );
    floor.position.y = -0.2;
    floor.receiveShadow = true;
    scene.add(floor);

    const tactile = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.02, 0.35),
      new THREE.MeshToonMaterial({ color: "#FACC15", gradientMap: gradient })
    );
    tactile.position.set(0, 0.01, 2.4);
    scene.add(tactile);

    // Station back wall & pillars
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(24, 8, 0.5),
      new THREE.MeshToonMaterial({ color: "#172540", gradientMap: gradient })
    );
    backWall.position.set(0, 3.8, -3.5);
    backWall.receiveShadow = true;
    scene.add(backWall);

    [-3.2, 3.2].forEach((px) => {
      addCelMesh(
        scene,
        new THREE.BoxGeometry(0.55, 6.5, 0.55),
        "#334155",
        gradient,
        1.03
      ).position.set(px, 3.2, -1.2);
    });

    // Steel station bench
    const bench = addCelMesh(
      scene,
      new THREE.BoxGeometry(2.2, 0.14, 0.65),
      "#92400E",
      gradient,
      1.03
    );
    bench.position.set(-1.3, 0.55, -0.5);

    // Rolling security shutter
    const shutter = addCelMesh(
      scene,
      new THREE.BoxGeometry(3.2, 3.2, 0.18),
      "#475569",
      gradient,
      1.02
    );
    shutter.position.set(0, 2.4, -3.1);

    // Characters
    const lalisya = buildToonCharacter(gradient, {
      shirtColor: "#1D4ED8",
      pantsColor: "#1E293B",
      skinColor: "#FDBA74",
      hairColor: "#451A03",
      isLalisya: true,
    });
    scene.add(lalisya.root);

    const stalker = buildToonCharacter(gradient, {
      shirtColor: shot.beat === "prison-cell" ? "#EA580C" : "#0F172A",
      pantsColor: shot.beat === "prison-cell" ? "#EA580C" : "#1E293B",
      skinColor: "#E29587",
      hairColor: "#0B0F19",
      hasCap: shot.beat !== "prison-cell" && shot.beat !== "police-platform",
    });
    scene.add(stalker.root);

    const commuter = buildToonCharacter(gradient, {
      shirtColor: "#60A5FA",
      pantsColor: "#CBD5E1",
      skinColor: "#FDBA74",
      hairColor: "#0B0F19",
      hasGlasses: true,
    });
    scene.add(commuter.root);

    const officer = buildToonCharacter(gradient, {
      shirtColor: "#1E3A8A",
      pantsColor: "#0F172A",
      skinColor: "#FDBA74",
      hairColor: "#7C2D12",
      hasCap: true,
    });
    scene.add(officer.root);

    // Red flashlight cone
    const flashlightBeam = new THREE.Mesh(
      new THREE.ConeGeometry(0.75, 2.6, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: "#EF4444",
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
      })
    );
    flashlightBeam.rotation.x = Math.PI / 2;
    scene.add(flashlightBeam);

    // 3D Phone prop
    const phoneGroup = new THREE.Group();
    const phoneBody = addCelMesh(
      phoneGroup,
      new THREE.BoxGeometry(0.24, 0.42, 0.04),
      "#CBD5E1",
      gradient,
      1.08
    );
    const phoneScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.32, 0.045),
      new THREE.MeshBasicMaterial({ color: "#38BDF8" })
    );
    phoneGroup.add(phoneScreen);
    void phoneBody;
    scene.add(phoneGroup);

    // 3D Prison bars (framed cleanly around face)
    const prisonBars = new THREE.Group();
    [-1.05, -0.38, 0.38, 1.05].forEach((bx) => {
      const bar = addCelMesh(
        prisonBars,
        new THREE.CylinderGeometry(0.045, 0.045, 4.5, 12),
        "#334155",
        gradient,
        1.08
      );
      bar.position.set(bx, 1.8, 1.8);
    });
    scene.add(prisonBars);

    // 3D atmospheric dust/rain particles
    const pCount = 120;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const r1 = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const r2 = ((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1;
      const r3 = ((Math.sin(i * 39.425) * 43758.5453) % 1 + 1) % 1;
      pPos[i * 3] = (r1 - 0.5) * 10;
      pPos[i * 3 + 1] = r2 * 6;
      pPos[i * 3 + 2] = (r3 - 0.5) * 8;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: "#FDE68A", size: 0.045, transparent: true, opacity: 0.45 })
    );
    scene.add(particles);

    stateRef.current = {
      renderer,
      scene,
      camera,
      lalisya,
      stalker,
      commuter,
      officer,
      shutter,
      flashlightBeam,
      phoneGroup,
      prisonBars,
      policeLight,
      particles,
    };

    return () => {
      renderer.dispose();
      stateRef.current = null;
    };
  }, [width, height, shot.beat]);

  useEffect(() => {
    const st = stateRef.current;
    if (!st) return;

    const dur = Math.max(1, shot.durationFrames - 1);
    const p = Math.min(1, Math.max(0, frame / dur));

    // Reset visibility
    st.lalisya.root.visible = false;
    st.stalker.root.visible = false;
    st.commuter.root.visible = false;
    st.officer.root.visible = false;
    st.flashlightBeam.visible = false;
    st.phoneGroup.visible = false;
    st.prisonBars.visible = false;
    st.policeLight.intensity = 0;
    st.shutter.position.y = 3.2;

    const walkCycle = Math.sin(frame * 0.25) * 0.45;
    const resetPose = (rig: CharacterRig) => {
      rig.root.rotation.set(0, 0, 0);
      rig.head.rotation.set(0, 0, 0);
      rig.leftArm.rotation.set(0, 0, 0);
      rig.rightArm.rotation.set(0, 0, 0);
      rig.leftLeg.rotation.set(0, 0, 0);
      rig.rightLeg.rotation.set(0, 0, 0);
      rig.mouth.scale.set(1, 1, 1);
    };

    resetPose(st.lalisya);
    resetPose(st.stalker);
    resetPose(st.commuter);
    resetPose(st.officer);

    const beat: Zelva3DBeat = shot.beat;

    if (beat === "platform-enter") {
      st.lalisya.root.visible = true;
      st.stalker.root.visible = true;
      st.lalisya.root.position.set(0, 0, interpolate(p, [0, 1], [-1.2, 0.4]));
      st.lalisya.leftLeg.rotation.x = walkCycle;
      st.lalisya.rightLeg.rotation.x = -walkCycle;
      st.lalisya.rightArm.rotation.z = -0.5;
      st.stalker.root.position.set(-1.3, 0, interpolate(p, [0.3, 1], [-2.8, -1.6]));

      st.camera.fov = 42;
      st.camera.position.set(0.2, 1.8, interpolate(p, [0, 1], [3.6, 4.2]));
      st.camera.lookAt(0, 1.35, 0);
    } else if (beat === "shutter-ambush") {
      st.lalisya.root.visible = true;
      st.stalker.root.visible = true;
      st.shutter.position.y = interpolate(p, [0, 0.45], [3.2, 1.5], {
        extrapolateRight: "clamp",
      });
      st.lalisya.root.position.set(-0.35, 0, 0.5);
      st.lalisya.root.rotation.y = 0.6;
      st.lalisya.mouth.scale.set(1.3, 2.2, 1);
      st.lalisya.leftBrow.rotation.z = 0.25;
      st.lalisya.rightBrow.rotation.z = -0.25;

      st.stalker.root.position.set(0.8, 0, -0.5);
      st.stalker.root.rotation.y = -0.4;
      st.stalker.rightArm.rotation.x = -1.2;

      st.camera.fov = 34;
      st.camera.position.set(interpolate(p, [0, 1], [-0.4, 0.25]), 1.65, 3.2);
      st.camera.lookAt(0.15, 1.45, 0);
    } else if (beat === "flashlight-ecu") {
      st.stalker.root.visible = true;
      st.flashlightBeam.visible = true;
      st.stalker.root.position.set(0, 0, 0);
      st.stalker.rightArm.rotation.x = -1.5;
      st.flashlightBeam.position.set(0.3, 1.45, 1.5);

      st.camera.fov = 26;
      const shake = Math.sin(frame * 1.4) * 0.03;
      st.camera.position.set(shake, 1.65, interpolate(p, [0, 1], [2.2, 1.75]));
      st.camera.lookAt(0, 1.6, 0);
    } else if (beat === "bench-hide") {
      st.lalisya.root.visible = true;
      st.lalisya.root.position.set(-1.3, -0.25, 0.35);
      st.lalisya.head.rotation.y = Math.sin(p * Math.PI) * 0.35;
      st.lalisya.leftBrow.rotation.z = 0.3;
      st.lalisya.rightBrow.rotation.z = -0.3;

      st.camera.fov = 32;
      st.camera.position.set(-0.6, 1.15, interpolate(p, [0, 1], [2.4, 1.9]));
      st.camera.lookAt(-1.3, 1.3, 0.35);
    } else if (beat === "phone-decoy") {
      st.lalisya.root.visible = true;
      st.phoneGroup.visible = true;
      st.lalisya.root.position.set(0, 0, 0.2);
      st.lalisya.rightArm.rotation.x = -0.9;
      st.phoneGroup.position.set(0.35, interpolate(p, [0.3, 0.85], [1.25, 0.12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), 0.65);
      st.phoneGroup.rotation.x = -0.8;

      st.camera.fov = 28;
      st.camera.position.set(0.25, 1.35, interpolate(p, [0, 1], [2.3, 1.85]));
      st.camera.lookAt(0.15, 1.0, 0.4);
    } else if (beat === "service-dash") {
      st.lalisya.root.visible = true;
      st.stalker.root.visible = true;
      st.phoneGroup.visible = true;
      st.phoneGroup.position.set(0.9, 0.1, 0.6);
      st.stalker.root.position.set(0.5, 0, -0.3);
      st.stalker.root.rotation.y = 0.9;

      st.lalisya.root.position.set(interpolate(p, [0, 1], [-0.4, -2.2]), 0, -0.8);
      st.lalisya.root.rotation.y = -1.4;
      st.lalisya.leftLeg.rotation.x = walkCycle * 1.4;
      st.lalisya.rightLeg.rotation.x = -walkCycle * 1.4;

      st.camera.fov = 40;
      st.camera.position.set(-0.4, 1.6, 3.6);
      st.camera.lookAt(-0.6, 1.2, -0.5);
    } else if (beat === "shutter-slide") {
      st.lalisya.root.visible = true;
      st.shutter.position.set(0, 2.25, 0.2);
      st.lalisya.root.position.set(0, -0.45, interpolate(p, [0, 1], [-0.4, 1.5]));
      st.lalisya.root.rotation.x = 1.25;

      st.camera.fov = 38;
      st.camera.position.set(0, 0.55, interpolate(p, [0, 1], [3.2, 2.6]));
      st.camera.lookAt(0, 0.45, 0.5);
    } else if (beat === "commuter-notice") {
      st.commuter.root.visible = true;
      st.shutter.position.set(0, 1.5, -3.1);
      st.commuter.root.position.set(0, 0, 0.2);
      st.commuter.head.rotation.y = Math.sin(p * Math.PI) * 0.25;
      st.commuter.leftBrow.rotation.z = 0.2;

      st.camera.fov = 34;
      st.camera.position.set(0.35, 1.65, interpolate(p, [0, 1], [2.4, 2.0]));
      st.camera.lookAt(0, 1.6, 0);
    } else if (beat === "phone-photo") {
      st.commuter.root.visible = true;
      st.phoneGroup.visible = true;
      st.commuter.root.position.set(-0.3, 0, 0.6);
      st.commuter.root.rotation.y = Math.PI;
      st.phoneGroup.position.set(0.25, 1.55, 0.2);
      st.phoneGroup.scale.setScalar(1.35);

      st.camera.fov = 32;
      st.camera.position.set(0.15, 1.65, 1.45);
      st.camera.lookAt(0.1, 1.5, -1.5);
    } else if (beat === "police-platform") {
      st.officer.root.visible = true;
      st.stalker.root.visible = true;
      st.stalker.root.position.set(0, 0, 0);
      st.officer.root.position.set(-0.85, 0, 0.2);
      st.officer.root.rotation.y = 0.5;
      st.policeLight.intensity = frame % 10 < 5 ? 4.5 : 0.8;
      st.policeLight.color.set(frame % 10 < 5 ? "#EF4444" : "#3B82F6");

      st.camera.fov = 42;
      st.camera.position.set(0, 1.75, interpolate(p, [0, 1], [3.8, 3.0]));
      st.camera.lookAt(-0.2, 1.35, 0);
    } else if (beat === "prison-cell") {
      st.stalker.root.visible = true;
      st.prisonBars.visible = true;
      st.stalker.root.position.set(0, 0, -0.4);
      st.stalker.head.rotation.y = Math.sin(p * Math.PI) * 0.15;

      st.camera.fov = 28;
      st.camera.position.set(0, 1.6, interpolate(p, [0, 1], [2.6, 3.4]));
      st.camera.lookAt(0, 1.5, -0.4);
    }

    st.camera.updateProjectionMatrix();
    st.particles.rotation.y = frame * 0.004;
    st.renderer.render(st.scene, st.camera);
  }, [frame, shot]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
};

const ZelvaCaptionsOverlay: React.FC<{ captions: Caption[] }> = ({ captions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const pages = useMemo(() => {
    const result: Array<{ startMs: number; endMs: number; tokens: Caption[] }> = [];
    let chunk: Caption[] = [];
    for (let i = 0; i < captions.length; i++) {
      chunk.push(captions[i]);
      if (captions[i].pageBreakAfter || chunk.length >= 3 || i === captions.length - 1) {
        result.push({
          startMs: chunk[0].startMs,
          endMs: chunk[chunk.length - 1].endMs,
          tokens: chunk,
        });
        chunk = [];
      }
    }
    return result;
  }, [captions]);

  const activePage = pages.find((p) => currentMs >= p.startMs && currentMs <= p.endMs);
  if (!activePage) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 320,
        left: 60,
        right: 60,
        display: "flex",
        justifyContent: "center",
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          textAlign: "center",
          fontFamily: "sans-serif",
          fontSize: 52,
          fontWeight: 900,
          lineHeight: 1.2,
          WebkitTextStroke: "3px #000000",
          paintOrder: "stroke fill",
          textShadow: "0 6px 14px rgba(0,0,0,0.85)",
        }}
      >
        {activePage.tokens.map((t, idx) => {
          const isActive = currentMs >= t.startMs && currentMs <= t.endMs;
          return (
            <span
              key={`${t.startMs}-${idx}`}
              style={{ color: isActive ? "#FACC15" : "#FFFFFF" }}
            >
              {t.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const S05Zelva3D: React.FC<S05Zelva3DProps> = ({ episode }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#111D33" }}>
      <Audio src={staticFile("assets/audio/music/ambient-documentary.wav")} volume={0.14} />

      {episode.shots.map((shot) => {
        const audioDelayFrames = Math.round((shot.audioDelaySec || 0) * episode.fps);
        const hasAudio = typeof shot.audioFile === "string" && shot.audioFile.trim().length > 0;
        const hasSfx = typeof shot.sfxFile === "string" && shot.sfxFile.trim().length > 0;
        return (
          <Sequence
            key={shot.id}
            from={shot.startFrame}
            durationInFrames={shot.durationFrames}
          >
            <ThreeZelvaStationScene shot={shot} />
            {hasSfx && shot.sfxFile ? (
              <Audio src={staticFile(shot.sfxFile)} volume={0.32} />
            ) : null}
            {hasAudio ? (
              <Sequence from={audioDelayFrames}>
                <Audio src={staticFile(shot.audioFile)} volume={1} />
              </Sequence>
            ) : null}
          </Sequence>
        );
      })}

      <ZelvaCaptionsOverlay captions={episode.captions} />
    </AbsoluteFill>
  );
};
