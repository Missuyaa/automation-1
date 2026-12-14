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
import type { OwlEpisodeData } from "../../../scripts/s05/build-owl";

export type S05ZelvaOwl3DProps = {
  episode: OwlEpisodeData;
};

function createToonGradient(): THREE.DataTexture {
  const colors = new Uint8Array([70, 165, 255]);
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
  outlineScale = 1.05,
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

interface OwlRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  leftEyelid: THREE.Mesh;
  rightEyelid: THREE.Mesh;
  leftPupil: THREE.Mesh;
  rightPupil: THREE.Mesh;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  talons: THREE.Group;
  serratedTeeth: THREE.Mesh[];
}

function buildOwlRig(gradient: THREE.DataTexture): OwlRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // Torso (sculpted egg-like lathe/sphere)
  const torso = addCelMesh(
    body,
    new THREE.SphereGeometry(0.46, 24, 20),
    "#854D27",
    gradient,
    1.045
  );
  torso.scale.set(0.95, 1.32, 0.88);
  torso.position.y = 0.05;

  // Belly patch (warm cream/ochre)
  const belly = addCelMesh(
    body,
    new THREE.SphereGeometry(0.36, 20, 16),
    "#D97706",
    gradient,
    1.03
  );
  belly.scale.set(0.88, 1.18, 0.52);
  belly.position.set(0, -0.02, 0.24);

  // Tail feathers
  const tail = addCelMesh(
    body,
    new THREE.ConeGeometry(0.24, 0.55, 8),
    "#6B3A1B",
    gradient,
    1.05
  );
  tail.rotation.x = Math.PI * 0.82;
  tail.position.set(0, -0.52, -0.22);

  // Head group
  const head = new THREE.Group();
  head.position.set(0, 0.72, 0.04);
  body.add(head);

  const cranium = addCelMesh(
    head,
    new THREE.SphereGeometry(0.38, 24, 20),
    "#9A5B2F",
    gradient,
    1.045
  );
  cranium.scale.set(1.12, 0.96, 0.96);

  // Facial disc (classic heart-shaped / dual-disc cel look)
  [-0.14, 0.14].forEach((dx) => {
    const disc = addCelMesh(
      head,
      new THREE.CylinderGeometry(0.17, 0.17, 0.08, 20),
      "#FDE68A",
      gradient,
      1.04
    );
    disc.rotation.x = Math.PI / 2;
    disc.position.set(dx, 0.01, 0.31);
  });

  // Ear tufts
  [-0.24, 0.24].forEach((ex, idx) => {
    const tuft = addCelMesh(
      head,
      new THREE.ConeGeometry(0.1, 0.32, 8),
      "#6B3A1B",
      gradient,
      1.06
    );
    tuft.position.set(ex, 0.34, 0.02);
    tuft.rotation.z = idx === 0 ? 0.38 : -0.38;
    tuft.rotation.x = -0.12;
  });

  // Glowing amber eyes + pupils + blinking eyelids
  const irisMat = new THREE.MeshBasicMaterial({ color: "#FACC15" });
  const pupilMat = new THREE.MeshBasicMaterial({ color: "#0B0F19" });
  const eyeSpecMat = new THREE.MeshBasicMaterial({ color: "#FFFFFF" });
  const lidMat = new THREE.MeshToonMaterial({ color: "#854D27", gradientMap: gradient });

  const makeEye = (ex: number) => {
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), irisMat);
    iris.scale.set(1, 1, 0.45);
    iris.position.set(ex, 0.02, 0.345);
    head.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), pupilMat);
    pupil.scale.set(1, 1, 0.4);
    pupil.position.set(ex, 0.02, 0.375);
    head.add(pupil);

    const spec = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), eyeSpecMat);
    spec.position.set(ex + 0.025, 0.048, 0.392);
    head.add(spec);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.102, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      lidMat
    );
    lid.scale.set(1, 1, 0.52);
    lid.position.set(ex, 0.02, 0.348);
    lid.rotation.x = -Math.PI * 0.48;
    head.add(lid);

    return { pupil, lid };
  };

  const leftEye = makeEye(-0.14);
  const rightEye = makeEye(0.14);

  // Hooked beak
  const beak = addCelMesh(
    head,
    new THREE.ConeGeometry(0.065, 0.17, 6),
    "#1E293B",
    gradient,
    1.08
  );
  beak.rotation.x = Math.PI * 0.65;
  beak.position.set(0, -0.06, 0.39);

  // Wings (articulated with primary feathers + serrated leading edge on right wing)
  const serratedTeeth: THREE.Mesh[] = [];
  const buildWing = (side: -1 | 1): THREE.Group => {
    const wing = new THREE.Group();
    wing.position.set(side * 0.38, 0.25, -0.02);

    // Main airfoil
    const main = addCelMesh(
      wing,
      new THREE.BoxGeometry(1.15, 0.08, 0.58),
      "#854D27",
      gradient,
      1.04
    );
    main.position.set(side * 0.55, 0, -0.05);

    // Velvety upper ridge
    const velvet = addCelMesh(
      wing,
      new THREE.BoxGeometry(0.95, 0.06, 0.34),
      "#B45309",
      gradient,
      1.03
    );
    velvet.position.set(side * 0.48, 0.045, 0.02);

    // Primary tip feathers
    for (let f = 0; f < 4; f++) {
      const tip = addCelMesh(
        wing,
        new THREE.BoxGeometry(0.32, 0.04, 0.11),
        "#6B3A1B",
        gradient,
        1.05
      );
      tip.position.set(side * (1.12 + f * 0.04), -0.01, -0.2 + f * 0.12);
      tip.rotation.y = side * (-0.18 + f * 0.12);
    }

    // Serrated comb teeth on leading edge (+Z)
    for (let s = 0; s < 8; s++) {
      const tooth = addCelMesh(
        wing,
        new THREE.ConeGeometry(0.026, 0.095, 5),
        "#FDE68A",
        gradient,
        1.07
      );
      tooth.rotation.x = Math.PI * 0.5;
      tooth.rotation.z = side * -0.25;
      tooth.position.set(side * (0.18 + s * 0.12), 0.01, 0.27);
      if (side === 1) serratedTeeth.push(tooth);
    }

    return wing;
  };

  const leftWing = buildWing(-1);
  const rightWing = buildWing(1);
  body.add(leftWing);
  body.add(rightWing);

  // Talons
  const talons = new THREE.Group();
  talons.position.set(0, -0.52, 0.1);
  [-0.14, 0.14].forEach((tx) => {
    for (let c = -1; c <= 1; c++) {
      const claw = addCelMesh(
        talons,
        new THREE.ConeGeometry(0.028, 0.18, 6),
        "#FACC15",
        gradient,
        1.08
      );
      claw.position.set(tx + c * 0.04, -0.06, 0.06);
      claw.rotation.x = Math.PI * 0.72;
    }
  });
  body.add(talons);

  return {
    root,
    body,
    head,
    leftEyelid: leftEye.lid,
    rightEyelid: rightEye.lid,
    leftPupil: leftEye.pupil,
    rightPupil: rightEye.pupil,
    leftWing,
    rightWing,
    talons,
    serratedTeeth,
  };
}

