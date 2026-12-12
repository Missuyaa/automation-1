import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export type SupportingCharacterId = "bimo" | "rara" | "dito" | "lalisya";
export type SupportingReaction =
  | "smiling"
  | "laughing"
  | "surprised"
  | "thinking"
  | "curious"
  | "nodding"
  | "pointing"
  | "reaching"
  | "tickling";

export interface SupportingCastProps {
  character: SupportingCharacterId;
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  reaction?: SupportingReaction;
  lookX?: number;
  /** Optional prop held in supporting character's hand */
  heldProp?: React.ReactNode;
}

const OUTLINE = "#2B1B17";

const CAST_STYLES = {
  bimo: {
    sweater: "#0099A8",
    sweaterDark: "#007380",
    hair: "#4A2C23",
    hairLight: "#6A4336",
    skin: "#F4B07A",
    skinShadow: "#D98D57",
    glasses: false,
    pigtails: false,
    hoodie: false,
    hairclip: false,
    spiky: true,
    bob: false,
  },
  rara: {
    sweater: "#E8831C",
    sweaterDark: "#C2650E",
    hair: "#3E231B",
    hairLight: "#5E382C",
    skin: "#F2A974",
    skinShadow: "#D58752",
    glasses: true,
    pigtails: true,
    hoodie: true,
    hairclip: false,
    spiky: false,
    bob: false,
  },
  dito: {
    sweater: "#F2B42D",
    sweaterDark: "#CC9118",
    hair: "#3A221B",
    hairLight: "#5C382D",
    skin: "#F3AF78",
    skinShadow: "#D78D56",
    glasses: false,
    pigtails: false,
    hoodie: false,
    hairclip: false,
    spiky: false,
    bob: false,
  },
  lalisya: {
    sweater: "#0F5BB5",
    sweaterDark: "#0A4085",
    hair: "#4A2C23",
    hairLight: "#6E4638",
    skin: "#F4B07A",
    skinShadow: "#D98D57",
    glasses: false,
    pigtails: false,
    hoodie: false,
    hairclip: true,
    spiky: false,
    bob: true,
  },
} as const;

/**
 * Illustrated upper-body / medium-shot character rig for Bimo, Rara, Dito, and Lalisya
 * matching MGS_Season2_CharacterKit/references/cast-concept.png with curved anatomy,
 * blinking, nodding, reaching, pointing, and tickling animations.
 */
