import React from "react";
import { BackHair, FrontHair, HairClip, HairDetails } from "./ChibiHair";
import { ChibiHand, type HandPose } from "./ChibiHands";
import type {
  ChibiCharacterId,
  ChibiExpression,
  ChibiPoseId,
} from "./InteractionTimeline";

export interface ArmPose {
  elbowX: number;
  elbowY: number;
  wristX: number;
  wristY: number;
  handPose: HandPose;
  handAngle: number;
  inFrontOfTorso?: boolean;
}

export interface ChibiPoseState {
  headTiltDeg: number;
  headShiftX: number;
  headShiftY: number;
  bodyLeanDeg: number;
  lookX: number; // -1 (left) to +1 (right), 0 = camera
  lookY: number; // -1 (up) to +1 (down)
  leftArm: ArmPose; // Character's right side on screen (negative X)
  rightArm: ArmPose; // Character's left side on screen (positive X)
}

const DEFAULT_POSE: ChibiPoseState = {
  headTiltDeg: 0,
  headShiftX: 0,
  headShiftY: 0,
  bodyLeanDeg: 0,
  lookX: 0,
  lookY: 0,
  leftArm: {
    elbowX: -56,
    elbowY: -22,
    wristX: -36,
    wristY: 8,
    handPose: "relaxed",
    handAngle: 12,
    inFrontOfTorso: true,
  },
  rightArm: {
    elbowX: 56,
    elbowY: -22,
    wristX: 36,
    wristY: 8,
    handPose: "relaxed",
    handAngle: -12,
    inFrontOfTorso: true,
  },
};