interface PigeonRig {
  root: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  shockRings: THREE.Mesh[];
}

function buildPigeonRig(gradient: THREE.DataTexture): PigeonRig {
  const root = new THREE.Group();

  const body = addCelMesh(
    root,
    new THREE.SphereGeometry(0.3, 18, 14),
    "#94A3B8",
    gradient,
    1.05
  );
  body.scale.set(0.85, 0.9, 1.35);

  const head = addCelMesh(
    root,
    new THREE.SphereGeometry(0.16, 16, 14),
    "#64748B",
    gradient,
    1.05
  );
  head.position.set(0, 0.24, 0.32);

  const beak = addCelMesh(
    root,
    new THREE.ConeGeometry(0.04, 0.12, 6),
    "#F59E0B",
    gradient,
    1.06
  );
  beak.rotation.x = Math.PI * 0.5;
  beak.position.set(0, 0.22, 0.48);

  const makeWing = (side: -1 | 1) => {
    const w = new THREE.Group();
    w.position.set(side * 0.2, 0.08, 0);
    const blade = addCelMesh(
      w,
      new THREE.BoxGeometry(0.82, 0.05, 0.36),
      "#CBD5E1",
      gradient,
      1.04
    );
    blade.position.set(side * 0.42, 0, 0);
    return w;
  };

  const leftWing = makeWing(-1);
  const rightWing = makeWing(1);
  root.add(leftWing);
  root.add(rightWing);

  // Cyan shockwave rings
  const shockRings: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.022, 8, 28),
      new THREE.MeshBasicMaterial({
        color: "#38BDF8",
        transparent: true,
        opacity: 0.75,
      })
    );
    ring.rotation.x = Math.PI * 0.5;
    root.add(ring);
    shockRings.push(ring);
  }

  return { root, leftWing, rightWing, shockRings };
}