export const SupportingCharacterShot: React.FC<SupportingCastProps> = ({
  character,
  x,
  y,
  scale = 1,
  facing = 1,
  reaction = "smiling",
  lookX = 0,
  heldProp,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const st = CAST_STYLES[character];

  // Deterministic blinking
  const period = Math.round(fps * 3.2);
  const offset = character === "bimo" ? 18 : character === "rara" ? 42 : 66;
  const local = (frame + offset) % period;
  const blink = local < 5 ? Math.sin((local / 4) * Math.PI) : 0;

  // Expressive upper-body animation
  const breath = Math.sin(t * 2.4) * 2.5;
  const nodAngle =
    reaction === "nodding"
      ? Math.sin(t * 7.5) * 6
      : reaction === "laughing"
        ? Math.sin(t * 14) * 4
        : reaction === "thinking"
          ? 7
          : Math.sin(t * 1.4) * 1.5;

  const torsoLean =
    reaction === "reaching" || reaction === "tickling"
      ? 9
      : reaction === "surprised"
        ? -5
        : reaction === "laughing"
          ? Math.sin(t * 14) * 2
          : 0;

  // Arm pose (curved Bézier arm, never stickman!)
  const rightArmDeg =
    reaction === "pointing"
      ? -68
      : reaction === "reaching"
        ? -48
        : reaction === "tickling"
          ? -55 + Math.sin(t * 18) * 14
          : reaction === "surprised"
            ? -36
            : reaction === "thinking"
              ? -32
              : -10 + Math.sin(t * 2) * 3;

  const rightForearmDeg =
    reaction === "pointing" || reaction === "reaching"
      ? -12
      : reaction === "tickling"
        ? -24 + Math.cos(t * 18) * 16
        : reaction === "thinking"
          ? -92
          : -18;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * facing}, ${scale})`}>
      {/* Torso */}
      <g transform={`translate(0, ${breath}) rotate(${torsoLean})`}>
        {/* Sweater Upper Body */}
        <path
          d="M-36,-250 C-68,-244 -92,-216 -98,-156 L-106,0 L106,0 L98,-156 C92,-216 68,-244 36,-250 Z"
          fill={st.sweater}
          stroke={OUTLINE}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        {/* Subtle Shading */}
        <path
          d="M36,-246 C68,-240 92,-212 98,-156 L106,0 L56,0 L54,-156 C52,-206 44,-236 36,-246 Z"
          fill={st.sweaterDark}
          opacity={0.42}
        />

        {/* Hoodie Strings & Pocket for Rara, Crewneck for others */}
        {st.hoodie ? (
          <>
            <path d="M-48,-246 Q0,-204 48,-246" fill="none" stroke={OUTLINE} strokeWidth={5} />
            <line x1={-18} y1={-226} x2={-18} y2={-158} stroke="#F7F3EA" strokeWidth={7} strokeLinecap="round" />
            <line x1={18} y1={-226} x2={18} y2={-158} stroke="#F7F3EA" strokeWidth={7} strokeLinecap="round" />
            <path d="M-54,-92 L54,-92 L64,-16 L-64,-16 Z" fill={st.sweaterDark} stroke={OUTLINE} strokeWidth={4} />
          </>
        ) : (
          <path d="M-38,-250 Q0,-220 38,-250 Q0,-264 -38,-250 Z" fill={st.sweaterDark} stroke={OUTLINE} strokeWidth={4.5} />
        )}

        {/* Left Relaxed Arm */}
        <g transform="translate(-82, -212) rotate(14)">
          <path
            d="M-22,-10 C-30,45 -28,110 -22,165 L22,165 C28,110 30,45 22,-10 C18,-28 -18,-28 -22,-10 Z"
            fill={st.sweater}
            stroke={OUTLINE}
            strokeWidth={4.5}
          />
          <rect x={-23} y={146} width={46} height={24} rx={8} fill={st.sweaterDark} stroke={OUTLINE} strokeWidth={4} />
          {/* Hand */}
          <path d="M-16,170 L16,170 L18,205 C18,220 -18,220 -18,205 Z" fill={st.skin} stroke={OUTLINE} strokeWidth={4} />
        </g>

        {/* Right Expressive Arm */}
        <g transform={`translate(82, -212) rotate(${rightArmDeg})`}>
          <path
            d="M-22,-10 C-28,36 -26,78 -20,108 L20,108 C26,78 28,36 22,-10 C18,-28 -18,-28 -22,-10 Z"
            fill={st.sweater}
            stroke={OUTLINE}
            strokeWidth={4.5}
          />
          <g transform={`translate(0, 102) rotate(${rightForearmDeg})`}>
            <path
              d="M-20,-10 C-24,32 -22,68 -18,96 L18,96 C22,68 24,32 20,-10 Z"
              fill={st.sweater}
              stroke={OUTLINE}
              strokeWidth={4.5}
            />
            <rect x={-20} y={84} width={40} height={20} rx={7} fill={st.sweaterDark} stroke={OUTLINE} strokeWidth={4} />
            {/* Curved Hand with Fingers */}
            <g transform="translate(0, 104)">
              <path d="M-16,0 L16,0 L18,26 C18,36 -18,36 -18,26 Z" fill={st.skin} stroke={OUTLINE} strokeWidth={3.8} />
              {reaction === "pointing" || reaction === "tickling" ? (
                <path d="M-12,24 L-12,56 C-12,64 2,64 2,56 L2,24" fill={st.skin} stroke={OUTLINE} strokeWidth={3.5} />
              ) : (
                [-12, -4, 4, 12].map((fx, i) => (
                  <rect key={i} x={fx - 3.5} y={24} width={7} height={18} rx={3.5} fill={st.skin} stroke={OUTLINE} strokeWidth={2.8} />
                ))
              )}
              {heldProp ? <g transform="translate(10, 26)">{heldProp}</g> : null}
            </g>
          </g>
        </g>

        {/* Neck */}
        <rect x={-22} y={-288} width={44} height={46} rx={14} fill={st.skin} stroke={OUTLINE} strokeWidth={4.5} />

        {/* Head */}
        <g transform={`translate(0, -284) rotate(${nodAngle})`}>
          {/* Rara Pigtails */}
          {st.pigtails ? (
            <>
              <circle cx={-106} cy={-56} r={40} fill={st.hair} stroke={OUTLINE} strokeWidth={4.5} />
              <circle cx={106} cy={-56} r={40} fill={st.hair} stroke={OUTLINE} strokeWidth={4.5} />
              <circle cx={-82} cy={-74} r={11} fill="#E8831C" stroke={OUTLINE} strokeWidth={3} />
              <circle cx={82} cy={-74} r={11} fill="#E8831C" stroke={OUTLINE} strokeWidth={3} />
            </>
          ) : null}

          {/* Lalisya Rear Bob */}
          {st.bob ? (
            <path
              d="M-96,-116 C-124,-62 -128,8 -106,24 C-72,34 -32,26 0,26 C32,26 72,34 106,24 C128,8 124,-62 96,-116 Z"
              fill="#331B14"
              stroke={OUTLINE}
              strokeWidth={4.5}
            />
          ) : null}

          {/* Ears */}
          <ellipse cx={-82} cy={-80} rx={17} ry={22} fill={st.skin} stroke={OUTLINE} strokeWidth={4.2} />
          <ellipse cx={82} cy={-80} rx={17} ry={22} fill={st.skin} stroke={OUTLINE} strokeWidth={4.2} />

          {/* Face */}
          <path
            d="M-80,-92 C-82,-154 -44,-176 0,-176 C44,-176 82,-154 80,-92 C82,-42 48,-6 0,-4 C-48,-6 -82,-42 -80,-92 Z"
            fill={st.skin}
            stroke={OUTLINE}
            strokeWidth={4.8}
          />

          {/* Blush */}
          <ellipse cx={-48} cy={-58} rx={14} ry={8} fill="#F28B72" opacity={0.55} />
          <ellipse cx={48} cy={-58} rx={14} ry={8} fill="#F28B72" opacity={0.55} />

          {/* Eyes */}
          {[-34, 34].map((ex, idx) => {
            const openH = Math.max(0.08, 1 - blink * 0.92);
            const px = lookX * 5;
            return (
              <g key={idx} transform={`translate(${ex}, -86)`}>
                <ellipse cx={0} cy={0} rx={18} ry={21 * openH} fill="#FFFFFF" stroke="rgba(43,27,23,0.4)" strokeWidth={2} />
                {blink < 0.72 ? (
                  <>
                    <ellipse cx={px} cy={2} rx={11.5} ry={14 * openH} fill="#3B1F16" />
                    <ellipse cx={px} cy={2.5} rx={6.5} ry={8 * openH} fill="#140805" />
                    <circle cx={px - 4} cy={-5 * openH} r={4.5} fill="#FFFFFF" />
                  </>
                ) : null}
                <path
                  d={`M-19,${2 * openH} C-15,${-22 * openH} 15,${-22 * openH} 19,${2 * openH}`}
                  fill="none"
                  stroke={OUTLINE}
                  strokeWidth={4.8}
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {/* Eyebrows */}
          {reaction === "surprised" ? (
            <>
              <path d="M-52,-124 Q-34,-138 -18,-124" fill="none" stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
              <path d="M18,-124 Q34,-138 52,-124" fill="none" stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
            </>
          ) : reaction === "thinking" || reaction === "curious" ? (
            <>
              <path d="M-52,-116 Q-34,-124 -18,-116" fill="none" stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
              <path d="M18,-122 Q34,-134 52,-120" fill="none" stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M-50,-116 Q-34,-125 -18,-116" fill="none" stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
              <path d="M18,-116 Q34,-125 50,-116" fill="none" stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
            </>
          )}

          {/* Nose */}
          <path d="M-5,-62 Q0,-56 5,-62" fill="none" stroke={st.skinShadow} strokeWidth={3.6} strokeLinecap="round" />

          {/* Mouth */}
          {reaction === "surprised" ? (
            <ellipse cx={0} cy={-34} rx={11} ry={14} fill="#7D292B" stroke={OUTLINE} strokeWidth={3.6} />
          ) : reaction === "laughing" ? (
            <g transform="translate(0, -38)">
              <path d="M-24,-2 Q0,-4 24,-2 C22,18 10,24 0,24 C-10,24 -22,18 -24,-2 Z" fill="#7D292B" stroke={OUTLINE} strokeWidth={3.6} />
              <path d="M-19,-1 Q0,2 19,-1 L16,6 Q0,8 -16,6 Z" fill="#FFFDF9" />
              <ellipse cx={0} cy={16} rx={12} ry={5} fill="#E06D73" />
            </g>
          ) : reaction === "thinking" ? (
            <path d="M-12,-34 Q2,-32 14,-38" fill="none" stroke={OUTLINE} strokeWidth={3.8} strokeLinecap="round" />
          ) : (
            <path d="M-20,-38 Q0,-22 20,-38" fill="none" stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
          )}

          {/* Rara's Round Glasses */}
          {st.glasses ? (
            <g transform="translate(0, -86)">
              <circle cx={-34} cy={0} r={27} fill="rgba(255,255,255,0.12)" stroke={OUTLINE} strokeWidth={4.5} />
              <circle cx={34} cy={0} r={27} fill="rgba(255,255,255,0.12)" stroke={OUTLINE} strokeWidth={4.5} />
              <line x1={-7} y1={-2} x2={7} y2={-2} stroke={OUTLINE} strokeWidth={4.5} />
            </g>
          ) : null}

          {/* Hair Cap */}
          {st.spiky ? (
            <path
              d="M-84,-108 C-102,-182 -30,-196 -10,-196 C-2,-228 24,-196 36,-194 C98,-184 102,-142 84,-108 C54,-142 18,-134 0,-138 C-26,-134 -56,-142 -84,-108 Z"
              fill={st.hair}
              stroke={OUTLINE}
              strokeWidth={4.8}
            />
          ) : st.bob ? (
            <>
              <path
                d="M-92,-90 C-98,-168 -48,-204 6,-204 C60,-204 100,-162 92,-90 C76,-126 42,-144 0,-134 C-40,-134 -72,-120 -92,-90 Z"
                fill={st.hair}
                stroke={OUTLINE}
                strokeWidth={4.8}
              />
              {/* Yellow hairclip */}
              <g transform="translate(-52, -142) rotate(-28)">
                <rect x={-22} y={-10} width={44} height={20} rx={8} fill="#F5B935" stroke={OUTLINE} strokeWidth={3.4} />
                <rect x={-10} y={-3} width={20} height={6} rx={3} fill={st.hair} stroke={OUTLINE} strokeWidth={2.2} />
              </g>
            </>
          ) : (
            <path
              d="M-84,-104 C-92,-176 -42,-196 0,-196 C42,-196 92,-176 84,-104 C44,-142 -6,-134 -28,-140 C-56,-136 -74,-120 -84,-104 Z"
              fill={st.hair}
              stroke={OUTLINE}
              strokeWidth={4.8}
            />
          )}
        </g>
      </g>
    </g>
  );
};