export const CHIBI_POSES: Record<ChibiPoseId, ChibiPoseState> = {
  sitting_phone_hold: {
    ...DEFAULT_POSE,
    headTiltDeg: -3,
    bodyLeanDeg: 2,
    lookX: 0.25,
    lookY: 0.35,
    leftArm: {
      elbowX: -48,
      elbowY: -24,
      wristX: -12,
      wristY: -28,
      handPose: "phoneGrip",
      handAngle: -18,
      inFrontOfTorso: true,
    },
    rightArm: {
      elbowX: 54,
      elbowY: -18,
      wristX: 28,
      wristY: -2,
      handPose: "relaxed",
      handAngle: -15,
      inFrontOfTorso: true,
    },
  },
  sitting_tap_phone: {
    ...DEFAULT_POSE,
    headTiltDeg: -4,
    bodyLeanDeg: 3,
    lookX: 0.15,
    lookY: 0.4,
    leftArm: {
      elbowX: -48,
      elbowY: -24,
      wristX: -10,
      wristY: -30,
      handPose: "phoneGrip",
      handAngle: -15,
      inFrontOfTorso: true,
    },
    rightArm: {
      elbowX: 46,
      elbowY: -22,
      wristX: 8,
      wristY: -34,
      handPose: "pointing",
      handAngle: -45,
      inFrontOfTorso: true,
    },
  },
  sitting_surprised: {
    ...DEFAULT_POSE,
    headTiltDeg: -6,
    headShiftY: -4,
    bodyLeanDeg: -3,
    lookX: 0.1,
    lookY: 0.2,
    leftArm: {
      elbowX: -56,
      elbowY: -28,
      wristX: -24,
      wristY: -44,
      handPose: "phoneGrip",
      handAngle: -22,
      inFrontOfTorso: true,
    },
    rightArm: {
      elbowX: 60,
      elbowY: -28,
      wristX: 44,
      wristY: -54,
      handPose: "openPalm",
      handAngle: 18,
      inFrontOfTorso: true,
    },
  },
  sitting_handing_phone: {
    ...DEFAULT_POSE,
    headTiltDeg: 4,
    headShiftX: 6,
    bodyLeanDeg: 8,
    lookX: 0.78,
    lookY: 0.05,
    leftArm: {
      elbowX: -44,
      elbowY: -18,
      wristX: -24,
      wristY: 6,
      handPose: "relaxed",
      handAngle: 10,
      inFrontOfTorso: true,
    },
    rightArm: {
      elbowX: 52,
      elbowY: -30,
      wristX: 84,
      wristY: -42,
      handPose: "phoneGrip",
      handAngle: 16,
      inFrontOfTorso: true,
    },
  },
  sitting_receiving_phone: {
    ...DEFAULT_POSE,
    headTiltDeg: -4,
    headShiftX: -6,
    bodyLeanDeg: -7,
    lookX: -0.78,
    lookY: 0.05,
    leftArm: {
      elbowX: -52,
      elbowY: -30,
      wristX: -82,
      wristY: -42,
      handPose: "phoneGrip",
      handAngle: -16,
      inFrontOfTorso: true,
    },
    rightArm: {
      elbowX: 48,
      elbowY: -16,
      wristX: 28,
      wristY: 8,
      handPose: "relaxed",
      handAngle: -12,
      inFrontOfTorso: true,
    },
  },
  sitting_listen_look_left: {
    ...DEFAULT_POSE,
    headTiltDeg: -3,
    bodyLeanDeg: -2,
    lookX: -0.72,
    lookY: 0.1,
    leftArm: {
      elbowX: -52,
      elbowY: -18,
      wristX: -30,
      wristY: 4,
      handPose: "relaxed",
      handAngle: 15,
      inFrontOfTorso: true,
    },
    rightArm: {
      elbowX: 50,
      elbowY: -18,
      wristX: 28,
      wristY: 4,
      handPose: "relaxed",
      handAngle: -15,
      inFrontOfTorso: true,
    },
  },
  sitting_explain_phone: {
    ...DEFAULT_POSE,
    headTiltDeg: -4,
    bodyLeanDeg: -4,
    lookX: -0.74,
    lookY: 0.0,
    leftArm: {
      elbowX: -48,
      elbowY: -24,
      wristX: -16,
      wristY: -34,
      handPose: "phoneGrip",
      handAngle: -15,
      inFrontOfTorso: true,
    },
    rightArm: {
      elbowX: 54,
      elbowY: -26,
      wristX: 34,
      wristY: -48,
      handPose: "openPalm",
      handAngle: 12,
      inFrontOfTorso: true,
    },
  },
  sitting_confused_turn: {
    ...DEFAULT_POSE,
    headTiltDeg: 9,
    headShiftX: -2,
    bodyLeanDeg: 2,
    lookX: 0.35,
    lookY: -0.05,
    leftArm: {
      elbowX: -50,
      elbowY: -18,
      wristX: -28,
      wristY: 6,
      handPose: "relaxed",
      handAngle: 10,
      inFrontOfTorso: true,
    },
    rightArm: {
      elbowX: 50,
      elbowY: -26,
      wristX: 18,
      wristY: -64,
      handPose: "pinch",
      handAngle: -10,
      inFrontOfTorso: true,
    },
  },
  sitting_catchphrase_camera: {
    ...DEFAULT_POSE,
    headTiltDeg: -3,
    headShiftY: -3,
    bodyLeanDeg: 0,
    lookX: 0,
    lookY: 0,
    leftArm: {
      elbowX: -52,
      elbowY: -18,
      wristX: -32,
      wristY: 4,
      handPose: "relaxed",
      handAngle: 12,
      inFrontOfTorso: true,
    },
    rightArm: {
      elbowX: 58,
      elbowY: -34,
      wristX: 52,
      wristY: -76,
      handPose: "pointing",
      handAngle: 8,
      inFrontOfTorso: true,
    },
  },
  standing_idle: {
    ...DEFAULT_POSE,
  },
  standing_wave: {
    ...DEFAULT_POSE,
    headTiltDeg: -4,
    rightArm: {
      elbowX: 60,
      elbowY: -44,
      wristX: 68,
      wristY: -96,
      handPose: "wave",
      handAngle: 14,
      inFrontOfTorso: true,
    },
  },
  standing_point: {
    ...DEFAULT_POSE,
    headTiltDeg: -3,
    rightArm: {
      elbowX: 58,
      elbowY: -34,
      wristX: 54,
      wristY: -78,
      handPose: "pointing",
      handAngle: 12,
      inFrontOfTorso: true,
    },
  },
  standing_think: {
    ...DEFAULT_POSE,
    headTiltDeg: 8,
    rightArm: {
      elbowX: 52,
      elbowY: -26,
      wristX: 18,
      wristY: -66,
      handPose: "pinch",
      handAngle: -10,
      inFrontOfTorso: true,
    },
  },
  standing_surprised: {
    ...DEFAULT_POSE,
    headTiltDeg: -5,
    headShiftY: -4,
    leftArm: {
      elbowX: -58,
      elbowY: -32,
      wristX: -48,
      wristY: -64,
      handPose: "openPalm",
      handAngle: -18,
      inFrontOfTorso: true,
    },
    rightArm: {
      elbowX: 58,
      elbowY: -32,
      wristX: 48,
      wristY: -64,
      handPose: "openPalm",
      handAngle: 18,
      inFrontOfTorso: true,
    },
  },
  standing_cover_ears: {
    ...DEFAULT_POSE,
    headTiltDeg: 2,
    leftArm: {
      elbowX: -76,
      elbowY: -88,
      wristX: -66,
      wristY: -140,
      handPose: "coverEar",
      handAngle: 8,
      inFrontOfTorso: true,
    },
    rightArm: {
      elbowX: 76,
      elbowY: -88,
      wristX: 66,
      wristY: -140,
      handPose: "coverEar",
      handAngle: -8,
      inFrontOfTorso: true,
    },
  },
  standing_hold_prop: {
    ...DEFAULT_POSE,
    headTiltDeg: -3,
    leftArm: {
      elbowX: -50,
      elbowY: -24,
      wristX: -14,
      wristY: -30,
      handPose: "objectGrip",
      handAngle: -14,
      inFrontOfTorso: true,
    },
  },
  standing_drink_glass: {
    ...DEFAULT_POSE,
    headTiltDeg: -8,
    leftArm: {
      elbowX: -52,
      elbowY: -44,
      wristX: -10,
      wristY: -88,
      handPose: "objectGrip",
      handAngle: -8,
      inFrontOfTorso: true,
    },
  },
  standing_tickle_other: {
    ...DEFAULT_POSE,
    bodyLeanDeg: -8,
    lookX: -0.75,
    leftArm: {
      elbowX: -54,
      elbowY: -30,
      wristX: -88,
      wristY: -40,
      handPose: "tickleTouch",
      handAngle: -28,
      inFrontOfTorso: true,
    },
  },
  standing_tickle_react: {
    ...DEFAULT_POSE,
    headTiltDeg: -8,
    bodyLeanDeg: 6,
    lookX: 0.55,
    leftArm: {
      elbowX: -58,
      elbowY: -30,
      wristX: -46,
      wristY: -56,
      handPose: "openPalm",
      handAngle: -20,
      inFrontOfTorso: true,
    },
    rightArm: {
      elbowX: 56,
      elbowY: -26,
      wristX: 38,
      wristY: -36,
      handPose: "openPalm",
      handAngle: 16,
      inFrontOfTorso: true,
    },
  },
  standing_self_tickle: {
    ...DEFAULT_POSE,
    headTiltDeg: 6,
    lookY: 0.3,
    leftArm: {
      elbowX: -48,
      elbowY: -24,
      wristX: -16,
      wristY: -20,
      handPose: "relaxed",
      handAngle: 18,
      inFrontOfTorso: true,
    },
    rightArm: {
      elbowX: 46,
      elbowY: -26,
      wristX: -12,
      wristY: -28,
      handPose: "tickleTouch",
      handAngle: -40,
      inFrontOfTorso: true,
    },
  },
  standing_hand_object: {
    ...DEFAULT_POSE,
    bodyLeanDeg: -6,
    lookX: -0.75,
    leftArm: {
      elbowX: -52,
      elbowY: -30,
      wristX: -84,
      wristY: -40,
      handPose: "pinch",
      handAngle: -14,
      inFrontOfTorso: true,
    },
  },
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function interpolateChibiPose(
  fromId: ChibiPoseId,
  toId: ChibiPoseId,
  t: number
): ChibiPoseState {
  const a = CHIBI_POSES[fromId];
  const b = CHIBI_POSES[toId];
  const clamped = Math.max(0, Math.min(1, t));
  // Smooth cubic easeInOut
  const e =
    clamped < 0.5
      ? 4 * clamped * clamped * clamped
      : 1 - Math.pow(-2 * clamped + 2, 3) / 2;

  return {
    headTiltDeg: lerp(a.headTiltDeg, b.headTiltDeg, e),
    headShiftX: lerp(a.headShiftX, b.headShiftX, e),
    headShiftY: lerp(a.headShiftY, b.headShiftY, e),
    bodyLeanDeg: lerp(a.bodyLeanDeg, b.bodyLeanDeg, e),
    lookX: lerp(a.lookX, b.lookX, e),
    lookY: lerp(a.lookY, b.lookY, e),
    leftArm: {
      elbowX: lerp(a.leftArm.elbowX, b.leftArm.elbowX, e),
      elbowY: lerp(a.leftArm.elbowY, b.leftArm.elbowY, e),
      wristX: lerp(a.leftArm.wristX, b.leftArm.wristX, e),
      wristY: lerp(a.leftArm.wristY, b.leftArm.wristY, e),
      handPose: e < 0.5 ? a.leftArm.handPose : b.leftArm.handPose,
      handAngle: lerp(a.leftArm.handAngle, b.leftArm.handAngle, e),
      inFrontOfTorso: e < 0.5 ? a.leftArm.inFrontOfTorso : b.leftArm.inFrontOfTorso,
    },
    rightArm: {
      elbowX: lerp(a.rightArm.elbowX, b.rightArm.elbowX, e),
      elbowY: lerp(a.rightArm.elbowY, b.rightArm.elbowY, e),
      wristX: lerp(a.rightArm.wristX, b.rightArm.wristX, e),
      wristY: lerp(a.rightArm.wristY, b.rightArm.wristY, e),
      handPose: e < 0.5 ? a.rightArm.handPose : b.rightArm.handPose,
      handAngle: lerp(a.rightArm.handAngle, b.rightArm.handAngle, e),
      inFrontOfTorso: e < 0.5 ? a.rightArm.inFrontOfTorso : b.rightArm.inFrontOfTorso,
    },
  };
}

interface Palette {
  skin: string;
  skinShadow: string;
  hair: string;
  hairDark: string;
  hairLight: string;
  top: string;
  topDark: string;
  topAccent: string;
  pants: string;
  pantsDark: string;
  shoe: string;
  shoeAccent: string;
  iris: string;
}

const PALETTES: Record<ChibiCharacterId, Palette> = {
  lalisya: {
    skin: "#FBD8BF",
    skinShadow: "#EAB694",
    hair: "#5A3825",
    hairDark: "#3C2315",
    hairLight: "#7B4F35",
    top: "#1565C0",
    topDark: "#0D4791",
    topAccent: "#3686E0",
    pants: "#1F2A44",
    pantsDark: "#141B2E",
    shoe: "#1967C4",
    shoeAccent: "#F7FAFC",
    iris: "#522F1B",
  },
  rara: {
    skin: "#FBDCC6",
    skinShadow: "#EAB998",
    hair: "#653E28",
    hairDark: "#432717",
    hairLight: "#87573B",
    top: "#E9841E",
    topDark: "#C2660E",
    topAccent: "#F7A448",
    pants: "#274D3C",
    pantsDark: "#1A3629",
    shoe: "#E9841E",
    shoeAccent: "#FFF7EE",
    iris: "#3E2A1E",
  },
  dito: {
    skin: "#F7CFAF",
    skinShadow: "#E1AC84",
    hair: "#523421",
    hairDark: "#362013",
    hairLight: "#724A32",
    top: "#F2B42D",
    topDark: "#C98F14",
    topAccent: "#FFD060",
    pants: "#284D85",
    pantsDark: "#1B355D",
    shoe: "#284D85",
    shoeAccent: "#FFFFFF",
    iris: "#3E2719",
  },
  bimo: {
    skin: "#FAD6BA",
    skinShadow: "#E6B28D",
    hair: "#4A2E1D",
    hairDark: "#301C10",
    hairLight: "#6A432D",
    top: "#0099A8",
    topDark: "#00717D",
    topAccent: "#35BCC9",
    pants: "#252E3D",
    pantsDark: "#181E29",
    shoe: "#0099A8",
    shoeAccent: "#FFFFFF",
    iris: "#392317",
  },
};

export type SmartphoneMode = "idle" | "recording" | "playing";

export const ChibiSmartphone: React.FC<{
  x: number;
  y: number;
  rotationDeg?: number;
  mode?: SmartphoneMode;
  isPlaying?: boolean;
  progress?: number;
  elapsedSec?: number;
  totalSec?: number;
  audioLevel?: number;
  frame?: number;
  scale?: number;
}> = ({
  x,
  y,
  rotationDeg = 0,
  mode,
  isPlaying = false,
  progress = 0,
  elapsedSec = 0,
  totalSec = 0,
  audioLevel = 0.5,
  frame = 0,
  scale = 1,
}) => {
  const effectiveMode: SmartphoneMode = mode ?? (isPlaying ? "playing" : "idle");
  const isActive = effectiveMode !== "idle";
  const fmtTime = (s: number) => {
    const secInt = Math.max(0, Math.floor(s));
    return `0:${secInt < 10 ? "0" : ""}${secInt}`;
  };

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotationDeg}) scale(${scale})`}>
      {/* Subtle sound waves around speaker during playback */}
      {effectiveMode === "playing" && (
        <g opacity={0.45 + audioLevel * 0.45}>
          {[1, 2].map((ring) => {
            const pulse = ((frame * 0.14 + ring * 0.5) % 1) * 8;
            return (
              <g key={ring} fill="none" stroke="#38BDF8" strokeWidth={1.8} strokeLinecap="round">
                <path d={`M ${20 + pulse} -14 Q ${25 + pulse} 0 ${20 + pulse} 14`} />
                <path d={`M ${-20 - pulse} -14 Q ${-25 - pulse} 0 ${-20 - pulse} 14`} />
              </g>
            );
          })}
        </g>
      )}

      {/* Phone body */}
      <rect
        x={-17}
        y={-32}
        width={34}
        height={64}
        rx={6.5}
        fill="#1E293B"
        stroke="#0F172A"
        strokeWidth={2.2}
      />
      {/* Screen */}
      <rect
        x={-14}
        y={-27}
        width={28}
        height={53}
        rx={3.5}
        fill={
          effectiveMode === "recording"
            ? "#0F172A"
            : effectiveMode === "playing"
            ? "#0369A1"
            : "#1E3A5F"
        }
      />
      {/* Speaker notch */}
      <rect x={-5} y={-30} width={10} height={2} rx={1} fill="#475569" />

      {/* Top status bar: REC dot or Playback label */}
      {effectiveMode === "recording" && (
        <g>
          <circle
            cx={-8}
            cy={-21}
            r={2.4}
            fill="#EF4444"
            opacity={0.55 + 0.45 * Math.sin(frame * 0.35)}
          />
          <text
            x={-3.5}
            y={-19}
            fill="#FCA5A5"
            fontSize={5}
            fontFamily="sans-serif"
            fontWeight="bold"
          >
            REC
          </text>
        </g>
      )}
      {effectiveMode === "playing" && (
        <text
          x={0}
          y={-19.5}
          textAnchor="middle"
          fill="#BAE6FD"
          fontSize={4.5}
          fontFamily="sans-serif"
          fontWeight="bold"
        >
          PLAYING
        </text>
      )}

      {/* Live audio-driven waveform */}
      {isActive ? (
        <g>
          {[-9, -4.5, 0, 4.5, 9].map((bx, idx) => {
            const wavePhase = Math.abs(Math.sin(frame * 0.42 + idx * 1.15));
            const h = 4 + (0.25 + audioLevel * 0.95) * (5 + wavePhase * 12);
            return (
              <rect
                key={bx}
                x={bx - 1.4}
                y={-3 - h / 2}
                width={2.8}
                height={Math.min(18, h)}
                rx={1.4}
                fill={effectiveMode === "recording" ? "#F87171" : "#E0F2FE"}
              />
            );
          })}
        </g>
      ) : (
        <circle cx={0} cy={-2} r={9} fill="rgba(56, 189, 248, 0.25)" />
      )}

      {/* Progress bar & duration */}
      {isActive && (
        <g>
          <rect x={-11} y={10} width={22} height={2.4} rx={1.2} fill="rgba(255,255,255,0.22)" />
          <rect
            x={-11}
            y={10}
            width={Math.max(2, 22 * Math.min(1, Math.max(0, progress)))}
            height={2.4}
            rx={1.2}
            fill={effectiveMode === "recording" ? "#EF4444" : "#38BDF8"}
          />
          <text
            x={0}
            y={17.5}
            textAnchor="middle"
            fill="#E2E8F0"
            fontSize={4.4}
            fontFamily="monospace"
          >
            {totalSec > 0 ? `${fmtTime(elapsedSec)}/${fmtTime(totalSec)}` : fmtTime(elapsedSec)}
          </text>
        </g>
      )}

      {/* Bottom Play / Pause / Stop icon */}
      {effectiveMode === "playing" ? (
        <g transform="translate(0, 22)">
          <rect x={-3} y={-2.5} width={2} height={5} rx={0.6} fill="#FFFFFF" />
          <rect x={1} y={-2.5} width={2} height={5} rx={0.6} fill="#FFFFFF" />
        </g>
      ) : effectiveMode === "recording" ? (
        <rect x={-2.5} y={19.5} width={5} height={5} rx={1} fill="#EF4444" />
      ) : (
        <polygon points="-3,-6 -3,2 5,-2" fill="#FFFFFF" opacity={0.95} />
      )}
    </g>
  );
};

const ChibiFace: React.FC<{
  id: ChibiCharacterId;
  palette: Palette;
  expression: ChibiExpression;
  lookX: number;
  lookY: number;
  isBlinking: boolean;
  closeOneEye?: "left" | "right" | "none";
  mouthOpen: number; // 0..1
}> = ({ id, palette, expression, lookX, lookY, isBlinking, closeOneEye = "none", mouthOpen }) => {
  const gx = lookX * 7;
  const gy = lookY * 4;

  // Eyebrow offsets
  const browY =
    expression === "surprised"
      ? -176
      : expression === "confused" || expression === "thinking"
      ? -170
      : -172;
  const leftBrowRot =
    expression === "confused" ? -12 : expression === "surprised" ? -10 : -4;
  const rightBrowRot =
    expression === "confused" ? 16 : expression === "surprised" ? 10 : 4;

  return (
    <g>
      {/* Ears */}
      <ellipse
        cx={-63}
        cy={-140}
        rx={9}
        ry={13}
        fill={palette.skin}
        stroke="#5C3A28"
        strokeWidth={2.5}
      />
      <ellipse
        cx={63}
        cy={-140}
        rx={9}
        ry={13}
        fill={palette.skin}
        stroke="#5C3A28"
        strokeWidth={2.5}
      />

      {/* Rounded Chibi Head */}
      <path
        d="M -64 -152 C -64 -202, 64 -202, 64 -152 C 64 -108, 42 -90, 0 -90 C -42 -90, -64 -108, -64 -152 Z"
        fill={palette.skin}
        stroke="#5C3A28"
        strokeWidth={2.8}
      />

      {/* Soft cheek blush */}
      <ellipse cx={-38 + gx * 0.4} cy={-124} rx={11} ry={6} fill="#F48E84" opacity={0.45} />
      <ellipse cx={38 + gx * 0.4} cy={-124} rx={11} ry={6} fill="#F48E84" opacity={0.45} />

      {/* Eyes */}
      {[-25, 25].map((ex, i) => {
        const isClosed =
          isBlinking ||
          (i === 0 && closeOneEye === "left") ||
          (i === 1 && closeOneEye === "right");
        const eyeScaleY = isClosed ? 0.08 : expression === "surprised" ? 1.12 : 1.0;
        return (
        <g key={i} transform={`translate(${ex + gx}, ${-144 + gy}) scale(1, ${eyeScaleY})`}>
          {/* Sclera */}
          <ellipse cx={0} cy={0} rx={13} ry={15.5} fill="#FFFFFF" stroke="#3D261A" strokeWidth={2.2} />
          {/* Iris */}
          <ellipse cx={lookX * 3} cy={lookY * 2} rx={8.8} ry={11} fill={palette.iris} />
          {/* Pupil */}
          <ellipse cx={lookX * 3.5} cy={lookY * 2} rx={4.8} ry={6.2} fill="#1E110A" />
          {/* Specular highlights */}
          <circle cx={-3.5 + lookX * 2} cy={-4.5} r={3.2} fill="#FFFFFF" />
          <circle cx={3.5 + lookX * 2} cy={4.5} r={1.6} fill="#FFFFFF" opacity={0.9} />
          {/* Upper lash */}
          <path
            d="M -13 -3 C -8 -16, 8 -16, 13 -3"
            fill="none"
            stroke="#2B180E"
            strokeWidth={3.4}
            strokeLinecap="round"
          />
        </g>
        );
      })}

      {/* Rara's round glasses */}
      {id === "rara" && (
        <g transform={`translate(${gx * 0.85}, ${gy * 0.8})`} fill="none" stroke="#2D333D" strokeWidth={3.2}>
          <circle cx={-25} cy={-144} r={18.5} fill="rgba(255,255,255,0.12)" />
          <circle cx={25} cy={-144} r={18.5} fill="rgba(255,255,255,0.12)" />
          <path d="M -6.5 -145 Q 0 -149 6.5 -145" strokeLinecap="round" />
          <line x1={-43.5} y1={-146} x2={-58} y2={-149} strokeLinecap="round" />
          <line x1={43.5} y1={-146} x2={58} y2={-149} strokeLinecap="round" />
        </g>
      )}

      {/* Eyebrows */}
      <path
        d="M -36 0 Q -25 -5 -14 0"
        transform={`translate(${gx * 0.7}, ${browY}) rotate(${leftBrowRot} -25 0)`}
        fill="none"
        stroke={palette.hairDark}
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      <path
        d="M 14 0 Q 25 -5 36 0"
        transform={`translate(${gx * 0.7}, ${browY}) rotate(${rightBrowRot} 25 0)`}
        fill="none"
        stroke={palette.hairDark}
        strokeWidth={3.5}
        strokeLinecap="round"
      />

      {/* Cute Chibi Nose */}
      <path
        d={`M ${-2 + gx * 0.9} -129 Q ${gx * 0.9} -125 ${3 + gx * 0.9} -128`}
        fill="none"
        stroke="#C48763"
        strokeWidth={2.2}
        strokeLinecap="round"
      />

      {/* Mouth with Lip-Sync */}
      <g transform={`translate(${gx * 0.8}, -111)`}>
        {mouthOpen > 0.14 ? (
          <g>
            <ellipse
              cx={0}
              cy={2}
              rx={7 + mouthOpen * 4}
              ry={3.5 + mouthOpen * 6.5}
              fill="#8B2635"
              stroke="#4A1D12"
              strokeWidth={2.2}
            />
            {mouthOpen > 0.45 && (
              <ellipse cx={0} cy={5 + mouthOpen * 2} rx={4.5} ry={2.5} fill="#E66C7A" />
            )}
          </g>
        ) : expression === "surprised" ? (
          <ellipse cx={0} cy={2} rx={6} ry={7.5} fill="#8B2635" stroke="#4A1D12" strokeWidth={2.2} />
        ) : expression === "confused" ? (
          <path
            d="M -8 2 Q -2 -1 2 2 Q 6 5 10 1"
            fill="none"
            stroke="#4A1D12"
            strokeWidth={2.6}
            strokeLinecap="round"
          />
        ) : expression === "happy" ? (
          <path
            d="M -10 -1 Q 0 9 10 -1"
            fill="none"
            stroke="#4A1D12"
            strokeWidth={2.8}
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M -7 1 Q 0 5 7 1"
            fill="none"
            stroke="#4A1D12"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        )}
      </g>
    </g>
  );
};

export type HeldPropType =
  | "none"
  | "smartphone"
  | "cold-glass"
  | "ice-glass"
  | "blind-spot-card"
  | "mint"
  | "color-card"
  | "soap-bottle"
  | "sponge"
  | "popcorn-bowl"
  | "straw-juice";

const ChibiHeldProp: React.FC<{
  prop: HeldPropType;
  x: number;
  y: number;
  rotationDeg?: number;
}> = ({ prop, x, y, rotationDeg = 0 }) => {
  if (prop === "none" || prop === "smartphone") return null;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotationDeg})`}>
      {(prop === "cold-glass" || prop === "ice-glass") && (
        <g>
          <polygon
            points="-14,-22 14,-22 11,22 -11,22"
            fill="rgba(186, 230, 253, 0.85)"
            stroke="#1E293B"
            strokeWidth={2.2}
          />
          <polygon points="-11,-6 11,-6 9,19 -9,19" fill="#38BDF8" opacity={0.85} />
          <rect x={-6} y={-12} width={6} height={6} rx={1.5} fill="#E0F2FE" opacity={0.9} />
          {prop === "ice-glass" && (
            <g fill="#7DD3FC">
              <circle cx={-13} cy={-4} r={2.2} />
              <circle cx={12} cy={4} r={2.4} />
              <circle cx={-11} cy={12} r={2} />
            </g>
          )}
        </g>
      )}
      {prop === "soap-bottle" && (
        <g>
          <rect x={-10} y={-16} width={20} height={36} rx={6} fill="#22C55E" stroke="#14532D" strokeWidth={2.2} />
          <rect x={-4} y={-24} width={8} height={8} rx={2} fill="#FACC15" stroke="#14532D" strokeWidth={1.8} />
          <circle cx={0} cy={2} r={5} fill="#BBF7D0" />
        </g>
      )}
      {prop === "sponge" && (
        <g>
          <rect x={-14} y={-9} width={28} height={18} rx={4} fill="#FDE047" stroke="#854D0E" strokeWidth={2.2} />
          <rect x={-14} y={3} width={28} height={6} rx={2} fill="#16A34A" />
        </g>
      )}
      {prop === "popcorn-bowl" && (
        <g>
          <path d="M-20,0 L20,0 L14,18 L-14,18 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth={2.2} />
          <circle cx={-8} cy={-4} r={6} fill="#FEF3C7" stroke="#B45309" strokeWidth={1.5} />
          <circle cx={0} cy={-6} r={6.5} fill="#FEF9C3" stroke="#B45309" strokeWidth={1.5} />
          <circle cx={8} cy={-4} r={6} fill="#FEF3C7" stroke="#B45309" strokeWidth={1.5} />
        </g>
      )}
      {prop === "straw-juice" && (
        <g>
          <line x1={3} y1={-34} x2={-2} y2={14} stroke="#EF4444" strokeWidth={3.5} strokeLinecap="round" />
          <polygon points="-14,-20 14,-20 11,22 -11,22" fill="rgba(254, 243, 199, 0.8)" stroke="#1E293B" strokeWidth={2.2} />
          <polygon points="-11,-4 11,-4 9,19 -9,19" fill="#F97316" opacity={0.9} />
        </g>
      )}
      {prop === "blind-spot-card" && (
        <g>
          <rect
            x={-28}
            y={-18}
            width={56}
            height={36}
            rx={4}
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth={2.2}
          />
          <path d="M -14 -6 L -14 6 M -20 0 L -8 0" stroke="#0F172A" strokeWidth={3} strokeLinecap="round" />
          <circle cx={14} cy={0} r={4.5} fill="#DC2626" />
        </g>
      )}
      {prop === "mint" && (
        <g>
          <circle cx={0} cy={0} r={10} fill="#34D399" stroke="#065F46" strokeWidth={2.2} />
          <path d="M -4 -3 Q 0 -6 4 -3" fill="none" stroke="#A7F3D0" strokeWidth={2} strokeLinecap="round" />
        </g>
      )}
      {prop === "color-card" && (
        <g>
          <rect
            x={-28}
            y={-18}
            width={56}
            height={36}
            rx={4}
            fill="#0D9488"
            stroke="#1E293B"
            strokeWidth={2.2}
          />
          <circle cx={0} cy={0} r={8} fill="#FDE047" />
          <circle cx={0} cy={0} r={2} fill="#0F172A" />
        </g>
      )}
    </g>
  );
};

