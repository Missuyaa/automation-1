import type { Caption } from "@remotion/captions";
import React, { useEffect, useMemo, useRef } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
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
import { ThreeZelvaStationScene } from "./S05Zelva3D";

export type S05ZelvaHybridProps = {
  episode: Zelva3DEpisode;
};

const SHOT_IMAGE_MAP: Partial<Record<Zelva3DBeat, string>> = {
  "platform-enter": "assets/s05/zelva_hybrid/sh01.jpg",
  "shutter-ambush": "assets/s05/zelva_hybrid/sh02.jpg",
  "flashlight-ecu": "assets/s05/zelva_hybrid/sh03.jpg",
  "bench-hide": "assets/s05/zelva_hybrid/sh04.jpg",
  "phone-decoy": "assets/s05/zelva_hybrid/sh05.jpg",
  "service-dash": "assets/s05/zelva_hybrid/sh06.jpg",
  "commuter-notice": "assets/s05/zelva_hybrid/sh08.jpg",
  "phone-photo": "assets/s05/zelva_hybrid/sh09.jpg",
  "police-platform": "assets/s05/zelva_hybrid/sh10.jpg",
  "prison-cell": "assets/s05/zelva_hybrid/sh11.jpg",
};

/** Three.js 2.5D interactive props + atmospheric dust/rain synced to Remotion frame */
const ThreeInteractiveLayer: React.FC<{
  beat: Zelva3DBeat;
  frame: number;
  durationFrames: number;
}> = ({ beat, frame, durationFrames }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { width, height } = useVideoConfig();

  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    particles: THREE.Points;
    speeds: Float32Array;
    phoneDropGroup: THREE.Group;
    phoneGlowRing: THREE.Mesh;
    flashlightCone: THREE.Mesh;
    prisonBars: THREE.Group;
  } | null>(null);

  const isOutdoor = beat === "commuter-notice" || beat === "phone-photo";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 10);

    scene.add(new THREE.AmbientLight("#FFFFFF", 1.0));
    const key = new THREE.DirectionalLight("#FDBA74", 1.8);
    key.position.set(3, 5, 6);
    scene.add(key);

    // 1. Atmospheric dust / rain particles
    const count = 95;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r1 = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const r2 = ((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1;
      const r3 = ((Math.sin(i * 39.425) * 43758.5453) % 1 + 1) % 1;
      positions[i * 3] = (r1 - 0.5) * 10;
      positions[i * 3 + 1] = (r2 - 0.5) * 16;
      positions[i * 3 + 2] = r3 * 4;
      speeds[i] = 0.025 + r3 * 0.055;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: isOutdoor ? "#93C5FD" : "#FDE68A",
        size: isOutdoor ? 0.08 : 0.055,
        transparent: true,
        opacity: isOutdoor ? 0.45 : 0.35,
      })
    );
    scene.add(particles);

    // 2. 3D Falling Smartphone + Ground Impact Ring (SH05)
    const phoneDropGroup = new THREE.Group();
    const phoneBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 1.15, 0.08),
      new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.3 })
    );
    const phoneScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 1.02),
      new THREE.MeshBasicMaterial({ color: "#38BDF8" })
    );
    phoneScreen.position.z = 0.045;
    phoneDropGroup.add(phoneBody, phoneScreen);
    phoneDropGroup.visible = false;
    scene.add(phoneDropGroup);

    const ringGeo = new THREE.RingGeometry(0.35, 0.48, 36);
    ringGeo.rotateX(-Math.PI / 2);
    const phoneGlowRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({
        color: "#38BDF8",
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      })
    );
    phoneGlowRing.visible = false;
    scene.add(phoneGlowRing);

    // 3. Sweeping 3D Red Flashlight Cone (SH03 / SH04)
    const flashlightCone = new THREE.Mesh(
      new THREE.ConeGeometry(2.2, 8.5, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: "#EF4444",
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    flashlightCone.visible = false;
    scene.add(flashlightCone);

    // 4. 3D Foreground Prison Bars for dolly-out parallax (SH11)
    const prisonBars = new THREE.Group();
    [-2.4, -0.9, 0.9, 2.4].forEach((bx) => {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 14, 14),
        new THREE.MeshStandardMaterial({ color: "#0B0F19", roughness: 0.35, metalness: 0.5 })
      );
      bar.position.set(bx, 0, 5.2);
      prisonBars.add(bar);
    });
    prisonBars.visible = false;
    scene.add(prisonBars);

    stateRef.current = {
      renderer,
      scene,
      camera,
      particles,
      speeds,
      phoneDropGroup,
      phoneGlowRing,
      flashlightCone,
      prisonBars,
    };

    return () => {
      renderer.dispose();
      stateRef.current = null;
    };
  }, [width, height, isOutdoor]);

  useEffect(() => {
    const st = stateRef.current;
    if (!st) return;

    const dur = Math.max(1, durationFrames - 1);
    const p = Math.min(1, Math.max(0, frame / dur));

    const attr = st.particles.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < st.speeds.length; i++) {
      const baseY = (((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1 - 0.5) * 16;
      const delta = isOutdoor ? -frame * st.speeds[i] * 1.9 : frame * st.speeds[i] * 0.35;
      let y = ((baseY + delta + 8) % 16) - 8;
      if (y < -8) y += 16;
      attr.setY(i, y);
    }
    attr.needsUpdate = true;

    st.phoneDropGroup.visible = false;
    st.phoneGlowRing.visible = false;
    st.flashlightCone.visible = false;
    st.prisonBars.visible = false;

    if (beat === "phone-decoy") {
      // SH05 image already has the detailed phone under Lalisya's hand; animate the cyan glow ripple on floor contact
      if (p >= 0.3) {
        st.phoneGlowRing.visible = true;
        const ringP = interpolate(p, [0.3, 1], [0, 1], { extrapolateRight: "clamp" });
        st.phoneGlowRing.position.set(0.15, -2.35, 2.5);
        st.phoneGlowRing.scale.setScalar(1 + ringP * 5.8);
        (st.phoneGlowRing.material as THREE.MeshBasicMaterial).opacity = (1 - ringP) * 0.72;
      }
    } else if (beat === "flashlight-ecu" || beat === "bench-hide") {
      st.flashlightCone.visible = true;
      st.flashlightCone.position.set(Math.sin(p * Math.PI * 2) * 1.4, 0.2, 3.5);
      st.flashlightCone.rotation.z = Math.sin(p * Math.PI * 2) * 0.35;
      st.flashlightCone.rotation.x = 1.25;
      (st.flashlightCone.material as THREE.MeshBasicMaterial).opacity =
        beat === "flashlight-ecu" ? 0.24 : 0.14;
    } else if (beat === "prison-cell") {
      st.prisonBars.visible = true;
      st.prisonBars.position.z = interpolate(p, [0, 1], [-1.2, 0.8]);
    }

    st.camera.position.x = Math.sin(frame * 0.03) * 0.2;
    st.renderer.render(st.scene, st.camera);
  }, [beat, frame, durationFrames, isOutdoor]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 25,
      }}
    />
  );
};