const ThreeZelvaForestWorld: React.FC<{ episode: OwlEpisodeData }> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const sceneBundle = useMemo(() => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0F1A2E");
    scene.fog = new THREE.FogExp2("#0F1A2E", 0.032);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    const gradient = createToonGradient();

    // Warm/cool Zelva lighting split
    const hemi = new THREE.HemisphereLight("#38BDF8", "#7C2D12", 0.65);
    scene.add(hemi);

    const moonKey = new THREE.DirectionalLight("#FDBA74", 1.55);
    moonKey.position.set(6, 12, 8);
    moonKey.castShadow = true;
    moonKey.shadow.mapSize.set(1024, 1024);
    scene.add(moonKey);

    const coolRim = new THREE.DirectionalLight("#38BDF8", 1.15);
    coolRim.position.set(-7, 5, -6);
    scene.add(coolRim);

    // Moon + glow halo in sky
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(2.4, 24, 20),
      new THREE.MeshBasicMaterial({ color: "#FEF08A" })
    );
    moon.position.set(6.5, 11.5, -24);
    scene.add(moon);

    const moonHalo = new THREE.Mesh(
      new THREE.SphereGeometry(4.2, 20, 16),
      new THREE.MeshBasicMaterial({
        color: "#F97316",
        transparent: true,
        opacity: 0.14,
      })
    );
    moonHalo.position.copy(moon.position);
    scene.add(moonHalo);

    // Ground plane
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 90),
      new THREE.MeshToonMaterial({ color: "#13233F", gradientMap: gradient })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -2.2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Continuous pine forest corridor (along Z = -16 .. +28 and X = -10 .. +16)
    const treePositions: Array<[number, number, number]> = [
      [-4.2, -5.5, 1.1],
      [4.5, -6.0, 1.2],
      [-6.5, 1.5, 1.3],
      [6.2, 2.0, 1.15],
      [11.8, -1.5, 1.25],
      [13.5, 4.5, 1.1],
      [-5.2, 7.5, 1.3],
      [4.8, 8.2, 1.2],
      [-4.6, 14.0, 1.15],
      [5.0, 15.2, 1.25],
      [-5.4, 21.0, 1.3],
      [4.6, 22.0, 1.2],
      [-5.0, 28.0, 1.25],
      [5.2, 29.0, 1.2],
      [-4.8, 35.0, 1.3],
      [4.9, 36.0, 1.15],
    ];
    for (const [tx, tz, sc] of treePositions) {
      const tree = new THREE.Group();
      tree.position.set(tx, -2.2, tz);
      tree.scale.setScalar(sc);

      const trunk = addCelMesh(
        tree,
        new THREE.CylinderGeometry(0.22, 0.34, 4.2, 8),
        "#3E2723",
        gradient,
        1.04
      );
      trunk.position.y = 2.1;

      for (let tier = 0; tier < 3; tier++) {
        const cone = addCelMesh(
          tree,
          new THREE.ConeGeometry(1.5 - tier * 0.28, 2.4 - tier * 0.2, 7),
          "#1E3A5F",
          gradient,
          1.035
        );
        cone.position.y = 3.6 + tier * 1.35;
      }
      scene.add(tree);
    }

    // Foreground gnarled pine branch at origin where owl starts
    const branch = addCelMesh(
      scene,
      new THREE.CylinderGeometry(0.14, 0.22, 5.2, 10),
      "#4A2C18",
      gradient,
      1.04
    );
    branch.rotation.z = Math.PI * 0.47;
    branch.position.set(-0.6, 0.85, 0);

    // Hero Owl
    const owl = buildOwlRig(gradient);
    owl.root.position.set(0, 1.55, 0);
    scene.add(owl.root);

    // Comparison Pigeon in the same forest (at X = 8.8)
    const pigeon = buildPigeonRig(gradient);
    pigeon.root.position.set(8.8, 2.2, 0.5);
    scene.add(pigeon.root);

    // 3D Laminar Airflow Ribbons (follow owl's right wing in O04)
    const airflowGroup = new THREE.Group();
    const airRibbons: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, 0.025, 2.2),
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? "#38BDF8" : "#67E8F9",
          transparent: true,
          opacity: 0.78,
        })
      );
      rib.position.set(0.55 + i * 0.16, 0.25 + (i % 2) * 0.05, 0.5);
      airflowGroup.add(rib);
      airRibbons.push(rib);
    }
    airflowGroup.visible = false;
    scene.add(airflowGroup);

    // 3D Velvety Sound-Absorption Particles (O05)
    const velvetGroup = new THREE.Group();
    const velvetSparks: THREE.Mesh[] = [];
    for (let i = 0; i < 14; i++) {
      const sp = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 8, 8),
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? "#FACC15" : "#FDBA74",
          transparent: true,
          opacity: 0.85,
        })
      );
      velvetGroup.add(sp);
      velvetSparks.push(sp);
    }
    velvetGroup.visible = false;
    scene.add(velvetGroup);

    // Atmospheric floating fireflies / dust motes
    const motes: THREE.Mesh[] = [];
    for (let i = 0; i < 36; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.04, 6, 6),
        new THREE.MeshBasicMaterial({
          color: i % 3 === 0 ? "#FACC15" : "#38BDF8",
          transparent: true,
          opacity: 0.55,
        })
      );
      m.position.set(
        Math.sin(i * 1.7) * 6.5,
        0.3 + ((i * 0.73) % 5.5),
        -4 + ((i * 1.37) % 24)
      );
      scene.add(m);
      motes.push(m);
    }

    return {
      scene,
      camera,
      owl,
      pigeon,
      airflowGroup,
      airRibbons,
      velvetGroup,
      velvetSparks,
      motes,
    };
  }, [width, height]);

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;
    return () => {
      renderer.dispose();
      rendererRef.current = null;
    };
  }, [width, height]);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;

    const {
      scene,
      camera,
      owl,
      pigeon,
      airflowGroup,
      airRibbons,
      velvetGroup,
      velvetSparks,
      motes,
    } = sceneBundle;

    const t = frame / fps;
    const shots = episode.shots;
    const s1 = shots[0]?.endFrameExclusive ?? 150;
    const s2 = shots[1]?.endFrameExclusive ?? 300;
    const s3 = shots[2]?.endFrameExclusive ?? 450;
    const s4 = shots[3]?.endFrameExclusive ?? 600;
    const s5 = shots[4]?.endFrameExclusive ?? 762;
    const s6 = shots[5]?.endFrameExclusive ?? 956;
    const s7 = episode.durationInFrames;

    // Reset defaults
    airflowGroup.visible = false;
    velvetGroup.visible = false;
    pigeon.root.visible = false;
    owl.talons.scale.setScalar(1);
    owl.leftPupil.scale.set(1, 1, 0.4);
    owl.rightPupil.scale.set(1, 1, 0.4);

    // Animate ambient motes deterministically
    motes.forEach((m, i) => {
      m.position.y += Math.sin(t * 1.4 + i) * 0.003;
    });

    // Eye blink helper
    const blinkCycle = t % 3.2;
    const blinkAmt =
      blinkCycle > 3.02 ? Math.sin(((blinkCycle - 3.02) / 0.18) * Math.PI) : 0;
    owl.leftEyelid.rotation.x = -Math.PI * 0.48 + blinkAmt * Math.PI * 0.46;
    owl.rightEyelid.rotation.x = -Math.PI * 0.48 + blinkAmt * Math.PI * 0.46;

    // Stabilized smooth-tracking choreography (no whip-pan, no camera shake)
    const camPos = new THREE.Vector3(0, 2.0, 5.2);
    const lookAt = new THREE.Vector3(0, 1.85, 0);
    let fov = 42;

    if (frame < s1) {
      // O01: Hook — Smooth steady dolly-in; owl calmly turns head 180°, eyes widen
      const p = frame / s1;
      owl.root.position.set(0, 1.55, 0);
      owl.root.rotation.set(0, 0, 0);
      owl.leftWing.rotation.set(0, 0, 1.15);
      owl.rightWing.rotation.set(0, 0, -1.15);

      const headTurn = interpolate(p, [0.15, 0.48], [Math.PI, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      owl.head.rotation.set(0, headTurn, 0);

      const eyeWiden = interpolate(p, [0.45, 0.72], [1.0, 1.24], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      owl.leftPupil.scale.set(eyeWiden, eyeWiden, 0.4);
      owl.rightPupil.scale.set(eyeWiden, eyeWiden, 0.4);

      camPos.set(
        interpolate(p, [0, 1], [-0.4, 0]),
        interpolate(p, [0, 1], [1.95, 2.2]),
        interpolate(p, [0, 1], [5.4, 2.75])
      );
      lookAt.set(0, 2.18, 0.1);
      fov = interpolate(p, [0, 1], [42, 34]);
    } else if (frame < s2) {
      // O02: Slogan & Takeoff — ECU narrowing eyes, then smooth pull-back as owl launches into glide
      const p = (frame - s1) / (s2 - s1);
      const launch = interpolate(p, [0.42, 1], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

      owl.root.position.set(0, 1.55 + launch * 0.75, launch * 2.2);
      owl.root.rotation.set(launch * 0.2, 0, 0);
      owl.head.rotation.set(-launch * 0.12, 0, 0);

      // Eyes narrow in intrigue before launch
      const narrow = interpolate(p, [0.05, 0.35, 0.55], [0, 0.22, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      owl.leftEyelid.rotation.x = -Math.PI * 0.48 + narrow * Math.PI * 0.4;
      owl.rightEyelid.rotation.x = -Math.PI * 0.48 + narrow * Math.PI * 0.4;

      const spread = interpolate(p, [0.35, 0.75], [1.15, 0.06], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      owl.leftWing.rotation.set(0, 0, spread);
      owl.rightWing.rotation.set(0, 0, -spread);

      camPos.set(0, 2.25 + launch * 0.3, interpolate(p, [0, 0.38, 1], [1.95, 1.85, 4.4]));
      lookAt.set(0, 2.22 + launch * 0.25, launch * 2.2);
      fov = interpolate(p, [0, 0.38, 1], [28, 28, 40]);
    } else if (frame < s3) {
      // O03: Side-by-Side Parallel Flight — Pigeon (noisy cyan shockwaves) vs Owl (silent glide)
      const p = (frame - s2) / (s3 - s2);
      const flightZ = interpolate(p, [0, 1], [2.5, 9.0]);

      // Owl on the right, gliding smoothly with zero ripples
      owl.root.position.set(0.75, 2.55 + Math.sin(t * 1.8) * 0.05, flightZ);
      owl.root.rotation.set(0.16, 0, 0);
      owl.head.rotation.set(-0.1, 0, 0);
      owl.leftWing.rotation.set(0, 0, Math.sin(t * 2.4) * 0.06);
      owl.rightWing.rotation.set(0, 0, -Math.sin(t * 2.4) * 0.06);

      // Common Pigeon flying parallel on the left, flapping frantically with noisy cyan shockwaves
      pigeon.root.visible = true;
      const flap = Math.sin(t * 24);
      pigeon.root.position.set(-0.82, 2.05 + Math.sin(t * 8) * 0.14, flightZ - 0.1);
      pigeon.root.rotation.set(0.1, 0.08, 0);
      pigeon.leftWing.rotation.z = flap * 0.9;
      pigeon.rightWing.rotation.z = -flap * 0.9;

      pigeon.shockRings.forEach((ring, i) => {
        const rp = (t * 2.6 + i * 0.25) % 1;
        ring.scale.setScalar(0.55 + rp * 2.4);
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - rp) * 0.85;
        ring.position.y = -rp * 0.35;
      });

      // Smooth side-tracking front-diagonal camera keeping both birds cleanly inside 9:16
      camPos.set(0, 2.6, flightZ + 7.2);
      lookAt.set(0, 2.22, flightZ);
      fov = 46;
    } else if (frame < s4) {
      // O04: Macro Serrated Wing — Smooth zoom-in from parallel flight onto owl's serrated leading edge
      const p = (frame - s3) / (s4 - s3);
      const flightZ = interpolate(p, [0, 1], [9.0, 14.0]);
      const owlY = 2.35;

      owl.root.position.set(1.05, owlY, flightZ);
      owl.root.rotation.set(0.16, 0, 0);
      owl.head.rotation.set(-0.1, 0, 0);
      owl.leftWing.rotation.set(0, 0, 0.04);
      owl.rightWing.rotation.set(0, 0, -0.04);

      airflowGroup.visible = true;
      airflowGroup.position.copy(owl.root.position);
      airRibbons.forEach((rib, idx) => {
        const flow = ((t * 3.0 + idx * 0.18) % 1) * 2.2 - 1.1;
        rib.position.z = 0.9 - flow * 1.1;
      });

      camPos.set(
        interpolate(p, [0, 0.3, 1], [0.4, 2.35, 2.25]),
        interpolate(p, [0, 1], [2.65, owlY + 0.5]),
        flightZ + interpolate(p, [0, 0.35, 1], [4.2, 1.75, 1.65])
      );
      lookAt.set(
        interpolate(p, [0, 0.3, 1], [0.6, 1.68, 1.68]),
        owlY + 0.2,
        flightZ + 0.1
      );
      fov = interpolate(p, [0, 0.35, 1], [38, 32, 30]);
    } else if (frame < s5) {
      // O05: Macro Velvety Feathers — Smooth glide over upper wing absorbing sound ripples
      const p = (frame - s4) / (s5 - s4);
      const flightZ = interpolate(p, [0, 1], [14.0, 18.8]);
      const owlY = 2.35;

      owl.root.position.set(1.05, owlY, flightZ);
      owl.root.rotation.set(0.14, 0, 0);
      owl.leftWing.rotation.set(0, 0, 0.05);
      owl.rightWing.rotation.set(0, 0, -0.05);

      velvetGroup.visible = true;
      velvetGroup.position.copy(owl.root.position);
      velvetSparks.forEach((sp, i) => {
        const spT = (t * 1.3 + i * 0.14) % 1;
        sp.position.set(
          -0.9 + (i / 14) * 1.8,
          0.35 + (1 - spT) * 0.55,
          -0.2 + Math.sin(i * 2.1) * 0.3
        );
        sp.scale.setScalar(1 - spT * 0.7);
        (sp.material as THREE.MeshBasicMaterial).opacity = (1 - spT) * 0.85;
      });

      camPos.set(
        interpolate(p, [0, 1], [2.25, 0.25]),
        owlY + 1.25,
        flightZ + 1.5
      );
      lookAt.set(1.05, owlY + 0.2, flightZ);
      fov = 34;
    } else if (frame < s6) {
      // O06: Ascending Separation — Side-by-side again; owl climbs silently while pigeon lags noisy below
      const p = (frame - s5) / (s6 - s5);
      const baseZ = interpolate(p, [0, 1], [18.8, 24.5]);
      const owlY = interpolate(p, [0, 1], [2.35, 4.35]);
      const owlZ = baseZ + interpolate(p, [0, 1], [0, 1.4]);

      owl.root.position.set(0.7, owlY, owlZ);
      owl.root.rotation.set(-0.18, 0, 0);
      owl.head.rotation.set(0.1, 0, 0);
      owl.leftWing.rotation.set(0, 0, Math.sin(t * 3.0) * 0.12);
      owl.rightWing.rotation.set(0, 0, -Math.sin(t * 3.0) * 0.12);

      pigeon.root.visible = true;
      const flap = Math.sin(t * 24);
      const pigeonY = interpolate(p, [0, 1], [1.85, 0.85]);
      pigeon.root.position.set(-0.8, pigeonY, baseZ - p * 1.1);
      pigeon.root.rotation.set(0.12, 0.1, 0);
      pigeon.leftWing.rotation.z = flap * 0.9;
      pigeon.rightWing.rotation.z = -flap * 0.9;

      pigeon.shockRings.forEach((ring, i) => {
        const rp = (t * 2.6 + i * 0.25) % 1;
        ring.scale.setScalar(0.55 + rp * 2.4);
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - rp) * 0.85;
        ring.position.y = -rp * 0.35;
      });

      camPos.set(0, interpolate(p, [0, 1], [2.4, 3.0]), baseZ + 7.6);
      lookAt.set(0, interpolate(p, [0, 1], [2.1, 2.65]), baseZ);
      fov = 46;
    } else {
      // O07: Payoff — Smooth low-angle wide shot: owl banks & swoops silently toward viewer
      const p = (frame - s6) / Math.max(1, s7 - s6);
      const owlZ = interpolate(p, [0, 1], [25.5, 31.0]);
      const owlY = interpolate(p, [0, 1], [4.2, 2.25]);

      owl.root.position.set(0, owlY, owlZ);
      owl.root.rotation.set(0.24, 0, interpolate(p, [0, 0.5, 1], [-0.15, 0, 0]));
      owl.head.rotation.set(-0.2, 0, 0);
      owl.leftWing.rotation.set(0, 0, 0.22 + p * 0.18);
      owl.rightWing.rotation.set(0, 0, -0.22 - p * 0.18);
      owl.talons.scale.setScalar(1 + p * 0.55);

      camPos.set(0, owlY - 0.8, owlZ + interpolate(p, [0, 1], [5.2, 3.5]));
      lookAt.set(0, owlY + 0.2, owlZ);
      fov = 38;
    }

    // Stabilized camera (zero shake)
    camera.position.copy(camPos);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    camera.lookAt(lookAt);

    renderer.render(scene, camera);
  }, [frame, fps, episode, sceneBundle]);

  return (
    <AbsoluteFill>
      <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block" }} />
    </AbsoluteFill>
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

export const S05ZelvaOwl3D: React.FC<S05ZelvaOwl3DProps> = ({ episode }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0F1A2E" }}>
      <Audio src={staticFile("assets/audio/music/ambient-documentary.wav")} volume={0.13} />

      <ThreeZelvaForestWorld episode={episode} />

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
