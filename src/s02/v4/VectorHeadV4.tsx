import React from "react";
import type { ViewDirection } from "../mesh/locomotionController";
import { V4_PALETTE, type V4Expression, type V4MouthShape } from "./v4Palette";

export interface V4HeadProps {
  view: ViewDirection;
  expression: V4Expression;
  blink: number; // 0..1
  lookX: number; // -1..1
  lookY?: number; // -1..1
  speechEnergy: number; // 0..1
  isSpeaking: boolean;
  x: number;
  y: number;
  angleRad: number;
  hairSwayDeg?: number;
}

const C = V4_PALETTE;

const HairClipV4: React.FC<{ x: number; y: number; rot?: number; scale?: number }> = ({
  x,
  y,
  rot = -28,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {/* Outer clip body */}
    <path
      d="M-16,-6 C-19,-1 -19,4 -15,7 L13,11 C20,12 22,5 22,0 C22,-5 20,-12 13,-11 Z"
      fill={C.hairclip}
      stroke={C.outline}
      strokeWidth={2.4}
      strokeLinejoin="round"
    />
    {/* Subtle bottom bevel */}
    <path d="M-14,5 L14,9 C18,9 20,5 20,2" fill="none" stroke={C.hairclipShadow} strokeWidth={2} strokeLinecap="round" />
    {/* Hollow cutout */}
    <path
      d="M-7,-2.2 L9,-4.5 C12.5,-4.8 13,-2 13,0 C13,2 12.5,4.8 9,4.5 L-7,2.2 Z"
      fill={C.hairBase}
      stroke={C.outline}
      strokeWidth={1.7}
    />
  </g>
);

/**
 * High-detail cartoon eye without heavy bottom "glasses" outline.
 * Thick curved upper eyelash + wing, gradient iris, pupil, and dual specular highlights.
 */
const EyeV4: React.FC<{
  cx: number;
  cy: number;
  rx?: number;
  ry?: number;
  blink: number;
  lookX: number;
  lookY: number;
  mirrorWing?: boolean;
}> = ({ cx, cy, rx = 13.5, ry = 15, blink, lookX, lookY, mirrorWing = false }) => {
  const openH = Math.max(0.06, 1 - blink * 0.94);
  const px = lookX * 3.2;
  const py = lookY * 2.2;
  const wingDir = mirrorWing ? -1 : 1;

  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {/* Soft sclera */}
      <path
        d={`M${-rx},${2 * openH} C${-rx},${-ry * openH} ${rx},${-ry * openH} ${rx},${2 * openH} C${rx},${ry * 0.95 * openH} ${-rx},${ry * 0.95 * openH} ${-rx},${2 * openH} Z`}
        fill="#FFFDFB"
        stroke="rgba(43,27,23,0.38)"
        strokeWidth={1.3}
      />
      {/* Upper sclera subtle shadow */}
      <path
        d={`M${-rx + 1},${-2 * openH} C${-rx * 0.6},${-ry * 0.92 * openH} ${rx * 0.6},${-ry * 0.92 * openH} ${rx - 1},${-2 * openH}`}
        fill="rgba(217,141,87,0.16)"
      />
      {blink < 0.72 ? (
        <g>
          {/* Brown iris */}
          <ellipse cx={px} cy={1.5 + py} rx={rx * 0.64} ry={ry * 0.72 * openH} fill={C.eyeIrisTop} />
          <ellipse cx={px} cy={3 + py} rx={rx * 0.56} ry={ry * 0.54 * openH} fill={C.eyeIrisBot} />
          {/* Pupil */}
          <ellipse cx={px} cy={2 + py} rx={rx * 0.36} ry={ry * 0.42 * openH} fill={C.eyePupil} />
          {/* Dual crisp highlights */}
          <circle cx={px - rx * 0.25} cy={-ry * 0.28 * openH + py} r={3.6} fill="#FFFFFF" />
          <circle cx={px + rx * 0.22} cy={ry * 0.24 * openH + py} r={1.6} fill="#FFFFFF" />
        </g>
      ) : null}
      {/* Thick expressive upper eyelash + outer wing */}
      <path
        d={`M${-rx - 1.5},${1.5 * openH} C${-rx * 0.85},${-ry * 1.12 * openH} ${rx * 0.85},${-ry * 1.12 * openH} ${rx + 2},${1.5 * openH}`}
        fill="none"
        stroke={C.outline}
        strokeWidth={3.6}
        strokeLinecap="round"
      />
      <path
        d={`M${wingDir * (rx - 0.5)},${-3.5 * openH} Q${wingDir * (rx + 5.5)},${-7.5 * openH} ${wingDir * (rx + 7.5)},${-11 * openH}`}
        fill="none"
        stroke={C.outline}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
    </g>
  );
};

