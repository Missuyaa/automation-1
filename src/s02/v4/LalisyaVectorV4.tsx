import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  solveLalisyaMeshFrame,
  type LocomotionState,
  type ViewDirection,
} from "../mesh/locomotionController";
import {
  buildContinuousLimbPath,
  buildJointCreasePath,
  normalize,
  perp,
} from "../vector/vectorLimbGeometry";
import { VectorHandV4, type V4HandPose } from "./VectorHandsV4";
import { VectorHeadV4, VectorRearHairV4 } from "./VectorHeadV4";
import { VectorShoeV4 } from "./VectorShoesV4";
import { V4_PALETTE, type V4Expression } from "./v4Palette";

export interface LalisyaVectorV4Props {
  worldX: number;
  worldY: number;
  scale?: number;
  view: ViewDirection;
  state: LocomotionState;
  expression?: V4Expression;
  walkPhase?: number;
  walkAmp?: number;
  localFrame?: number;
  lookX?: number;
  lookY?: number;
  speechEnergy?: number;
  isSpeaking?: boolean;
  leftHandPose?: V4HandPose;
  rightHandPose?: V4HandPose;
  hairSwayDeg?: number;
}

const C = V4_PALETTE;

export const LalisyaVectorV4: React.FC<LalisyaVectorV4Props> = ({
  worldX,
  worldY,
  scale = 1,
  view,
  state,
  expression = "neutral",
  walkPhase = 0,
  walkAmp = 0,
  localFrame,
  lookX = 0,
  lookY = 0,
  speechEnergy = 0,
  isSpeaking = false,
  leftHandPose,
  rightHandPose,
  hairSwayDeg = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Map V4Expression to solver's base expression for posture/eye cues
  const baseExpr =
    expression === "curious" || expression === "excited"
      ? "happy"
      : expression === "concerned"
        ? "confused"
        : expression === "laughing"
          ? "happy"
          : expression;

  const frameState = useMemo(
    () =>
      solveLalisyaMeshFrame({
        frame,
        fps,
        worldX: 0,
        worldY: 0,
        view,
        state,
        expression: baseExpr,
        walkPhase,
        walkAmp,
        localFrame,
        lookX,
        speechEnergy,
        isSpeaking,
      }),
    [frame, fps, view, state, baseExpr, walkPhase, walkAmp, localFrame, lookX, speechEnergy, isSpeaking]
  );

  const wp = frameState.skeleton.worldPositions;
  const wm = frameState.skeleton.worldMats;

  const isProfile = view === "profile-right" || view === "profile-left";
  const isSide = isProfile || view === "three-quarter-right" || view === "three-quarter-left";
  const isRightFacing = view === "profile-right" || view === "three-quarter-right";
  const isLeftFacing = view === "profile-left" || view === "three-quarter-left";

  const resolvedRightHand: V4HandPose =
    rightHandPose ??
    (state === "pointing"
      ? "point"
      : state === "wave"
        ? "wave"
        : state === "holding-smartphone"
          ? "hold-smartphone"
          : state === "talking"
            ? "open-palm"
            : "relaxed");
  const resolvedLeftHand: V4HandPose =
    leftHandPose ?? (state === "talking" ? "open-palm" : "relaxed");

  const armR = isProfile ? 15.5 : 17.5;
  const legR = isProfile ? 19.5 : 22;

  const renderArm = (side: "L" | "R") => {
    const sh = wp[side === "L" ? "shoulderL" : "shoulderR"];
    const el = wp[side === "L" ? "forearmL" : "forearmR"];
    const wr = wp[side === "L" ? "handL" : "handR"];
    const fMat = wm[side === "L" ? "forearmL" : "forearmR"];
    const fAngle = Math.atan2(fMat[1], fMat[0]);

    // Natural tapered sleeve (wider at upper arm, slightly slimmer at wrist)
    const sleevePath = buildContinuousLimbPath(sh, el, wr, armR * 1.02, armR * 0.92, armR * 0.78);
    const creasePath = buildJointCreasePath(sh, el, wr, armR * 0.92);
    const dir = normalize({ x: wr.x - el.x, y: wr.y - el.y });
    const n = perp(dir);
    const cuffLen = 13;
    const cW = armR * 0.82;
    const c1 = { x: wr.x - dir.x * cuffLen + n.x * cW, y: wr.y - dir.y * cuffLen + n.y * cW };
    const c2 = { x: wr.x - dir.x * cuffLen - n.x * cW, y: wr.y - dir.y * cuffLen - n.y * cW };
    const c3 = { x: wr.x - n.x * (cW * 0.96), y: wr.y - n.y * (cW * 0.96) };
    const c4 = { x: wr.x + n.x * (cW * 0.96), y: wr.y + n.y * (cW * 0.96) };

    return (
      <g key={`arm-${side}`}>
        <path d={sleevePath} fill={C.sweater} stroke={C.outline} strokeWidth={2.9} strokeLinejoin="round" />
        {creasePath ? <path d={creasePath} fill="none" stroke={C.sweaterDark} strokeWidth={2.3} strokeLinecap="round" /> : null}
        {/* Ribbed cuff */}
        <polygon
          points={`${c1.x},${c1.y} ${c2.x},${c2.y} ${c3.x},${c3.y} ${c4.x},${c4.y}`}
          fill={C.sweaterDark}
          stroke={C.outline}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        <VectorHandV4
          pose={side === "R" ? resolvedRightHand : resolvedLeftHand}
          side={side}
          x={wr.x}
          y={wr.y}
          angleRad={fAngle}
        />
      </g>
    );
  };

  const renderLeg = (side: "L" | "R") => {
    const hip = wp[side === "L" ? "hipL" : "hipR"];
    const knee = wp[side === "L" ? "shinL" : "shinR"];
    const ankle = wp[side === "L" ? "footL" : "footR"];
    const fMat = wm[side === "L" ? "footL" : "footR"];
    const tMat = wm[side === "L" ? "toeL" : "toeR"];
    const footAngle = Math.atan2(fMat[1], fMat[0]);
    const toeAngle = Math.atan2(tMat[1], tMat[0]) - footAngle;

    const legPath = buildContinuousLimbPath(hip, knee, ankle, legR * 1.12, legR * 0.95, legR * 0.85);
    const creasePath = buildJointCreasePath(hip, knee, ankle, legR * 0.95);

    return (
      <g key={`leg-${side}`}>
        <VectorShoeV4
          view={view}
          x={ankle.x}
          y={ankle.y}
          angleRad={footAngle}
          toeAngleRad={toeAngle}
        />
        <path d={legPath} fill={C.pants} stroke={C.outline} strokeWidth={2.9} strokeLinejoin="round" />
        {creasePath ? <path d={creasePath} fill="none" stroke={C.pantsDark} strokeWidth={2.3} strokeLinecap="round" /> : null}
      </g>
    );
  };

  const renderTorso = () => {
    const pel = wp.pelvis;
    const ch = wp.chest;
    const chMat = wm.chest;
    const chAngle = Math.atan2(chMat[1], chMat[0]);

    // Organic sweater silhouette with sloped shoulders, subtle waist taper, and relaxed hem
    const wNeck = isProfile ? 14 : 20;
    const wSh = isProfile ? 26 : isSide ? 38 : 48;
    const wWaist = isProfile ? 28 : isSide ? 37 : 44;
    const wHem = isProfile ? 32 : isSide ? 42 : 50;

    const mx = (pel.x + ch.x) / 2;
    const my = (pel.y + ch.y) / 2;

    return (
      <g key="torso" transform={`translate(${mx}, ${my}) rotate(${(chAngle * 180) / Math.PI})`}>
        {/* Organic Sweater Body */}
        <path
          d={`M${-wNeck},-76 C${-wSh * 0.72},-74 ${-wSh},-66 ${-wSh},-52 C${-wSh - 2},-22 ${-wWaist},14 ${-wHem},58 C${-wHem * 0.5},68 ${wHem * 0.5},68 ${wHem},58 C${wWaist},14 ${wSh + 2},-22 ${wSh},-52 C${wSh},-66 ${wSh * 0.72},-74 ${wNeck},-76 Z`}
          fill={C.sweater}
          stroke={C.outline}
          strokeWidth={3.1}
          strokeLinejoin="round"
        />
        {/* Soft cel-shaded right shadow */}
        <path
          d={`M${wSh * 0.38},-70 C${wSh * 0.75},-64 ${wSh},-58 ${wSh},-50 C${wSh + 1},-22 ${wWaist},14 ${wHem},58 C${wHem * 0.55},64 ${wHem * 0.35},64 ${wHem * 0.35},64 C${wWaist * 0.55},18 ${wSh * 0.55},-22 ${wSh * 0.38},-70 Z`}
          fill={C.sweaterDark}
          opacity={0.42}
        />
        {/* Subtle upper chest highlight */}
        <path
          d={`M${-wSh * 0.45},-48 Q${-wSh * 0.1},-56 ${wSh * 0.2},-46`}
          fill="none"
          stroke={C.sweaterLight}
          strokeWidth={4}
          opacity={0.45}
          strokeLinecap="round"
        />
        {/* Fabric fold curves */}
        <path d={`M${-wWaist * 0.52},24 Q0,35 ${wWaist * 0.48},22`} fill="none" stroke={C.sweaterDark} strokeWidth={2.4} strokeLinecap="round" />
        <path d={`M${-wWaist * 0.3},38 Q0,44 ${wWaist * 0.25},37`} fill="none" stroke={C.sweaterDark} strokeWidth={2} strokeLinecap="round" />

        {/* Ribbed Waistband */}
        <path
          d={`M${-wHem},48 Q0,57 ${wHem},48 L${wHem},62 Q0,71 ${-wHem},62 Z`}
          fill={C.sweaterDark}
          stroke={C.outline}
          strokeWidth={2.7}
        />
        {[-0.6, -0.3, 0, 0.3, 0.6].map((k, i) => (
          <line
            key={i}
            x1={wHem * k}
            y1={51}
            x2={wHem * k}
            y2={64}
            stroke={C.sweaterDeep}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        ))}

        {/* Ribbed Crewneck Collar */}
        <path
          d={`M${-wNeck},-76 Q0,${view === "back" ? -64 : -55} ${wNeck},-76 Q0,-84 ${-wNeck},-76 Z`}
          fill={C.sweaterDark}
          stroke={C.outline}
          strokeWidth={2.5}
        />
      </g>
    );
  };

  const headMat = wm.head;
  const headAngle = Math.atan2(headMat[1], headMat[0]);
  const headX = wp.chest.x;
  const headY = wp.chest.y - 18;

  // Pose-aware Dynamic Depth Ordering!
  const gestureFrontArm =
    state === "wave" || state === "pointing" || state === "holding-smartphone";

  const farArm = isRightFacing ? "armL" : isLeftFacing ? "armR" : "armL";
  const nearArm = isRightFacing ? "armR" : isLeftFacing ? "armL" : "armR";
  const farLeg = isRightFacing ? "legL" : isLeftFacing ? "legR" : "legL";
  const nearLeg = isRightFacing ? "legR" : isLeftFacing ? "legL" : "legR";

  return (
    <g transform={`translate(${worldX}, ${worldY}) scale(${scale})`}>
      {/* Ground contact shadow */}
      <ellipse cx={0} cy={-2} rx={68} ry={12} fill="rgba(43, 27, 23, 0.18)" />

      {/* 1. Rear hair volume (behind neck/torso/waving arm) */}
      <VectorRearHairV4
        view={view}
        x={headX}
        y={headY}
        angleRad={headAngle}
        hairSwayDeg={hairSwayDeg}
      />

      {/* 2. Far-side leg & arm */}
      {renderLeg(farLeg === "legL" ? "L" : "R")}
      {view === "front" && !gestureFrontArm ? renderArm("L") : null}
      {isSide ? renderArm(farArm === "armL" ? "L" : "R") : null}

      {/* 3. Near-side leg & Torso */}
      {renderLeg(nearLeg === "legL" ? "L" : "R")}
      {renderTorso()}

      {/* 4. When NOT gesturing in front of head, draw head then front/side arms */}
      {!gestureFrontArm ? (
        <>
          <VectorHeadV4
            view={view}
            expression={expression}
            blink={frameState.blink}
            lookX={lookX}
            lookY={lookY}
            speechEnergy={speechEnergy}
            isSpeaking={isSpeaking}
            x={headX}
            y={headY}
            angleRad={headAngle}
            hairSwayDeg={hairSwayDeg}
          />
          {view === "front" || view === "back" ? (
            <>
              {renderArm("L")}
              {renderArm("R")}
            </>
          ) : (
            renderArm(nearArm === "armL" ? "L" : "R")
          )}
        </>
      ) : (
        /* 5. When waving, pointing, or holding smartphone: Head first, then active arm IN FRONT so hand/fingers are never behind head! */
        <>
          {view === "front" ? renderArm("L") : null}
          <VectorHeadV4
            view={view}
            expression={expression}
            blink={frameState.blink}
            lookX={lookX}
            lookY={lookY}
            speechEnergy={speechEnergy}
            isSpeaking={isSpeaking}
            x={headX}
            y={headY}
            angleRad={headAngle}
            hairSwayDeg={hairSwayDeg}
          />
          {renderArm("R")}
        </>
      )}
    </g>
  );
};
