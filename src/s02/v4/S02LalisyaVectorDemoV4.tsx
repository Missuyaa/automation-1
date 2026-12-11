import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { LocomotionState, ViewDirection } from "../mesh/locomotionController";
import { clamp, smoothstep } from "../mesh/math2d";
import { LalisyaVectorV4 } from "./LalisyaVectorV4";
import type { V4HandPose } from "./VectorHandsV4";
import type { V4Expression } from "./v4Palette";

const STRIDE_FULL_CYCLE_PX = 420;

export const S02LalisyaVectorDemoV4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const groundY = 1480;
  const startX = 280;
  const rightX = 800;
  const centerX = 540;

  let worldX = centerX;
  let view: ViewDirection = "front";
  let state: LocomotionState = "idle";
  let expression: V4Expression = "neutral";
  let walkPhase = 0;
  let walkAmp = 0;
  let localFrame = frame;
  let lookX = 0;
  let isSpeaking = false;
  let speechEnergy = 0;
  let rightHandPose: V4HandPose | undefined;
  let camZoom = 1.0;
  let camPanY = 0;
  let title = "0–3s: Natural Idle & Facial Close-Up";
  let showTargetBall = false;

  if (sec < 3) {
    // 0-3s: Idle & facial close-up (blinking & smiling)
    worldX = centerX;
    view = "front";
    state = "idle";
    expression = sec < 1.2 ? "neutral" : "happy";
    camZoom = interpolate(sec, [0, 0.7, 2.5, 3], [1.25, 1.55, 1.55, 1.2], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    camPanY = interpolate(camZoom, [1, 1.55], [0, 215], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    title = "0–3s: Natural Idle, Blinking & Smiling";
  } else if (sec < 6) {
    // 3-6s: Waving with hand clearly visible in front of hair/head
    worldX = centerX;
    view = "front";
    state = "wave";
    rightHandPose = "wave";
    localFrame = frame - 3 * fps;
    camZoom = 1.18;
    camPanY = 75;
    const sub = sec - 3;
    expression = sub < 1.0 ? "happy" : sub < 2.0 ? "curious" : "excited";
    lookX = sub < 1.0 ? 0 : sub < 2.0 ? -0.4 : 0.4;
    title = "3–6s: Waving (Hand Layered In Front) & Expressions";
  } else if (sec < 8) {
    // 6-8s: Pointing in front of the body
    worldX = centerX - 90;
    view = "front";
    state = "pointing";
    rightHandPose = "point";
    expression = "curious";
    lookX = 0.65;
    showTargetBall = true;
    localFrame = frame - 6 * fps;
    title = "6–8s: Pointing In Front of Body";
  } else if (sec < 9) {
    // 8-9s: Turn right
    const p = sec - 8;
    worldX = interpolate(p, [0, 1], [centerX - 90, startX], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    view = p < 0.45 ? "three-quarter-right" : "profile-right";
    state = "turn-right";
    localFrame = frame - 8 * fps;
    title = "8–9s: Turn Right";
  } else if (sec < 13) {
    // 9-13s: Walk right
    const walkT = sec - 9;
    const dx = interpolate(walkT, [0, 4], [0, rightX - startX], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    worldX = startX + dx;
    walkPhase = (dx / STRIDE_FULL_CYCLE_PX) % 1;
    walkAmp = smoothstep(0, 0.3, walkT);
    view = "profile-right";
    state = walkT < 0.3 ? "walk-start" : "walk-loop";
    localFrame = frame - 9 * fps;
    title = "9–13s: Right-Facing Walk (2-Bone IK + Foot Lock)";
  } else if (sec < 14) {
    // 13-14s: Stop & turn left
    const p = sec - 13;
    worldX = rightX;
    if (p < 0.4) {
      view = "three-quarter-right";
      state = "walk-stop";
      walkAmp = clamp(1 - p * 3, 0, 1);
    } else {
      view = p < 0.7 ? "front" : "profile-left";
      state = "turn-left";
    }
    localFrame = frame - 13 * fps;
    title = "13–14s: Stop & Turn Left";
  } else if (sec < 18) {
    // 14-18s: Walk left
    const walkT = sec - 14;
    const dx = interpolate(walkT, [0, 4], [0, rightX - startX], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    worldX = rightX - dx;
    walkPhase = (dx / STRIDE_FULL_CYCLE_PX) % 1;
    walkAmp = smoothstep(0, 0.3, walkT);
    view = "profile-left";
    state = walkT < 0.3 ? "walk-start" : "walk-loop";
    localFrame = frame - 14 * fps;
    title = "14–18s: Left-Facing Walk (Hairclip Preserved)";
  } else if (sec < 19) {
    // 18-19s: Turn to face camera
    const p = sec - 18;
    worldX = interpolate(p, [0, 1], [startX, centerX], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    view = p < 0.35 ? "profile-left" : p < 0.7 ? "three-quarter-left" : "front";
    state = "facing-camera";
    localFrame = frame - 18 * fps;
    title = "18–19s: Turn & Face Camera";
  } else if (sec < 22) {
    // 19-22s: Hold smartphone naturally
    worldX = centerX;
    view = "front";
    state = "holding-smartphone";
    rightHandPose = "hold-smartphone";
    expression = "thinking";
    lookX = 0.35;
    camZoom = 1.18;
    camPanY = 75;
    localFrame = frame - 19 * fps;
    title = "19–22s: Holding a Smartphone";
  } else {
    // 22-25s: Talking with ArboTTS Nina narration
    worldX = centerX;
    view = "front";
    state = "talking";
    expression = "talking";
    camZoom = 1.28;
    camPanY = 125;
    const speakT = sec - 22;
    speechEnergy = speakT < 2.8 ? 0.28 + 0.54 * Math.abs(Math.sin(speakT * 11.5)) : 0;
    isSpeaking = speechEnergy > 0.08;
    localFrame = frame - 22 * fps;
    title = "22–25s: Talking with ArboTTS Nina Narration";
  }

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #CFEAFF 0%, #FFF7EA 77%, #DFCCA9 77%, #C8B188 100%)",
        fontFamily: "sans-serif",
      }}
    >
      {/* Top Banner */}
      <div
        style={{
          position: "absolute",
          top: 84,
          left: 56,
          right: 56,
          padding: "20px 28px",
          borderRadius: 24,
          backgroundColor: "rgba(255, 253, 248, 0.94)",
          border: "3px solid #2B1B17",
          boxShadow: "0 12px 26px rgba(43,27,23,0.12)",
          zIndex: 20,
        }}
      >
        <div style={{ fontSize: 25, fontWeight: 800, color: "#0F5BB5" }}>
          S02-LalisyaVectorDemo-V4 — High-Fidelity Procedural Vector
        </div>
        <div style={{ fontSize: 30, fontWeight: 700, color: "#2B1B17", marginTop: 6 }}>
          {title}
        </div>
      </div>

      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{
          transform: `scale(${camZoom}) translateY(${camPanY}px)`,
          transformOrigin: "540px 1080px",
        }}
      >
        <line x1={60} y1={groundY} x2={1020} y2={groundY} stroke="rgba(43, 27, 23, 0.25)" strokeWidth={4} />

        {showTargetBall ? (
          <g transform={`translate(780, ${groundY - 220})`}>
            <circle cx={0} cy={0} r={46} fill="#F5B935" stroke="#2B1B17" strokeWidth={4} />
            <circle cx={-14} cy={-14} r={12} fill="#FFF4B8" opacity={0.85} />
          </g>
        ) : null}

        <LalisyaVectorV4
          worldX={worldX}
          worldY={groundY}
          scale={1.25}
          view={view}
          state={state}
          expression={expression}
          walkPhase={walkPhase}
          walkAmp={walkAmp}
          localFrame={localFrame}
          lookX={lookX}
          speechEnergy={speechEnergy}
          isSpeaking={isSpeaking}
          rightHandPose={rightHandPose}
          hairSwayDeg={Math.sin((frame / fps) * 2.5) * 2.2}
        />
      </svg>

      <Sequence from={22 * fps} durationInFrames={3 * fps}>
        <Audio src={staticFile("assets/audio/voiceover/s02-vector-demo.wav")} volume={1.0} />
      </Sequence>
    </AbsoluteFill>
  );
};
