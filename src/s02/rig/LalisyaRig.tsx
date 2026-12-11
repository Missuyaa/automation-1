import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { blendPoses, computeCharacterPose } from "./animations";
import {
  LALISYA_COLORS,
  LALISYA_EXPRESSIONS,
  LALISYA_JOINTS,
  LALISYA_PARTS,
  type PartSpec,
} from "./lalisyaRigConfig";
import type { CharacterAction, CharacterExpression, RigPose } from "./types";

export interface LalisyaRigProps {
  /** Ground-contact X position in parent coordinates */
  x?: number;
  /** Ground-contact Y position in parent coordinates (feet touch this Y) */
  y?: number;
  /** Overall character scale */
  scale?: number;
  /** Horizontal flip: 1 = facing front/right, -1 = mirrored */
  facing?: 1 | -1;
  /** Current animation action */
  action?: CharacterAction;
  /** Optional previous action for smooth blending */
  prevAction?: CharacterAction;
  /** Blend progress 0..1 from prevAction to action */
  blend?: number;
  /** Facial expression head */
  expression?: CharacterExpression;
  /** Measured WAV RMS speech energy (0..1) for audio-driven mouth animation */
  speechEnergy?: number;
  /** Whether Lalisya is currently speaking */
  isSpeaking?: boolean;
  /** Look direction (-1 left, 0 center, 1 right) */
  lookX?: number;
  /** Optional prop rendered in Lalisya's right hand */
  heldProp?: React.ReactNode;
  /** Explicit pose override */
  poseOverride?: Partial<RigPose>;
  /** Local frame offset for action transitions */
  actionStartFrame?: number;
}

const PartImage: React.FC<{
  spec: PartSpec;
  zIndex?: number;
  clipBottomPct?: number;
}> = ({ spec, zIndex = 1, clipBottomPct = 0 }) => (
  <Img
    src={staticFile(spec.src)}
    style={{
      position: "absolute",
      left: -spec.pivotX,
      top: -spec.pivotY,
      width: spec.displayWidth,
      height: spec.displayHeight,
      pointerEvents: "none",
      zIndex,
      clipPath: clipBottomPct > 0 ? `inset(0 0 ${clipBottomPct}% 0)` : undefined,
    }}
  />
);

