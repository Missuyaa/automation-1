import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { computeCharacterPose } from "./animations";
import type { CharacterAction, CharacterExpression, CharacterId } from "./types";

export interface SupportingRigProps {
  character: Exclude<CharacterId, "lalisya">;
  x?: number;
  y?: number;
  scale?: number;
  facing?: 1 | -1;
  action?: CharacterAction;
  expression?: CharacterExpression;
  lookX?: number;
  actionStartFrame?: number;
}

const CHARACTER_THEMES = {
  bimo: {
    heightScale: 0.84,
    sweater: "#0099A8",
    sweaterShadow: "#007380",
    pants: "#1D253C",
    shorts: true,
    shoeAccent: "#0099A8",
    skin: "#F4B07A",
    skinShadow: "#D98D57",
    hair: "#4A2C23",
    outline: "#2B1B17",
    glasses: false,
    pigtails: false,
    hoodie: false,
  },
  rara: {
    heightScale: 1.03,
    sweater: "#E8831C",
    sweaterShadow: "#C2650E",
    pants: "#254A39",
    shorts: false,
    shoeAccent: "#D8D0C0",
    skin: "#F2A974",
    skinShadow: "#D58752",
    hair: "#3E231B",
    outline: "#2B1B17",
    glasses: true,
    pigtails: true,
    hoodie: true,
  },
  dito: {
    heightScale: 1.02,
    sweater: "#F2B42D",
    sweaterShadow: "#CC9118",
    pants: "#284D85",
    shorts: false,
    shoeAccent: "#E2E6ED",
    skin: "#F3AF78",
    skinShadow: "#D78D56",
    hair: "#3A221B",
    outline: "#2B1B17",
    glasses: false,
    pigtails: false,
    hoodie: false,
  },
} as const;