function resolveMouthShape(
  expression: V4Expression,
  isSpeaking: boolean,
  speechEnergy: number
): V4MouthShape {
  if (isSpeaking) {
    if (speechEnergy > 0.58) return "open-aa";
    if (speechEnergy > 0.34) return "open-ee-teeth";
    if (speechEnergy > 0.14) return "open-oh";
    return "closed-smile";
  }
  switch (expression) {
    case "happy":
    case "excited":
      return "open-ee-teeth";
    case "laughing":
      return "laugh-wide";
    case "surprised":
      return "open-oh";
    case "confused":
    case "concerned":
      return "concerned-curve";
    case "curious":
    case "thinking":
      return "curious-small";
    case "talking":
      return "open-aa";
    default:
      return "closed-smile";
  }
}

const MouthV4: React.FC<{ shape: V4MouthShape; x: number; y: number; scaleX?: number }> = ({
  shape,
  x,
  y,
  scaleX = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scaleX}, 1)`}>
    {shape === "closed-smile" ? (
      <>
        <path d="M-13,-1 C-6,6 6,6 13,-1" fill="none" stroke={C.outline} strokeWidth={2.5} strokeLinecap="round" />
        <path d="M-14,-2.5 L-11.5,0.5 M14,-2.5 L11.5,0.5" stroke={C.outline} strokeWidth={2} strokeLinecap="round" />
      </>
    ) : null}
    {shape === "closed-neutral" ? (
      <path d="M-9,0 Q0,2 9,0" fill="none" stroke={C.outline} strokeWidth={2.4} strokeLinecap="round" />
    ) : null}
    {shape === "curious-small" ? (
      <path d="M-7,1 Q1,3 8,-1" fill="none" stroke={C.outline} strokeWidth={2.4} strokeLinecap="round" />
    ) : null}
    {shape === "concerned-curve" ? (
      <path d="M-9,3 Q0,-2 9,3" fill="none" stroke={C.outline} strokeWidth={2.4} strokeLinecap="round" />
    ) : null}
    {shape === "open-oh" ? (
      <g>
        <ellipse cx={0} cy={2} rx={6.5} ry={8.5} fill={C.mouthInner} stroke={C.outline} strokeWidth={2.3} />
        <ellipse cx={0} cy={6.5} rx={4} ry={2.5} fill={C.tongue} />
      </g>
    ) : null}
    {shape === "open-aa" ? (
      <g>
        <path d="M-11,-2 Q0,-4 11,-2 C12,8 7,12 0,12 C-7,12 -12,8 -11,-2 Z" fill={C.mouthInner} stroke={C.outline} strokeWidth={2.3} />
        <path d="M-9,-1 Q0,1 9,-1 L8,2 Q0,3 -8,2 Z" fill={C.teeth} />
        <ellipse cx={0} cy={8} rx={6.5} ry={3.2} fill={C.tongue} />
      </g>
    ) : null}
    {shape === "open-ee-teeth" ? (
      <g>
        <path d="M-14,-2 Q0,-3 14,-2 C13,8 7,12 0,12 C-7,12 -13,8 -14,-2 Z" fill={C.mouthInner} stroke={C.outline} strokeWidth={2.3} />
        <path d="M-11,-1.5 Q0,0 11,-1.5 L10,3 Q0,4 -10,3 Z" fill={C.teeth} />
        <ellipse cx={0} cy={8} rx={7} ry={3} fill={C.tongue} />
      </g>
    ) : null}
    {shape === "laugh-wide" ? (
      <g>
        <path d="M-16,-3 Q0,-4 16,-3 C15,11 8,16 0,16 C-8,16 -15,11 -16,-3 Z" fill={C.mouthInner} stroke={C.outline} strokeWidth={2.4} />
        <path d="M-13,-2 Q0,0 13,-2 L11,3.5 Q0,4.5 -11,3.5 Z" fill={C.teeth} />
        <ellipse cx={0} cy={10} rx={8.5} ry={4.2} fill={C.tongue} />
      </g>
    ) : null}
  </g>
);

/**
 * Separate Rear Hair layer so waving arms can sit in front of rear hair without passing behind the head.
 */
export const VectorRearHairV4: React.FC<{
  view: ViewDirection;
  x: number;
  y: number;
  angleRad: number;
  hairSwayDeg?: number;
}> = ({ view, x, y, angleRad, hairSwayDeg = 0 }) => {
  const deg = (angleRad * 180) / Math.PI;
  if (view === "back") return null;

  const dir = view === "profile-left" || view === "three-quarter-left" ? -1 : 1;
  const isFront = view === "front";

  return (
    <g transform={`translate(${x}, ${y}) rotate(${deg + hairSwayDeg * 0.4})`}>
      {isFront ? (
        <g transform="translate(0, -56)">
          {/* Lush rear wavy bob silhouette matching girl-turnaround.png */}
          <path
            d="M-64,-58 C-78,-34 -80,0 -84,22 C-86,36 -74,48 -56,48 C-40,48 -24,42 0,42 C24,42 40,48 56,48 C74,48 86,36 84,22 C80,0 78,-34 64,-58 Z"
            fill={C.hairDark}
            stroke={C.outline}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {/* Curved inner bob tips */}
          <path d="M-74,26 C-68,38 -56,42 -44,38" fill="none" stroke={C.outline} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M74,26 C68,38 56,42 44,38" fill="none" stroke={C.outline} strokeWidth={2.2} strokeLinecap="round" />
        </g>
      ) : (
        <g transform={`translate(0, -56) scale(${dir}, 1)`}>
          <path
            d="M-54,-56 C-74,-32 -78,4 -76,28 C-74,42 -54,50 -28,46 C-12,44 10,44 26,34 C12,18 -14,-24 -54,-56 Z"
            fill={C.hairDark}
            stroke={C.outline}
            strokeWidth={3}
            strokeLinejoin="round"
          />
        </g>
      )}
    </g>
  );
};

export const VectorHeadV4: React.FC<V4HeadProps> = ({
  view,
  expression,
  blink,
  lookX,
  lookY = 0,
  speechEnergy,
  isSpeaking,
  x,
  y,
  angleRad,
  hairSwayDeg = 0,
}) => {
  const deg = (angleRad * 180) / Math.PI;
  const effectiveLookY = expression === "thinking" ? -0.55 : lookY;
  const mouthShape = resolveMouthShape(expression, isSpeaking, speechEnergy);

  return (
    <g transform={`translate(${x}, ${y}) rotate(${deg})`}>
      {/* Neck with subtle chin shadow */}
      <path
        d="M-12,-24 L12,-24 L13,22 C13,26 -13,26 -13,22 Z"
        fill={C.skin}
        stroke={C.outline}
        strokeWidth={2.8}
      />
      <path d="M-11,-14 Q0,-3 11,-14 L11,-8 Q0,2 -11,-8 Z" fill={C.skinShadow} opacity={0.6} />

      {/* BACK VIEW */}
      {view === "back" ? (
        <g transform={`translate(0, -56) rotate(${hairSwayDeg * 0.35})`}>
          <HairClipV4 x={68} y={-10} rot={18} scale={0.95} />
          <path
            d="M-68,-58 C-88,-24 -88,16 -76,36 C-62,54 -28,50 0,50 C28,50 62,54 76,36 C88,16 88,-24 68,-58 C44,-88 -44,-88 -68,-58 Z"
            fill={C.hairBase}
            stroke={C.outline}
            strokeWidth={3.2}
          />
          {/* Layered hair waves & glossy highlights */}
          <path d="M-46,-42 C-20,-58 10,-52 24,-28" fill="none" stroke={C.hairHighlight} strokeWidth={5.5} strokeLinecap="round" />
          <path d="M12,-54 C42,-48 58,-28 64,2" fill="none" stroke={C.hairHighlight} strokeWidth={4.5} strokeLinecap="round" />
          <path d="M-48,14 C-38,34 -24,46 -12,48 M-8,8 C-4,30 -2,44 2,48 M22,12 C32,34 24,46 14,48" fill="none" stroke={C.hairDark} strokeWidth={2.8} strokeLinecap="round" />
        </g>
      ) : null}

      {/* FRONT VIEW */}
      {view === "front" ? (
        <g transform="translate(0, -56)">
          {/* Ears with inner contour */}
          {[-53, 53].map((ex, idx) => (
            <g key={idx} transform={`translate(${ex}, 4)`}>
              <ellipse cx={0} cy={0} rx={10.5} ry={14.5} fill={C.skin} stroke={C.outline} strokeWidth={2.6} />
              <path
                d={idx === 0 ? "M2,-6 C-4,-4 -4,6 2,7" : "M-2,-6 C4,-4 4,6 -2,7"}
                fill="none"
                stroke={C.skinShadow}
                strokeWidth={2.2}
                strokeLinecap="round"
              />
            </g>
          ))}

          {/* Organic Face Contour (soft cheeks + gentle chin) */}
          <path
            d="M-50,-14 C-52,-48 -28,-62 0,-62 C28,-62 52,-48 50,-14 C52,16 32,43 0,45 C-32,43 -52,16 -50,-14 Z"
            fill={C.skin}
            stroke={C.outline}
            strokeWidth={3}
          />
          {/* Subtle jawline highlight */}
          <path d="M-24,38 Q0,43 24,38" fill="none" stroke={C.skinLight} strokeWidth={2.2} opacity={0.6} strokeLinecap="round" />

          {/* Rosy Cheek Blush */}
          <ellipse cx={-32} cy={14} rx={10} ry={5} fill={C.blush} opacity={0.52} />
          <ellipse cx={32} cy={14} rx={10} ry={5} fill={C.blush} opacity={0.52} />

          {/* Expressive Eyes */}
          <EyeV4 cx={-23} cy={-2} blink={blink} lookX={lookX} lookY={effectiveLookY} mirrorWing />
          <EyeV4 cx={23} cy={-2} blink={blink} lookX={lookX} lookY={effectiveLookY} />

          {/* Independent Eyebrows */}
          {expression === "confused" || expression === "concerned" ? (
            <>
              <path d="M-36,-22 Q-24,-29 -12,-21" fill="none" stroke={C.outline} strokeWidth={3.5} strokeLinecap="round" />
              <path d="M12,-19 Q24,-23 36,-27" fill="none" stroke={C.outline} strokeWidth={3.5} strokeLinecap="round" />
            </>
          ) : expression === "surprised" || expression === "excited" ? (
            <>
              <path d="M-36,-28 Q-24,-37 -12,-28" fill="none" stroke={C.outline} strokeWidth={3.5} strokeLinecap="round" />
              <path d="M12,-28 Q24,-37 36,-28" fill="none" stroke={C.outline} strokeWidth={3.5} strokeLinecap="round" />
            </>
          ) : expression === "curious" ? (
            <>
              <path d="M-36,-24 Q-24,-30 -12,-24" fill="none" stroke={C.outline} strokeWidth={3.5} strokeLinecap="round" />
              <path d="M12,-27 Q24,-35 36,-26" fill="none" stroke={C.outline} strokeWidth={3.5} strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M-35,-23 Q-23,-29 -12,-23" fill="none" stroke={C.outline} strokeWidth={3.5} strokeLinecap="round" />
              <path d="M12,-23 Q23,-29 35,-23" fill="none" stroke={C.outline} strokeWidth={3.5} strokeLinecap="round" />
            </>
          )}

          {/* Nose (subtle bridge + tip) */}
          <path d="M-3,11 C-1,15 2,15 4,11" fill="none" stroke={C.skinShadow} strokeWidth={2.4} strokeLinecap="round" />
          <circle cx={0} cy={12} r={1.3} fill={C.skinLight} opacity={0.7} />

          {/* Mouth */}
          <MouthV4 shape={mouthShape} x={0} y={26} />

          {/* Main Hair Crown, Sweeping Fringe & Side Locks */}
          <path
            d="M-64,-12 C-68,-64 -32,-92 4,-92 C40,-92 70,-60 64,-12 C62,-32 48,-48 30,-48 C14,-34 -4,-30 -24,-40 C-44,-36 -56,-22 -64,-12 Z"
            fill={C.hairBase}
            stroke={C.outline}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {/* Side framing locks */}
          <path
            d="M-64,-16 C-72,6 -68,26 -54,36 C-56,20 -54,4 -50,-10 Z"
            fill={C.hairBase}
            stroke={C.outline}
            strokeWidth={2.6}
          />
          <path
            d="M64,-16 C72,6 68,26 54,36 C56,20 54,4 50,-10 Z"
            fill={C.hairBase}
            stroke={C.outline}
            strokeWidth={2.6}
          />
          {/* Layered glossy hair highlights */}
          <path d="M-28,-62 C-4,-70 22,-66 40,-50" fill="none" stroke={C.hairHighlight} strokeWidth={4.8} strokeLinecap="round" />
          <path d="M-46,-46 C-34,-54 -20,-54 -10,-46" fill="none" stroke={C.hairHighlight} strokeWidth={3.5} strokeLinecap="round" />
          {/* Signature Yellow Hairclip on Lalisya's right temple (viewer's left) */}
          <HairClipV4 x={-35} y={-41} rot={-28} />
        </g>
      ) : null}

      {/* THREE-QUARTER & PROFILE VIEWS */}
      {view !== "front" && view !== "back" ? (
        <g transform="translate(0, -56)">
          {(() => {
            const dir = view === "profile-left" || view === "three-quarter-left" ? -1 : 1;
            const isProfile = view === "profile-right" || view === "profile-left";
            const showClip = view === "profile-right" || view === "three-quarter-right";

            return (
              <g transform={`scale(${dir}, 1)`}>
                {/* Face Contour */}
                {isProfile ? (
                  <path
                    d="M-22,-54 C14,-58 34,-40 37,-18 L39,-4 L49,6 C50,11 43,14 39,14 L41,24 C39,40 16,45 -6,44 C-26,42 -32,12 -22,-54 Z"
                    fill={C.skin}
                    stroke={C.outline}
                    strokeWidth={3}
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M-42,-16 C-42,-54 -14,-62 12,-60 C42,-58 50,-32 47,-10 C48,18 32,42 4,45 C-28,45 -42,18 -42,-16 Z"
                    fill={C.skin}
                    stroke={C.outline}
                    strokeWidth={3}
                  />
                )}

                {/* Cheek blush */}
                <ellipse cx={isProfile ? 17 : 22} cy={14} rx={9} ry={4.5} fill={C.blush} opacity={0.52} />

                {/* Eye(s) */}
                {isProfile ? (
                  <EyeV4 cx={26} cy={-4} rx={10.5} ry={14} blink={blink} lookX={0.3} lookY={effectiveLookY} />
                ) : (
                  <>
                    <EyeV4 cx={-2} cy={-2} rx={12.5} ry={14.5} blink={blink} lookX={0.25} lookY={effectiveLookY} mirrorWing />
                    <EyeV4 cx={34} cy={-3} rx={9.5} ry={13.5} blink={blink} lookX={0.25} lookY={effectiveLookY} />
                    <path d="M36,11 C42,14 41,16 37,17" fill="none" stroke={C.skinShadow} strokeWidth={2.4} strokeLinecap="round" />
                  </>
                )}

                {/* Eyebrows */}
                <path
                  d={isProfile ? "M16,-24 Q26,-29 36,-23" : "M-12,-23 Q-1,-29 10,-23 M26,-23 Q34,-28 42,-22"}
                  fill="none"
                  stroke={C.outline}
                  strokeWidth={3.3}
                  strokeLinecap="round"
                />

                {/* Mouth */}
                <MouthV4
                  shape={mouthShape}
                  x={isProfile ? 34 : 18}
                  y={26}
                  scaleX={isProfile ? 0.65 : 0.88}
                />

                {/* Visible Ear */}
                <g transform={`translate(${isProfile ? -8 : -25}, 6)`}>
                  <ellipse cx={0} cy={0} rx={10} ry={14} fill={C.skin} stroke={C.outline} strokeWidth={2.6} />
                  <path d="M2,-6 C-3,-4 -3,6 2,7" fill="none" stroke={C.skinShadow} strokeWidth={2.1} strokeLinecap="round" />
                </g>

                {/* Layered Flowing Hair Cap + Side Lock */}
                <path
                  d={
                    isProfile
                      ? "M-60,26 C-72,-18 -48,-66 2,-76 C28,-78 44,-58 40,-38 C28,-46 14,-34 -2,-26 C-16,-16 -20,14 -26,38 C-40,42 -54,36 -60,26 Z"
                      : "M-62,26 C-74,-18 -46,-68 6,-78 C36,-80 54,-56 50,-34 C36,-46 16,-36 -4,-30 C-20,-20 -26,14 -34,38 C-46,42 -56,36 -62,26 Z"
                  }
                  fill={C.hairBase}
                  stroke={C.outline}
                  strokeWidth={3}
                  strokeLinejoin="round"
                />
                <path d="M-28,-56 C0,-68 20,-60 32,-46" fill="none" stroke={C.hairHighlight} strokeWidth={4.8} strokeLinecap="round" />
                <path d="M-46,8 C-42,24 -36,34 -28,38" fill="none" stroke={C.hairDark} strokeWidth={2.5} strokeLinecap="round" />

                {/* Asymmetric Yellow Hairclip ONLY on Lalisya's right side */}
                {showClip ? <HairClipV4 x={-16} y={-35} rot={-22} scale={0.95} /> : null}
              </g>
            );
          })()}
        </g>
      ) : null}
    </g>
  );
};
