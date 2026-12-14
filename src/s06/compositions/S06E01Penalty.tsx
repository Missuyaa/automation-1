import React, { useEffect, useMemo, useRef } from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { SnappyCaptions } from "../components/SnappyCaptions";
import type { S06EpisodeData, S06ShotData } from "../types";
import { createPenaltyWorld, type PenaltyWorld } from "../three/PenaltyWorld";
import {
  poseKeeper2D,
  poseKicker2D,
  setCamera,
  updateBallForSim,
} from "../three/poseHelpers";

export type S06E01PenaltyProps = {
  episode: S06EpisodeData;
};

const PovBlueGloves: React.FC<{ offsetY?: number }> = ({ offsetY = 0 }) => (
  <svg
    width={1080}
    height={1920}
    viewBox="0 0 1080 1920"
    style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 35 }}
  >
    <g transform={`translate(0, ${offsetY})`}>
      {/* Left blue goalkeeper glove */}
      <g transform="translate(165, 1735) rotate(18)">
        <rect x={-78} y={-95} width={156} height={195} rx={52} fill="#1D4ED8" stroke="#0F172A" strokeWidth={10} />
        <path d="M 65 -20 L 114 -52 C 132 -62 142 -35 124 -16 L 74 22" fill="#1D4ED8" stroke="#0F172A" strokeWidth={9} />
        <rect x={-58} y={62} width={116} height={38} rx={12} fill="#FACC15" stroke="#0F172A" strokeWidth={8} />
      </g>
      {/* Right blue goalkeeper glove */}
      <g transform="translate(915, 1735) rotate(-18)">
        <rect x={-78} y={-95} width={156} height={195} rx={52} fill="#1D4ED8" stroke="#0F172A" strokeWidth={10} />
        <path d="M -65 -20 L -114 -52 C -132 -62 -142 -35 -124 -16 L -74 22" fill="#1D4ED8" stroke="#0F172A" strokeWidth={9} />
        <rect x={-58} y={62} width={116} height={38} rx={12} fill="#FACC15" stroke="#0F172A" strokeWidth={8} />
      </g>
    </g>
  </svg>
);

const HudPill: React.FC<{
  text: string;
  top?: number;
  left?: number;
  right?: number;
  bg?: string;
  color?: string;
  fontSize?: number;
}> = ({
  text,
  top,
  left,
  right,
  bg = "#0F172A",
  color = "#FACC15",
  fontSize = 36,
}) => (
  <div
    style={{
      position: "absolute",
      top,
      left,
      right,
      display: "flex",
      justifyContent: left === undefined && right === undefined ? "center" : undefined,
      zIndex: 45,
      pointerEvents: "none",
    }}
  >
    <div
      style={{
        backgroundColor: bg,
        color,
        fontFamily: "sans-serif",
        fontWeight: 900,
        fontSize,
        letterSpacing: 1.1,
        padding: "12px 24px",
        borderRadius: 16,
        border: "3px solid #FFFFFF",
        boxShadow: "0 8px 20px rgba(0,0,0,0.45)",
      }}
    >
      {text}
    </div>
  </div>
);