const HybridZelvaShot: React.FC<{ shot: Zelva3DShot }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const dur = Math.max(1, shot.durationFrames - 1);
  const p = Math.min(1, Math.max(0, frame / dur));

  const imgPath = SHOT_IMAGE_MAP[shot.beat];
  if (!imgPath) {
    // SH07: 3D Cel-Shaded Three.js shutter-slide escape
    return <ThreeZelvaStationScene shot={shot} />;
  }

  // Dynamic Zelva motion + physical ground/shutter/fear interactions
  let scale = interpolate(p, [0, 1], [1.02, 1.1], {
    easing: Easing.bezier(0.18, 0.85, 0.25, 1),
  });
  let tx = 0;
  let ty = 0;

  if (shot.beat === "platform-enter") {
    // Walking bob rhythm
    ty = Math.sin(frame * 0.45) * 6;
    tx = interpolate(p, [0, 1], [10, -12]);
  } else if (shot.beat === "shutter-ambush") {
    // Impact camera shake when shutter slams down at p=0.35
    const impactShake = p > 0.3 && p < 0.55 ? Math.sin(frame * 2.4) * 10 : 0;
    ty = impactShake;
    tx = interpolate(p, [0, 1], [-18, 16]);
  } else if (shot.beat === "flashlight-ecu") {
    scale = interpolate(p, [0, 1], [1.06, 1.18]);
    tx = Math.sin(frame * 1.8) * 8;
    ty = Math.cos(frame * 1.5) * 5;
  } else if (shot.beat === "bench-hide") {
    // Fear trembling + breathing heave
    tx = Math.sin(frame * 2.2) * 3.5;
    ty = Math.sin(frame * 0.35) * 5;
    scale = interpolate(p, [0, 1], [1.04, 1.14]);
  } else if (shot.beat === "service-dash") {
    scale = interpolate(p, [0, 1], [1.04, 1.14]);
    tx = interpolate(p, [0, 1], [-24, 24]);
  } else if (shot.beat === "prison-cell") {
    scale = interpolate(p, [0, 1], [1.14, 1.02]);
  }

  // Shutter slam overlay for SH02
  const shutterSlamY =
    shot.beat === "shutter-ambush"
      ? interpolate(p, [0, 0.32], [-1200, 0], { extrapolateRight: "clamp" })
      : -1500;

  // Camera shutter flash for SH09 (phone-photo)
  const photoFlashOpacity =
    shot.beat === "phone-photo" && p > 0.45 && p < 0.65
      ? interpolate(p, [0.45, 0.52, 0.65], [0, 0.85, 0])
      : 0;

  // Police strobe flash for SH10
  const policeStrobeColor = frame % 10 < 5 ? "rgba(239,68,68,0.16)" : "rgba(59,130,246,0.16)";

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B162C", overflow: "hidden" }}>
      <Img
        src={staticFile(imgPath)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
        }}
      />

      {/* SH02: Animated metal shutter slamming down on left edge */}
      {shot.beat === "shutter-ambush" && (
        <div
          style={{
            position: "absolute",
            top: shutterSlamY,
            left: 0,
            width: 190,
            height: 1550,
            background:
              "repeating-linear-gradient(180deg, #334155 0px, #334155 34px, #1E293B 34px, #1E293B 42px)",
            borderRight: "8px solid #0B0F19",
            borderBottom: "14px solid #0B0F19",
            opacity: 0.78,
            pointerEvents: "none",
          }}
        />
      )}

      {/* SH04: Animated sweat drop & fear heartbeat pulse */}
      {shot.beat === "bench-hide" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            boxShadow: `inset 0 0 ${90 + Math.sin(frame * 0.45) * 45}px rgba(239,68,68,0.35)`,
            pointerEvents: "none",
          }}
        />
      )}

      {/* SH09: Camera capture flash */}
      {photoFlashOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#FFFFFF",
            opacity: photoFlashOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      {/* SH10: Police red/blue strobe */}
      {shot.beat === "police-platform" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: policeStrobeColor,
            pointerEvents: "none",
          }}
        />
      )}

      <ThreeInteractiveLayer
        beat={shot.beat}
        frame={frame}
        durationFrames={shot.durationFrames}
      />
    </AbsoluteFill>
  );
};

const ZelvaHybridCaptions: React.FC<{ captions: Caption[] }> = ({ captions }) => {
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

export const S05ZelvaHybrid: React.FC<S05ZelvaHybridProps> = ({ episode }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B162C" }}>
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
            <HybridZelvaShot shot={shot} />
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

      <ZelvaHybridCaptions captions={episode.captions} />
    </AbsoluteFill>
  );
};