export const SupportingRig: React.FC<SupportingRigProps> = ({
  character,
  x = 0,
  y = 0,
  scale = 1,
  facing = 1,
  action = "idle",
  expression = "neutral",
  lookX = 0,
  actionStartFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = CHARACTER_THEMES[character];
  const blinkOffset = character === "bimo" ? 24 : character === "rara" ? 51 : 73;

  const pose = computeCharacterPose(frame, action, {
    fps,
    localFrame: Math.max(0, frame - actionStartFrame),
    lookX,
    blinkOffset,
    facing,
  });

  const finalScale = scale * theme.heightScale;

  // Mouth path by expression (supporting characters stay nonverbal in S02)
  const mouthPath =
    expression === "happy"
      ? "M-12,18 Q0,30 12,18"
      : expression === "surprised"
      ? "M-5,20 A5,7 0 1,0 5,20 A5,7 0 1,0 -5,20"
      : expression === "confused"
      ? "M-8,23 Q0,18 8,23"
      : expression === "thinking"
      ? "M-7,21 Q2,21 8,19"
      : "M-10,19 Q0,26 10,19";

  const browOffsetL = expression === "surprised" ? -5 : expression === "confused" ? -3 : 0;
  const browOffsetR = expression === "surprised" ? -5 : expression === "confused" ? 2 : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 0,
        height: 0,
        transform: `scale(${finalScale * facing}, ${finalScale})`,
        transformOrigin: "0px 0px",
      }}
    >
      {/* HIP ROOT (ground at y=0, hip at -270) */}
      <div
        style={{
          position: "absolute",
          left: pose.hipOffsetX,
          top: -270 + pose.hipOffsetY,
        }}
      >
        {/* Pelvis */}
        <svg width={88} height={42} viewBox="-44 -14 88 42" style={{ position: "absolute", left: -44, top: -14, zIndex: 11 }}>
          <path d="M-36,-6 Q0,-12 36,-6 L38,20 Q0,26 -38,20 Z" fill={theme.pants} stroke={theme.outline} strokeWidth={2.5} />
        </svg>

        {/* LEFT LEG */}
        <div style={{ position: "absolute", left: -24, top: 0, transform: `rotate(${pose.thighLeft}deg)`, transformOrigin: "0px 0px", zIndex: 12 }}>
          <svg width={52} height={148} viewBox="-26 -10 52 148" style={{ position: "absolute", left: -26, top: -10 }}>
            <rect x={-19} y={0} width={38} height={theme.shorts ? 105 : 136} rx={14} fill={theme.pants} stroke={theme.outline} strokeWidth={2.5} />
            {theme.shorts ? (
              <rect x={-14} y={96} width={28} height={40} rx={10} fill="#141827" stroke={theme.outline} strokeWidth={2.2} />
            ) : null}
          </svg>
          <div style={{ position: "absolute", left: 0, top: 130, transform: `rotate(${pose.shinLeft}deg)`, transformOrigin: "0px 0px", zIndex: 13 }}>
            <svg width={64} height={152} viewBox="-32 -10 64 152" style={{ position: "absolute", left: -32, top: -10 }}>
              <rect x={theme.shorts ? -14 : -17} y={0} width={theme.shorts ? 28 : 34} height={114} rx={10} fill={theme.shorts ? "#141827" : theme.pants} stroke={theme.outline} strokeWidth={2.5} />
              {/* Sneaker */}
              <path d="M-24,112 Q0,104 20,112 L24,132 Q0,138 -26,132 Z" fill="#F7F3EA" stroke={theme.outline} strokeWidth={2.5} />
              <path d="M-25,127 L23,127 L23,134 Q0,138 -25,134 Z" fill={theme.shoeAccent} stroke={theme.outline} strokeWidth={2} />
            </svg>
          </div>
        </div>

        {/* RIGHT LEG */}
        <div style={{ position: "absolute", left: 24, top: 0, transform: `rotate(${pose.thighRight}deg)`, transformOrigin: "0px 0px", zIndex: 12 }}>
          <svg width={52} height={148} viewBox="-26 -10 52 148" style={{ position: "absolute", left: -26, top: -10 }}>
            <rect x={-19} y={0} width={38} height={theme.shorts ? 105 : 136} rx={14} fill={theme.pants} stroke={theme.outline} strokeWidth={2.5} />
            {theme.shorts ? (
              <rect x={-14} y={96} width={28} height={40} rx={10} fill="#141827" stroke={theme.outline} strokeWidth={2.2} />
            ) : null}
          </svg>
          <div style={{ position: "absolute", left: 0, top: 130, transform: `rotate(${pose.shinRight}deg)`, transformOrigin: "0px 0px", zIndex: 13 }}>
            <svg width={64} height={152} viewBox="-32 -10 64 152" style={{ position: "absolute", left: -32, top: -10 }}>
              <rect x={theme.shorts ? -14 : -17} y={0} width={theme.shorts ? 28 : 34} height={114} rx={10} fill={theme.shorts ? "#141827" : theme.pants} stroke={theme.outline} strokeWidth={2.5} />
              {/* Sneaker */}
              <path d="M-20,112 Q0,104 24,112 L26,132 Q0,138 -24,132 Z" fill="#F7F3EA" stroke={theme.outline} strokeWidth={2.5} />
              <path d="M-23,127 L25,127 L25,134 Q0,138 -23,134 Z" fill={theme.shoeAccent} stroke={theme.outline} strokeWidth={2} />
            </svg>
          </div>
        </div>

        {/* TORSO */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 8,
            transform: `rotate(${pose.torsoRotate}deg) scaleY(${pose.breathScaleY})`,
            transformOrigin: "0px 0px",
            zIndex: 14,
          }}
        >
          <svg width={144} height={180} viewBox="-72 -166 144 180" style={{ position: "absolute", left: -72, top: -166 }}>
            <path
              d="M-46,-152 Q0,-164 46,-152 L56,-14 Q0,-4 -56,-14 Z"
              fill={theme.sweater}
              stroke={theme.outline}
              strokeWidth={3}
            />
            {/* Ribbed hem */}
            <rect x={-55} y={-22} width={110} height={16} rx={6} fill={theme.sweaterShadow} stroke={theme.outline} strokeWidth={2.5} />
            {/* Collar / Hoodie detail */}
            {theme.hoodie ? (
              <>
                <path d="M-36,-152 Q0,-128 36,-152" fill="none" stroke={theme.outline} strokeWidth={3} />
                <line x1={-12} y1={-140} x2={-12} y2={-106} stroke="#F7F3EA" strokeWidth={4} strokeLinecap="round" />
                <line x1={12} y1={-140} x2={12} y2={-106} stroke="#F7F3EA" strokeWidth={4} strokeLinecap="round" />
                <path d="M-34,-68 L34,-68 L40,-28 L-40,-28 Z" fill={theme.sweaterShadow} stroke={theme.outline} strokeWidth={2.2} />
              </>
            ) : (
              <path d="M-26,-152 Q0,-136 26,-152" fill="none" stroke={theme.outline} strokeWidth={3} />
            )}
          </svg>

          {/* LEFT ARM */}
          <div style={{ position: "absolute", left: -48, top: -136, transform: `rotate(${pose.upperArmLeft}deg)`, transformOrigin: "0px 0px", zIndex: 16 }}>
            <svg width={44} height={106} viewBox="-22 -14 44 106" style={{ position: "absolute", left: -22, top: -14 }}>
              <rect x={-16} y={-8} width={32} height={96} rx={15} fill={theme.sweater} stroke={theme.outline} strokeWidth={2.5} />
            </svg>
            <div style={{ position: "absolute", left: 0, top: 82, transform: `rotate(${pose.forearmLeft}deg)`, transformOrigin: "0px 0px", zIndex: 18 }}>
              <svg width={44} height={108} viewBox="-22 -12 44 108" style={{ position: "absolute", left: -22, top: -12 }}>
                <rect x={-15} y={-6} width={30} height={68} rx={12} fill={theme.sweater} stroke={theme.outline} strokeWidth={2.5} />
                <rect x={-15} y={56} width={30} height={12} rx={4} fill={theme.sweaterShadow} stroke={theme.outline} strokeWidth={2.2} />
                <ellipse cx={0} cy={80} rx={12} ry={14} fill={theme.skin} stroke={theme.outline} strokeWidth={2.3} />
              </svg>
            </div>
          </div>

          {/* RIGHT ARM */}
          <div style={{ position: "absolute", left: 48, top: -136, transform: `rotate(${pose.upperArmRight}deg)`, transformOrigin: "0px 0px", zIndex: 16 }}>
            <svg width={44} height={106} viewBox="-22 -14 44 106" style={{ position: "absolute", left: -22, top: -14 }}>
              <rect x={-16} y={-8} width={32} height={96} rx={15} fill={theme.sweater} stroke={theme.outline} strokeWidth={2.5} />
            </svg>
            <div style={{ position: "absolute", left: 0, top: 82, transform: `rotate(${pose.forearmRight}deg)`, transformOrigin: "0px 0px", zIndex: 18 }}>
              <svg width={44} height={108} viewBox="-22 -12 44 108" style={{ position: "absolute", left: -22, top: -12 }}>
                <rect x={-15} y={-6} width={30} height={68} rx={12} fill={theme.sweater} stroke={theme.outline} strokeWidth={2.5} />
                <rect x={-15} y={56} width={30} height={12} rx={4} fill={theme.sweaterShadow} stroke={theme.outline} strokeWidth={2.2} />
                <ellipse cx={0} cy={80} rx={12} ry={14} fill={theme.skin} stroke={theme.outline} strokeWidth={2.3} />
              </svg>
            </div>
          </div>

          {/* NECK */}
          <svg width={36} height={46} viewBox="-18 -24 36 46" style={{ position: "absolute", left: -18, top: -172, zIndex: 22 }}>
            <rect x={-11} y={-20} width={22} height={38} rx={8} fill={theme.skin} stroke={theme.outline} strokeWidth={2.5} />
          </svg>

          {/* HEAD */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: -162 + pose.headOffsetY,
              transform: `rotate(${pose.headRotate + pose.hairSway * 0.25}deg)`,
              transformOrigin: "0px 0px",
              zIndex: 25,
            }}
          >
            <svg width={220} height={210} viewBox="-110 -165 220 210" style={{ position: "absolute", left: -110, top: -165 }}>
              {/* Rara's Pigtails */}
              {theme.pigtails ? (
                <>
                  <circle cx={-74} cy={-44} r={26} fill={theme.hair} stroke={theme.outline} strokeWidth={3} />
                  <circle cx={74} cy={-44} r={26} fill={theme.hair} stroke={theme.outline} strokeWidth={3} />
                  <circle cx={-56} cy={-56} r={7} fill="#E8831C" stroke={theme.outline} strokeWidth={2} />
                  <circle cx={56} cy={-56} r={7} fill="#E8831C" stroke={theme.outline} strokeWidth={2} />
                </>
              ) : null}

              {/* Ears */}
              <circle cx={-56} cy={-56} r={13} fill={theme.skin} stroke={theme.outline} strokeWidth={2.5} />
              <circle cx={56} cy={-56} r={13} fill={theme.skin} stroke={theme.outline} strokeWidth={2.5} />

              {/* Face */}
              <ellipse cx={0} cy={-62} rx={55} ry={58} fill={theme.skin} stroke={theme.outline} strokeWidth={3} />

              {/* Cheek blush */}
              <ellipse cx={-32} cy={-42} rx={9} ry={5} fill="#F28B72" opacity={0.55} />
              <ellipse cx={32} cy={-42} rx={9} ry={5} fill="#F28B72" opacity={0.55} />

              {/* Eyes */}
              <g transform={`translate(${pose.lookX * 3}, -62)`}>
                <ellipse cx={-22} cy={0} rx={11} ry={13 * (1 - pose.blink * 0.9)} fill="#FFFFFF" stroke={theme.outline} strokeWidth={2.2} />
                <ellipse cx={22} cy={0} rx={11} ry={13 * (1 - pose.blink * 0.9)} fill="#FFFFFF" stroke={theme.outline} strokeWidth={2.2} />
                {pose.blink < 0.7 ? (
                  <>
                    <circle cx={-21 + pose.lookX * 3} cy={1} r={6.5} fill="#2B1B17" />
                    <circle cx={23 + pose.lookX * 3} cy={1} r={6.5} fill="#2B1B17" />
                    <circle cx={-23 + pose.lookX * 3} cy={-2} r={2.3} fill="#FFFFFF" />
                    <circle cx={21 + pose.lookX * 3} cy={-2} r={2.3} fill="#FFFFFF" />
                  </>
                ) : null}
              </g>

              {/* Eyebrows */}
              <path d={`M-34,${-82 + browOffsetL} Q-22,${-88 + browOffsetL} -12,${-82 + browOffsetL}`} fill="none" stroke={theme.outline} strokeWidth={3.2} strokeLinecap="round" />
              <path d={`M12,${-82 + browOffsetR} Q22,${-88 + browOffsetR} 34,${-82 + browOffsetR}`} fill="none" stroke={theme.outline} strokeWidth={3.2} strokeLinecap="round" />

              {/* Nose */}
              <path d="M-3,-48 Q0,-44 3,-48" fill="none" stroke={theme.skinShadow} strokeWidth={2.5} strokeLinecap="round" />

              {/* Mouth */}
              <g transform="translate(0, -48)">
                <path
                  d={mouthPath}
                  fill={expression === "surprised" ? "#7D292B" : "none"}
                  stroke={theme.outline}
                  strokeWidth={2.6}
                  strokeLinecap="round"
                />
              </g>

              {/* Rara's Glasses */}
              {theme.glasses ? (
                <g transform="translate(0, -62)">
                  <circle cx={-22} cy={0} r={17} fill="rgba(255,255,255,0.12)" stroke="#2B1B17" strokeWidth={3} />
                  <circle cx={22} cy={0} r={17} fill="rgba(255,255,255,0.12)" stroke="#2B1B17" strokeWidth={3} />
                  <line x1={-5} y1={-1} x2={5} y2={-1} stroke="#2B1B17" strokeWidth={3} />
                </g>
              ) : null}

              {/* Hair Cap */}
              {character === "bimo" ? (
                <path
                  d="M-56,-76 Q-68,-126 -18,-132 Q-6,-156 14,-134 Q68,-128 56,-76 Q36,-98 0,-94 Q-36,-98 -56,-76 Z"
                  fill={theme.hair}
                  stroke={theme.outline}
                  strokeWidth={3}
                />
              ) : character === "rara" ? (
                <path
                  d="M-58,-68 Q-68,-128 0,-130 Q68,-128 58,-68 Q34,-98 0,-92 Q-34,-98 -58,-68 Z"
                  fill={theme.hair}
                  stroke={theme.outline}
                  strokeWidth={3}
                />
              ) : (
                <path
                  d="M-56,-72 Q-62,-128 0,-130 Q62,-128 56,-72 Q26,-98 -4,-94 Q-36,-98 -56,-72 Z"
                  fill={theme.hair}
                  stroke={theme.outline}
                  strokeWidth={3}
                />
              )}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