function renderShotToWorld(world: PenaltyWorld, shot: S06ShotData, f: number) {
  const dur = shot.durationFrames;
  world.keeper.group.visible = true;
  world.kicker.group.visible = true;
  world.plantRing.visible = false;
  world.rulerGroup.visible = false;
  world.ball.visible = true;
  world.ballShadow.visible = true;

  switch (shot.id) {
    case "SH01": {
      const simF = interpolate(f, [0, dur], [8, 19], { extrapolateRight: "clamp" });
      const panX = interpolate(f, [0, dur], [-0.4, -1.35], { extrapolateRight: "clamp" });
      setCamera(world.camera, [4.8, 1.08, 4.4], [panX, 0.72, -0.25], 45);
      poseKicker2D(world, simF);
      updateBallForSim(world, simF, false);
      const diveT = interpolate(simF, [8, 19], [0.45, 0.92], { extrapolateRight: "clamp" });
      poseKeeper2D(world, diveT, 0, "focused", 0.4, 0);
      break;
    }

    case "SH02": {
      const simF = interpolate(f, [0, dur], [16, 22], { extrapolateRight: "clamp" });
      setCamera(world.camera, [2.8, 0.92, 3.2], [-2.1, 0.62, -0.55], 42);
      poseKicker2D(world, 16);
      updateBallForSim(world, simF, false);
      const gloveClose = interpolate(f, [0, 12], [0.2, 1.0], { extrapolateRight: "clamp" });
      poseKeeper2D(world, 0.94, gloveClose, "shocked", -0.85, -0.15);
      break;
    }

    case "SH03": {
      const cutF = Math.round(dur * 0.48);
      if (f < cutF) {
        const relaxF = interpolate(f, [0, cutF], [21, 18], { extrapolateRight: "clamp" });
        setCamera(world.camera, [5.2, 1.25, 4.8], [-1.2, 0.7, -0.3], 46);
        poseKicker2D(world, 18);
        updateBallForSim(world, relaxF, false);
        poseKeeper2D(world, 0.92, 1.0, "curious", -0.6, 0);
      } else {
        setCamera(world.camera, [2.8, 0.85, 13.4], [0, 0.45, 7.5], 44);
        poseKicker2D(world, -18);
        updateBallForSim(world, -18, false);
        poseKeeper2D(world, 0, 0, "focused", 0, 0);
      }
      break;
    }

    case "SH04": {
      const camShiftZ = interpolate(f, [0, dur], [4.2, 4.7], { extrapolateRight: "clamp" });
      setCamera(world.camera, [3.4, 1.25, camShiftZ], [-0.25, 0.85, 1.2], 46);
      poseKicker2D(world, -16);
      updateBallForSim(world, -16, false);

      const riseT = interpolate(f, [0, dur * 0.55], [0.45, 0], { extrapolateRight: "clamp" });
      const brushT = Math.sin(
        interpolate(f, [dur * 0.25, dur * 0.75], [0, Math.PI], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      );
      poseKeeper2D(world, riseT, 0, "curious", 0, 0, {
        brushKnee: brushT,
        headTurn: brushT * 0.4,
      });
      break;
    }

    case "SH05": {
      const simF = interpolate(f, [0, dur], [-18, -5], { extrapolateRight: "clamp" });
      const dipY = interpolate(f, [0, dur], [1.48, 1.24], { extrapolateRight: "clamp" });
      setCamera(world.camera, [0, dipY, 0.35], [0, 0.78, 11], 46);
      world.keeper.group.visible = false;
      poseKicker2D(world, simF, 1);
      updateBallForSim(world, simF, false);
      break;
    }

    case "SH06": {
      const simF = interpolate(f, [0, dur], [-6, -4.5], { extrapolateRight: "clamp" });
      setCamera(world.camera, [-1.15, 0.28, 10.45], [-0.08, 0.22, 11.08], 34);
      world.keeper.group.visible = false;
      world.plantRing.visible = true;
      world.plantRing.scale.setScalar(1 + Math.sin(f * 0.25) * 0.08);
      poseKicker2D(world, simF, -1);
      updateBallForSim(world, simF, false);
      break;
    }

    case "SH07": {
      // Side view with goal on screen-left: full kicker in frame, facingDir = -1 so he faces & kicks LEFT toward goal!
      const simF = interpolate(f, [0, dur], [-14, 4.5], { extrapolateRight: "clamp" });
      setCamera(world.camera, [-4.3, 0.88, 11.4], [0, 0.58, 10.55], 44);
      world.keeper.group.visible = false;
      world.plantRing.visible = true;
      poseKicker2D(world, simF, -1);
      updateBallForSim(world, simF, false);
      break;
    }

    case "SH08": {
      setCamera(world.camera, [12.5, 4.6, 5.5], [-0.5, 0.7, 5.5], 50);
      world.rulerGroup.visible = true;
      const rulerFill = interpolate(f, [4, 26], [0.02, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      world.rulerBar.scale.z = rulerFill;
      world.rulerBar.position.z = 11 - 5.5 * rulerFill;

      const kickStartF = 32;
      const simF =
        f < kickStartF
          ? -5
          : interpolate(f, [kickStartF, kickStartF + 15], [0, 15], { extrapolateRight: "clamp" });
      poseKicker2D(world, simF);
      updateBallForSim(world, simF, false);
      poseKeeper2D(world, 0, 0, "focused");
      break;
    }

    case "SH09": {
      const simF = interpolate(f, [0, dur], [-2, 22], { extrapolateRight: "clamp" });
      setCamera(world.camera, [4.8, 1.08, 4.4], [-0.95, 0.72, -0.25], 45);
      poseKicker2D(world, simF);
      updateBallForSim(world, simF, false);
      const lateDive = interpolate(simF, [4, 21], [0, 0.94], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const gloveClose = interpolate(simF, [19, 22], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      poseKeeper2D(world, lateDive, gloveClose, "shocked");
      break;
    }

    case "SH10": {
      const cutF = Math.round(dur * 0.42);
      if (f < cutF) {
        const simF = interpolate(f, [0, cutF], [-7, -4], { extrapolateRight: "clamp" });
        setCamera(world.camera, [-1.15, 0.28, 10.45], [-0.08, 0.22, 11.08], 34);
        world.keeper.group.visible = false;
        world.plantRing.visible = true;
        poseKicker2D(world, simF);
        updateBallForSim(world, simF, false);
      } else {
        const simF = interpolate(f, [cutF, dur], [-4, 4], { extrapolateRight: "clamp" });
        setCamera(world.camera, [2.6, 0.72, 2.5], [-0.55, 0.55, 0.1], 42);
        poseKicker2D(world, simF);
        updateBallForSim(world, simF, false);
        const earlyPush = interpolate(simF, [-4, 4], [0.08, 0.48], { extrapolateRight: "clamp" });
        poseKeeper2D(world, earlyPush, 0, "focused", 0.3, 0);
      }
      break;
    }

    case "SH11": {
      // Ball flies toward keeper's reaching gloves!
      const simF = interpolate(f, [0, dur], [0, 12.5], { extrapolateRight: "clamp" });
      const panX = interpolate(f, [0, dur], [-0.4, -1.2], { extrapolateRight: "clamp" });
      setCamera(world.camera, [4.8, 1.08, 4.4], [panX, 0.72, -0.25], 45);
      poseKicker2D(world, simF);
      updateBallForSim(world, simF, true);
      const earlyDive = interpolate(simF, [-5, 12.5], [0, 0.96], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      poseKeeper2D(world, earlyDive, 0, "focused", 0.5, 0, { catching: true });
      break;
    }

    case "SH12": {
      // Ball arrives into both blue gloves and stays CAUGHT & held in front of goal line!
      const simF = interpolate(f, [0, dur * 0.35], [12.5, 16], { extrapolateRight: "clamp" });
      setCamera(world.camera, [4.6, 1.08, 4.2], [-1.75, 0.75, 0.2], 44);
      poseKicker2D(world, simF);
      updateBallForSim(world, simF, true);
      const gloveSnap = interpolate(f, [8, 22], [0.1, 1.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      poseKeeper2D(world, 1.0, gloveSnap, "relieved", 0, 0, { catching: true });
      break;
    }
  }
}

export const S06E01Penalty: React.FC<S06E01PenaltyProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const containerRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<PenaltyWorld | null>(null);

  const activeShot = useMemo(() => {
    return (
      episode.shots.find((s) => frame >= s.startFrame && frame < s.endFrameExclusive) ??
      episode.shots[episode.shots.length - 1]
    );
  }, [episode.shots, frame]);

  const localFrame = Math.max(0, frame - activeShot.startFrame);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const world = createPenaltyWorld(1080, 1920);
    worldRef.current = world;
    world.renderer.domElement.style.width = "100%";
    world.renderer.domElement.style.height = "100%";
    world.renderer.domElement.style.display = "block";
    container.innerHTML = "";
    container.appendChild(world.renderer.domElement);

    return () => {
      world.dispose();
      worldRef.current = null;
    };
  }, []);

  useEffect(() => {
    const world = worldRef.current;
    if (!world || !activeShot) return;
    renderShotToWorld(world, activeShot, localFrame);
    world.render();
  }, [activeShot, localFrame]);

  const stopwatchSec =
    activeShot.id === "SH08"
      ? interpolate(localFrame, [32, 47], [0, 0.5], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
          .toFixed(2)
          .replace(".", ",")
      : "0,00";

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      {/* 3D Three.js + 2D-Card Canvas */}
      <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />

      {/* Master pre-mixed audio (VO Nina + SFX + BGM) */}
      <Audio src={staticFile("assets/audio/s06e01_master.wav")} volume={1} />

      {/* Goalkeeper POV gloves in SH05 */}
      {activeShot.id === "SH05" && (
        <PovBlueGloves
          offsetY={interpolate(localFrame, [0, activeShot.durationFrames], [0, 42], {
            extrapolateRight: "clamp",
          })}
        />
      )}

      {/* Minimal, storyboard-aligned HUD overlays */}
      {activeShot.id === "SH06" && (
        <HudPill text="Kaki tumpu" top={220} bg="#0F172A" color="#FACC15" fontSize={40} />
      )}

      {activeShot.id === "SH08" && (
        <>
          <HudPill text={`⏱ ${stopwatchSec} detik`} top={210} bg="#DC2626" color="#FFFFFF" fontSize={48} />
          <HudPill text="11 meter" top={315} bg="#0F172A" color="#FACC15" fontSize={36} />
        </>
      )}

      {/* Word-highlighted lower-middle captions */}
      <SnappyCaptions captions={episode.captions} bottom={290} />
    </AbsoluteFill>
  );
};