export interface ChibiCharacterProps {
  id: ChibiCharacterId;
  x: number;
  y: number;
  scale?: number;
  pose: ChibiPoseState;
  expression: ChibiExpression;
  frame: number;
  posture?: "sitting" | "standing";
  closeOneEye?: "left" | "right" | "none";
  shirtColors?: { top: string; topDark: string; topAccent: string };
  isSpeaking?: boolean;
  speechLevel?: number;
  showPhoneInHand?: "left" | "right" | "none";
  heldProp?: HeldPropType;
  heldPropHand?: "left" | "right" | "none";
  phoneMode?: SmartphoneMode;
  phonePlaying?: boolean;
  phoneProgress?: number;
  phoneElapsedSec?: number;
  phoneTotalSec?: number;
  phoneAudioLevel?: number;
}

export const ChibiCharacter: React.FC<ChibiCharacterProps> = ({
  id,
  x,
  y,
  scale = 1.15,
  pose,
  expression,
  frame,
  posture = "sitting",
  closeOneEye = "none",
  shirtColors,
  isSpeaking = false,
  speechLevel = 0,
  showPhoneInHand = "none",
  heldProp = "none",
  heldPropHand = "none",
  phoneMode,
  phonePlaying = false,
  phoneProgress = 0,
  phoneElapsedSec = 0,
  phoneTotalSec = 0,
  phoneAudioLevel = 0,
}) => {
  const basePalette = PALETTES[id];
  const palette = shirtColors ? { ...basePalette, ...shirtColors } : basePalette;
  const breatheY = Math.sin(frame * 0.08 + (id === "rara" ? 1.5 : 0)) * 2.2;
  // Natural blinking every ~3.2s
  const blinkMod = (frame + (id === "rara" ? 37 : 0)) % 96;
  const isBlinking = blinkMod >= 90 && blinkMod <= 94;
  const mouthOpen = isSpeaking ? Math.min(1, speechLevel * 1.35) : 0;

  const renderArm = (arm: ArmPose, side: "left" | "right") => {
    const sx = side === "left" ? -38 : 38;
    const sy = -72;
    const outline = "#232B3A";

    return (
      <g>
        {/* Curved sleeve */}
        <path
          d={`M ${sx} ${sy} Q ${arm.elbowX} ${arm.elbowY} ${arm.wristX} ${arm.wristY}`}
          fill="none"
          stroke={outline}
          strokeWidth={24}
          strokeLinecap="round"
        />
        <path
          d={`M ${sx} ${sy} Q ${arm.elbowX} ${arm.elbowY} ${arm.wristX} ${arm.wristY}`}
          fill="none"
          stroke={palette.top}
          strokeWidth={19}
          strokeLinecap="round"
        />
        {/* Cuff */}
        <circle
          cx={arm.wristX}
          cy={arm.wristY}
          r={10}
          fill={palette.topAccent}
          stroke={outline}
          strokeWidth={2.2}
        />
        {/* Back layer of 5-digit Chibi Hand (palm behind held object) */}
        <ChibiHand
          x={arm.wristX}
          y={arm.wristY}
          angle={arm.handAngle}
          pose={arm.handPose}
          side={side}
          skin={palette.skin}
          skinShadow={palette.skinShadow}
          layer="back"
        />
        {/* Optional Smartphone held right in the hand */}
        {showPhoneInHand === side && (
          <ChibiSmartphone
            x={arm.wristX + (side === "left" ? 6 : -6)}
            y={arm.wristY - 12}
            rotationDeg={arm.handAngle * 0.6}
            mode={phoneMode}
            isPlaying={phonePlaying}
            progress={phoneProgress}
            elapsedSec={phoneElapsedSec}
            totalSec={phoneTotalSec}
            audioLevel={phoneAudioLevel}
            frame={frame}
          />
        )}
        {/* Optional other held prop */}
        {heldPropHand === side && heldProp !== "none" && heldProp !== "smartphone" && (
          <ChibiHeldProp
            prop={heldProp}
            x={arm.wristX + (side === "left" ? 6 : -6)}
            y={arm.wristY - 10}
            rotationDeg={arm.handAngle * 0.5}
          />
        )}
        {/* Front layer of 5-digit Chibi Hand (fingers wrapping in front of held object) */}
        <ChibiHand
          x={arm.wristX}
          y={arm.wristY}
          angle={arm.handAngle}
          pose={arm.handPose}
          side={side}
          skin={palette.skin}
          skinShadow={palette.skinShadow}
          layer="front"
        />
      </g>
    );
  };

  return (
    <g transform={`translate(${x}, ${y + breatheY}) scale(${scale})`}>
      {/* Contact shadow (sofa cushion when sitting, floor when standing) */}
      <ellipse
        cx={0}
        cy={posture === "standing" ? 148 : 18}
        rx={posture === "standing" ? 52 : 58}
        ry={posture === "standing" ? 12 : 14}
        fill="rgba(15, 23, 42, 0.22)"
      />

      {/* Legs & Sneakers (sitting or standing) */}
      <g>
        {[-22, 22].map((hx, idx) => {
          const kneeX = idx === 0 ? -26 : 26;
          const ankleX = idx === 0 ? -28 : 28;
          const ankleY = posture === "standing" ? 126 : 122;
          const shoeY = posture === "standing" ? 133 : 129;
          return (
            <g key={idx}>
              {/* Smooth curved thigh + knee + calf */}
              <path
                d={`M ${hx} -2 Q ${kneeX} 46 ${ankleX} ${ankleY}`}
                fill="none"
                stroke="#111827"
                strokeWidth={27}
                strokeLinecap="round"
              />
              <path
                d={`M ${hx} -2 Q ${kneeX} 46 ${ankleX} ${ankleY}`}
                fill="none"
                stroke={palette.pants}
                strokeWidth={22}
                strokeLinecap="round"
              />
              {/* Chibi Sneaker */}
              <g transform={`translate(${ankleX}, ${shoeY})`}>
                <path
                  d="M -14 0 C -14 -8, 14 -8, 16 2 C 18 12, 12 16, 0 16 C -12 16, -15 10, -14 0 Z"
                  fill={palette.shoe}
                  stroke="#111827"
                  strokeWidth={2.4}
                />
                {/* White sole & toe cap */}
                <path
                  d="M -14 9 Q 0 15 16 9 L 15 14 Q 0 19 -13 14 Z"
                  fill={palette.shoeAccent}
                  stroke="#111827"
                  strokeWidth={1.8}
                />
                <ellipse cx={0} cy={2} rx={7} ry={3.5} fill={palette.shoeAccent} opacity={0.9} />
              </g>
            </g>
          );
        })}
      </g>

      {/* Upper Body Group (leans gently) */}
      <g transform={`rotate(${pose.bodyLeanDeg}, 0, 0)`}>
        {/* Arms behind torso if flagged */}
        {!pose.leftArm.inFrontOfTorso && renderArm(pose.leftArm, "left")}
        {!pose.rightArm.inFrontOfTorso && renderArm(pose.rightArm, "right")}

        {/* Rounded Chibi Torso / Sweater */}
        <path
          d="M -40 -82 C -46 -45, -48 -12, -44 6 C -22 14, 22 14, 44 6 C 48 -12, 46 -45, 40 -82 C 20 -88, -20 -88, -40 -82 Z"
          fill={palette.top}
          stroke="#1D253C"
          strokeWidth={2.8}
          strokeLinejoin="round"
        />
        {/* Ribbed waistband */}
        <path
          d="M -43 0 Q 0 9 43 0 L 42 9 Q 0 17 -42 9 Z"
          fill={palette.topDark}
          stroke="#1D253C"
          strokeWidth={2.2}
        />
        {/* Collar / Hoodie detail */}
        {id === "rara" ? (
          <path
            d="M -24 -84 Q 0 -64 24 -84"
            fill="none"
            stroke={palette.topAccent}
            strokeWidth={7}
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M -20 -84 Q 0 -72 20 -84"
            fill="none"
            stroke={palette.topAccent}
            strokeWidth={6}
            strokeLinecap="round"
          />
        )}

        {/* Neck */}
        <rect
          x={-11}
          y={-98}
          width={22}
          height={20}
          rx={8}
          fill={palette.skinShadow}
          stroke="#5C3A28"
          strokeWidth={2.2}
        />

        {/* Head Group */}
        <g
          transform={`translate(${pose.headShiftX}, ${pose.headShiftY}) rotate(${pose.headTiltDeg}, 0, -100)`}
        >
          <BackHair
            id={id}
            frame={frame}
            lookX={pose.lookX}
            headTiltDeg={pose.headTiltDeg}
          />
          <ChibiFace
            id={id}
            palette={palette}
            expression={expression}
            lookX={pose.lookX}
            lookY={pose.lookY}
            isBlinking={isBlinking}
            closeOneEye={closeOneEye}
            mouthOpen={mouthOpen}
          />
          <FrontHair
            id={id}
            frame={frame}
            lookX={pose.lookX}
            headTiltDeg={pose.headTiltDeg}
          />
          <HairDetails
            id={id}
            frame={frame}
            lookX={pose.lookX}
            headTiltDeg={pose.headTiltDeg}
          />
          <HairClip
            id={id}
            frame={frame}
            lookX={pose.lookX}
            headTiltDeg={pose.headTiltDeg}
          />
        </g>

        {/* Arms in front of torso */}
        {pose.leftArm.inFrontOfTorso && renderArm(pose.leftArm, "left")}
        {pose.rightArm.inFrontOfTorso && renderArm(pose.rightArm, "right")}
      </g>
    </g>
  );
};