export const LalisyaRig: React.FC<LalisyaRigProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = 1,
  action = "idle",
  prevAction,
  blend = 1,
  expression = "neutral",
  speechEnergy = 0,
  isSpeaking = false,
  lookX = 0,
  heldProp,
  poseOverride,
  actionStartFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - actionStartFrame);

  const targetPose = computeCharacterPose(frame, action, {
    fps,
    localFrame,
    lookX,
    speechEnergy,
    facing,
  });

  let pose: RigPose =
    prevAction && blend < 1
      ? blendPoses(
          computeCharacterPose(frame, prevAction, { fps, localFrame, lookX, speechEnergy, facing }),
          targetPose,
          blend
        )
      : targetPose;

  if (poseOverride) {
    pose = { ...pose, ...poseOverride };
  }

  // Choose expression head: if speaking and energy is high, switch between neutral/talking
  const activeExpression: CharacterExpression =
    isSpeaking && expression === "neutral"
      ? speechEnergy > 0.22
        ? "talking"
        : "neutral"
      : expression;

  const headSpec = LALISYA_EXPRESSIONS[activeExpression];

  // Mouth openness for audio-driven lip-sync overlay (0..1)
  const mouthOpen = isSpeaking ? Math.min(1, speechEnergy * 1.45) : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 0,
        height: 0,
        transform: `scale(${scale * facing}, ${scale})`,
        transformOrigin: "0px 0px",
      }}
    >
      {/* PELVIS / HIP ROOT (origin at ground y=0, hip sits at hipY) */}
      <div
        style={{
          position: "absolute",
          left: pose.hipOffsetX,
          top: LALISYA_JOINTS.hipY + pose.hipOffsetY,
        }}
      >
        {/* Pelvis bridge (prevents thigh-gap during walk/run/sit) */}
        <svg
          width={92}
          height={44}
          viewBox="0 0 92 44"
          style={{
            position: "absolute",
            left: -46,
            top: -14,
            zIndex: 11,
            pointerEvents: "none",
          }}
        >
          <path
            d="M10,8 Q46,2 82,8 L84,32 Q46,40 8,32 Z"
            fill={LALISYA_COLORS.pants}
            stroke={LALISYA_COLORS.outline}
            strokeWidth={2.5}
          />
        </svg>

        {/* LEFT LEG: Hip -> Thigh -> Knee -> Shin/Shoe */}
        <div
          style={{
            position: "absolute",
            left: LALISYA_JOINTS.hipLeftX,
            top: 0,
            transform: `rotate(${pose.thighLeft}deg)`,
            transformOrigin: "0px 0px",
            zIndex: 12,
          }}
        >
          <div style={{ transform: "scaleX(0.92)", transformOrigin: "0px 0px" }}>
            <PartImage spec={LALISYA_PARTS.thighLeft} zIndex={12} clipBottomPct={10} />
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: LALISYA_JOINTS.kneeY,
              transform: `rotate(${pose.shinLeft}deg)`,
              transformOrigin: "0px 0px",
              zIndex: 13,
            }}
          >
            <div style={{ transform: "scaleX(1.06)", transformOrigin: "0px 0px" }}>
              <PartImage spec={LALISYA_PARTS.shinLeft} zIndex={13} />
            </div>
          </div>
        </div>

        {/* RIGHT LEG: Hip -> Thigh -> Knee -> Shin/Shoe */}
        <div
          style={{
            position: "absolute",
            left: LALISYA_JOINTS.hipRightX,
            top: 0,
            transform: `rotate(${pose.thighRight}deg)`,
            transformOrigin: "0px 0px",
            zIndex: 12,
          }}
        >
          <div style={{ transform: "scaleX(0.92)", transformOrigin: "0px 0px" }}>
            <PartImage spec={LALISYA_PARTS.thighRight} zIndex={12} clipBottomPct={10} />
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: LALISYA_JOINTS.kneeY,
              transform: `rotate(${pose.shinRight}deg)`,
              transformOrigin: "0px 0px",
              zIndex: 13,
            }}
          >
            <div style={{ transform: "scaleX(1.06)", transformOrigin: "0px 0px" }}>
              <PartImage spec={LALISYA_PARTS.shinRight} zIndex={13} />
            </div>
          </div>
        </div>

        {/* TORSO */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: LALISYA_JOINTS.torsoY,
            transform: `rotate(${pose.torsoRotate}deg) scaleY(${pose.breathScaleY})`,
            transformOrigin: "0px 0px",
            zIndex: 14,
          }}
        >
          <PartImage spec={LALISYA_PARTS.torso} zIndex={14} />

          {/* LEFT ARM (viewer's left): Shoulder -> UpperArm -> Elbow -> Forearm */}
          <div
            style={{
              position: "absolute",
              left: LALISYA_JOINTS.shoulderLeftX,
              top: LALISYA_JOINTS.shoulderY,
              transform: `rotate(${pose.upperArmLeft}deg)`,
              transformOrigin: "0px 0px",
              zIndex: 16,
            }}
          >
            {/* Shoulder cap */}
            <svg
              width={44}
              height={44}
              viewBox="0 0 44 44"
              style={{ position: "absolute", left: -22, top: -18, zIndex: 16 }}
            >
              <circle cx={22} cy={22} r={17} fill={LALISYA_COLORS.sweater} />
            </svg>
            <PartImage spec={LALISYA_PARTS.upperArmLeft} zIndex={16} clipBottomPct={18} />
            <div
              style={{
                position: "absolute",
                left: LALISYA_JOINTS.elbowLeftX,
                top: LALISYA_JOINTS.elbowY,
                transform: `rotate(${pose.forearmLeft}deg)`,
                transformOrigin: "0px 0px",
                zIndex: 18,
              }}
            >
              <svg width={36} height={36} viewBox="0 0 36 36" style={{ position: "absolute", left: -18, top: -14, zIndex: 19 }}>
                <circle cx={18} cy={18} r={14} fill={LALISYA_COLORS.sweater} />
              </svg>
              <PartImage spec={LALISYA_PARTS.forearmLeft} zIndex={18} />
            </div>
          </div>

          {/* RIGHT ARM (viewer's right): Shoulder -> UpperArm -> Elbow -> Forearm/Hand */}
          <div
            style={{
              position: "absolute",
              left: LALISYA_JOINTS.shoulderRightX,
              top: LALISYA_JOINTS.shoulderY,
              transform: `rotate(${pose.upperArmRight}deg)`,
              transformOrigin: "0px 0px",
              zIndex: 16,
            }}
          >
            {/* Shoulder cap */}
            <svg
              width={44}
              height={44}
              viewBox="0 0 44 44"
              style={{ position: "absolute", left: -22, top: -18, zIndex: 16 }}
            >
              <circle cx={22} cy={22} r={17} fill={LALISYA_COLORS.sweater} />
            </svg>
            <PartImage spec={LALISYA_PARTS.upperArmRight} zIndex={16} clipBottomPct={18} />
            <div
              style={{
                position: "absolute",
                left: LALISYA_JOINTS.elbowRightX,
                top: LALISYA_JOINTS.elbowY,
                transform: `rotate(${pose.forearmRight}deg)`,
                transformOrigin: "0px 0px",
                zIndex: 18,
              }}
            >
              <svg width={36} height={36} viewBox="0 0 36 36" style={{ position: "absolute", left: -18, top: -14, zIndex: 19 }}>
                <circle cx={18} cy={18} r={14} fill={LALISYA_COLORS.sweater} />
              </svg>
              {pose.rightHandVariant === "wave" ? (
                <>
                  <PartImage spec={LALISYA_PARTS.forearmRight} zIndex={18} clipBottomPct={42} />
                  <div style={{ position: "absolute", left: 26, top: 68, zIndex: 19 }}>
                    <PartImage spec={LALISYA_PARTS.handWave} zIndex={19} />
                  </div>
                </>
              ) : pose.rightHandVariant === "point" ? (
                <>
                  <PartImage spec={LALISYA_PARTS.forearmRight} zIndex={18} clipBottomPct={42} />
                  <div style={{ position: "absolute", left: 26, top: 68, zIndex: 19 }}>
                    <PartImage spec={LALISYA_PARTS.handPoint} zIndex={19} />
                  </div>
                </>
              ) : (
                <PartImage spec={LALISYA_PARTS.forearmRight} zIndex={18} />
              )}

              {/* Optional held prop attached to right hand */}
              {heldProp ? (
                <div
                  style={{
                    position: "absolute",
                    left: 38,
                    top: 98,
                    zIndex: 20,
                    pointerEvents: "none",
                  }}
                >
                  {heldProp}
                </div>
              ) : null}
            </div>
          </div>

          {/* NECK CONNECTOR */}
          <svg
            width={44}
            height={44}
            viewBox="0 0 44 44"
            style={{
              position: "absolute",
              left: -22,
              top: LALISYA_JOINTS.neckY - 22,
              zIndex: 22,
              pointerEvents: "none",
            }}
          >
            <rect
              x={10}
              y={4}
              width={24}
              height={34}
              rx={10}
              fill={LALISYA_COLORS.skin}
              stroke={LALISYA_COLORS.outline}
              strokeWidth={2.5}
            />
            <path d="M11,14 Q22,22 33,14" fill={LALISYA_COLORS.skinShadow} opacity={0.55} />
          </svg>

          {/* HEAD + FACIAL OVERLAYS */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: LALISYA_JOINTS.headY + pose.headOffsetY,
              transform: `rotate(${pose.headRotate + pose.hairSway * 0.25}deg) translateX(${
                pose.lookX * 4
              }px)`,
              transformOrigin: "0px 0px",
              zIndex: 25,
            }}
          >
            <PartImage spec={headSpec} zIndex={25} />

            {/* Calibrated Eyelid Blink Overlay */}
            {pose.blink > 0.05 ? (
              <svg
                width={120}
                height={42}
                viewBox="0 0 120 42"
                style={{
                  position: "absolute",
                  left: -60,
                  top: -92,
                  zIndex: 26,
                  pointerEvents: "none",
                }}
              >
                {/* Left eye lid */}
                <ellipse
                  cx={32}
                  cy={20}
                  rx={16}
                  ry={15 * pose.blink}
                  fill={LALISYA_COLORS.skin}
                />
                <path
                  d={`M16,20 Q32,${20 + 8 * pose.blink} 48,20`}
                  fill="none"
                  stroke={LALISYA_COLORS.outline}
                  strokeWidth={2.6}
                  strokeLinecap="round"
                />
                {/* Right eye lid */}
                <ellipse
                  cx={88}
                  cy={20}
                  rx={16}
                  ry={15 * pose.blink}
                  fill={LALISYA_COLORS.skin}
                />
                <path
                  d={`M72,20 Q88,${20 + 8 * pose.blink} 104,20`}
                  fill="none"
                  stroke={LALISYA_COLORS.outline}
                  strokeWidth={2.6}
                  strokeLinecap="round"
                />
              </svg>
            ) : null}

            {/* Audio-Energy-Driven Mouth Overlay when speaking on neutral/happy */}
            {isSpeaking && mouthOpen > 0.14 && activeExpression === "neutral" ? (
              <svg
                width={38}
                height={26}
                viewBox="0 0 38 26"
                style={{
                  position: "absolute",
                  left: -19,
                  top: -42,
                  zIndex: 27,
                  pointerEvents: "none",
                }}
              >
                <ellipse
                  cx={19}
                  cy={12}
                  rx={7 + mouthOpen * 4}
                  ry={2 + mouthOpen * 6}
                  fill={LALISYA_COLORS.mouthInner}
                  stroke={LALISYA_COLORS.outline}
                  strokeWidth={1.8}
                />
                {mouthOpen > 0.45 ? (
                  <ellipse cx={19} cy={15} rx={5} ry={2.5} fill={LALISYA_COLORS.tongue} />
                ) : null}
              </svg>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
