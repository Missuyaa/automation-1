import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ChibiCharacter, CHIBI_POSES } from "../../shared/chibi/ChibiCharacters";
import { Environment2D } from "../../shared/environments/Environment2D";
import type { S02Scene } from "../../shared/types/episode";

const OUTLINE = "#2B1B17";
const RARA_ORANGE = "#E9841E";
const RARA_ACCENT = "#F7A448";
const RARA_SKIN = "#FBDCC6";
const RARA_SKIN_SHADOW = "#EAB998";
const INK_BLUE = "#1D4ED8";

interface StrokeDef {
  points: Array<[number, number]>;
}

const RARA_STROKES: StrokeDef[] = [
  // 0: "R" vertical stem
  { points: [[-140, -48], [-140, 18]] },
  // 1: "R" bowl + diagonal leg
  { points: [[-140, -48], [-104, -48], [-94, -34], [-102, -16], [-140, -14], [-94, 18]] },
  // 2: "a" (first)
  { points: [[-52, -14], [-72, -14], [-78, 4], [-68, 18], [-52, 12], [-50, -12], [-48, 18]] },
  // 3: "r" (second)
  { points: [[-22, -14], [-22, 18], [-22, -2], [-8, -16], [6, -12]] },
  // 4: "a" (second)
  { points: [[44, -14], [24, -14], [18, 4], [28, 18], [44, 12], [46, -12], [48, 18]] },
];

function polylineToSvgD(pts: Array<[number, number]>): string {
  return pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");
}

function polylineLength(pts: Array<[number, number]>): number {
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }
  return Math.max(1, total);
}

function samplePolyline(pts: Array<[number, number]>, u: number): [number, number] {
  const clamped = Math.max(0, Math.min(1, u));
  const total = polylineLength(pts);
  let target = clamped * total;
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i][0] - pts[i - 1][0];
    const dy = pts[i][1] - pts[i - 1][1];
    const segLen = Math.hypot(dx, dy);
    if (target <= segLen || i === pts.length - 1) {
      const ratio = segLen > 0 ? Math.min(1, target / segLen) : 0;
      return [pts[i - 1][0] + dx * ratio, pts[i - 1][1] + dy * ratio];
    }
    target -= segLen;
  }
  return pts[pts.length - 1];
}

function evaluateWritingState(
  phase: "ra_part1" | "ra_part2",
  progress: number
): {
  strokeReveals: number[];
  tipLocal: [number, number];
  liftAmount: number;
  poseLabel: "touch" | "write" | "lift";
} {
  if (phase === "ra_part1") {
    const s0 = interpolate(progress, [0.06, 0.28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const s1 = interpolate(progress, [0.36, 0.66], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const s2 = interpolate(progress, [0.74, 0.96], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

    let tipLocal: [number, number] = RARA_STROKES[0].points[0];
    let liftAmount = 0;
    let poseLabel: "touch" | "write" | "lift" = "write";

    if (progress < 0.06) {
      tipLocal = RARA_STROKES[0].points[0];
      liftAmount = interpolate(progress, [0, 0.06], [0.45, 0]);
      poseLabel = "touch";
    } else if (progress < 0.28) {
      tipLocal = samplePolyline(RARA_STROKES[0].points, s0);
    } else if (progress < 0.36) {
      const m = (progress - 0.28) / 0.08;
      const a = RARA_STROKES[0].points[RARA_STROKES[0].points.length - 1];
      const b = RARA_STROKES[1].points[0];
      tipLocal = [interpolate(m, [0, 1], [a[0], b[0]]), interpolate(m, [0, 1], [a[1], b[1]])];
      liftAmount = Math.sin(m * Math.PI);
      poseLabel = "lift";
    } else if (progress < 0.66) {
      tipLocal = samplePolyline(RARA_STROKES[1].points, s1);
    } else if (progress < 0.74) {
      const m = (progress - 0.66) / 0.08;
      const a = RARA_STROKES[1].points[RARA_STROKES[1].points.length - 1];
      const b = RARA_STROKES[2].points[0];
      tipLocal = [interpolate(m, [0, 1], [a[0], b[0]]), interpolate(m, [0, 1], [a[1], b[1]])];
      liftAmount = Math.sin(m * Math.PI);
      poseLabel = "lift";
    } else {
      tipLocal = samplePolyline(RARA_STROKES[2].points, s2);
    }

    return { strokeReveals: [s0, s1, s2, 0, 0], tipLocal, liftAmount, poseLabel };
  }

  // phase === "ra_part2"
  const s3 = interpolate(progress, [0.08, 0.42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s4 = interpolate(progress, [0.50, 0.84], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  let tipLocal: [number, number] = RARA_STROKES[3].points[0];
  let liftAmount = 0;
  let poseLabel: "touch" | "write" | "lift" = "write";

  if (progress < 0.08) {
    tipLocal = RARA_STROKES[3].points[0];
    liftAmount = interpolate(progress, [0, 0.08], [0.5, 0]);
    poseLabel = "touch";
  } else if (progress < 0.42) {
    tipLocal = samplePolyline(RARA_STROKES[3].points, s3);
  } else if (progress < 0.50) {
    const m = (progress - 0.42) / 0.08;
    const a = RARA_STROKES[3].points[RARA_STROKES[3].points.length - 1];
    const b = RARA_STROKES[4].points[0];
    tipLocal = [interpolate(m, [0, 1], [a[0], b[0]]), interpolate(m, [0, 1], [a[1], b[1]])];
    liftAmount = Math.sin(m * Math.PI);
    poseLabel = "lift";
  } else if (progress <= 0.84) {
    tipLocal = samplePolyline(RARA_STROKES[4].points, s4);
  } else {
    tipLocal = RARA_STROKES[4].points[RARA_STROKES[4].points.length - 1];
    liftAmount = interpolate(progress, [0.84, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    poseLabel = "lift";
  }

  return { strokeReveals: [1, 1, 1, s3, s4], tipLocal, liftAmount, poseLabel };
}

/**
 * Shared Ruled Notebook prop (created in S04E02, reused in S04E05).
 */
export const StudyNotebookProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  writtenProgress?: number;
  strokeReveals?: number[];
  stickerLabel?: string;
  showStarSticker?: boolean;
}> = ({ x, y, scale = 1, writtenProgress = 0, strokeReveals, stickerLabel, showStarSticker }) => {
  const reveals =
    strokeReveals ??
    RARA_STROKES.map((_, i) =>
      interpolate(writtenProgress, [i * 0.2, (i + 1) * 0.2], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    );

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <rect x={-232} y={-152} width={480} height={324} rx={22} fill="rgba(15,23,42,0.16)" />
      <rect x={-240} y={-160} width={480} height={320} rx={20} fill="#3B82F6" stroke={OUTLINE} strokeWidth={5} />
      <rect x={-212} y={-138} width={432} height={276} rx={12} fill="#FFFBEB" stroke={OUTLINE} strokeWidth={3.5} />
      {[-110, -65, -20, 25, 70, 115].map((ry, i) => (
        <rect key={i} x={-252} y={ry - 8} width={32} height={16} rx={8} fill="#94A3B8" stroke={OUTLINE} strokeWidth={3} />
      ))}
      {[-85, -35, 15, 65, 110].map((ly, i) => (
        <line key={i} x1={-190} y1={ly} x2={195} y2={ly} stroke="#BFDBFE" strokeWidth={3} />
      ))}

      {RARA_STROKES.map((st, idx) => {
        const rev = reveals[idx] ?? 0;
        if (rev <= 0.001) return null;
        const len = polylineLength(st.points);
        return (
          <path
            key={idx}
            d={polylineToSvgD(st.points)}
            fill="none"
            stroke={INK_BLUE}
            strokeWidth={7.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={len}
            strokeDashoffset={len * (1 - rev)}
          />
        );
      })}

      {stickerLabel && (
        <g transform="translate(80, -78) rotate(-3)">
          <rect x={-95} y={-34} width={190} height={68} rx={16} fill="#FDE047" stroke={OUTLINE} strokeWidth={4} />
          <text x={0} y={10} textAnchor="middle" fontSize={28} fontWeight={900} fill={OUTLINE} fontFamily="sans-serif">
            {stickerLabel}
          </text>
        </g>
      )}

      {showStarSticker && (
        <g transform="translate(115, -72)">
          <polygon
            points="0,-42 12,-14 42,-12 18,8 26,38 0,20 -26,38 -18,8 -42,-12 -12,-14"
            fill="#FDE047"
            stroke={OUTLINE}
            strokeWidth={4}
          />
        </g>
      )}
    </g>
  );
};

/**
 * Ballpoint Pen prop with origin at the ball tip (0,0).
 */
const BallpointPenProp: React.FC<{
  x: number;
  y: number;
  rotDeg?: number;
  scale?: number;
}> = ({ x, y, rotDeg = -22, scale = 1 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotDeg}) scale(${scale})`}>
    <polygon points="0,0 -15,-38 15,-38" fill="#CBD5E1" stroke={OUTLINE} strokeWidth={3.5} />
    <circle cx={0} cy={1} r={5.5} fill="#475569" stroke={OUTLINE} strokeWidth={2.5} />
    <rect x={-16} y={-78} width={32} height={42} rx={6} fill="#1E40AF" stroke={OUTLINE} strokeWidth={3.5} />
    <rect x={-17} y={-232} width={34} height={156} rx={9} fill="#2563EB" stroke={OUTLINE} strokeWidth={4} />
    <rect x={-9} y={-218} width={9} height={130} rx={4} fill="#60A5FA" opacity={0.55} />
    <rect x={-9} y={-256} width={18} height={26} rx={6} fill="#94A3B8" stroke={OUTLINE} strokeWidth={3.5} />
  </g>
);

/**
 * Rebuilt Oblique Writing Close-Up Hand & Supported Forearm (entering from LEFT edge,
 * matching Rara's left-side seated position in the side shot):
 * - Forearm supported on desk surface (enters naturally from bottom-left edge)
 * - Wrist follows forearm naturally into palm
 * - Relaxed grip: thumb + index finger pinch barrel in front, middle finger supports below
 * - Pen tip stays clearly visible beside the fingers
 */
const ObliqueWritingHandAndPen: React.FC<{
  tipX: number;
  tipY: number;
  penRotDeg: number; // e.g. -22 (tilted up-left toward Rara's shoulder/forearm) or +15 when inspecting
  penScale?: number;
  handScale?: number;
  wristFlexDeg?: number;
}> = ({ tipX, tipY, penRotDeg, penScale = 1.25, handScale = 1.15, wristFlexDeg = 0 }) => {
  const rad = ((penRotDeg - 90) * Math.PI) / 180;
  const axisX = Math.cos(rad);
  const axisY = Math.sin(rad);
  const gripDist = 72 * penScale;
  const gripX = tipX + axisX * gripDist;
  const gripY = tipY + axisY * gripDist;

  // Wrist sits naturally to the bottom-left of the grip (same side as Rara's body!)
  const wristX = gripX - 64 * handScale;
  const wristY = gripY + 42 * handScale;
  // Supported forearm rests on the desk and exits cleanly through the bottom-left frame edge
  const forearmEntryX = -80;
  const forearmEntryY = Math.max(1220, wristY + 260);
  const elbowSupportX = Math.max(110, wristX - 210);
  const elbowSupportY = Math.min(1380, wristY + 115);

  const cuffAngle = (Math.atan2(wristY - elbowSupportY, wristX - elbowSupportX) * 180) / Math.PI;

  return (
    <g>
      {/* 1. Supported Forearm entering from left/bottom-left frame edge */}
      <path
        d={`M ${forearmEntryX} ${forearmEntryY} Q ${elbowSupportX} ${elbowSupportY} ${wristX} ${wristY}`}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={96 * handScale}
        strokeLinecap="round"
      />
      <path
        d={`M ${forearmEntryX} ${forearmEntryY} Q ${elbowSupportX} ${elbowSupportY} ${wristX} ${wristY}`}
        fill="none"
        stroke={RARA_ORANGE}
        strokeWidth={84 * handScale}
        strokeLinecap="round"
      />
      {/* Readable Sleeve Cuff */}
      <g transform={`translate(${wristX}, ${wristY}) rotate(${cuffAngle}) scale(${handScale})`}>
        <rect x={-22} y={-46} width={34} height={92} rx={14} fill={RARA_ACCENT} stroke={OUTLINE} strokeWidth={4.5} />
      </g>

      {/* 2. Back Hand Layer: Wrist -> Palm -> Middle finger supporting barrel from below */}
      <g transform={`translate(${gripX}, ${gripY}) rotate(${wristFlexDeg}) scale(${handScale})`}>
        {/* Wrist & Palm */}
        <path
          d="M -64 42 C -38 56 4 50 20 26 C 32 8 18 -20 -8 -24 C -32 -26 -62 -2 -64 42 Z"
          fill={RARA_SKIN}
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Middle finger supporting barrel from below */}
        <path
          d="M 10 10 C 28 16 42 8 36 -5 C 30 -16 10 -14 -2 -4 Z"
          fill={RARA_SKIN_SHADOW}
          stroke={OUTLINE}
          strokeWidth={4}
        />
        {/* Simplified tucked ring & pinky */}
        <ellipse cx={6} cy={26} rx={14} ry={9} fill={RARA_SKIN_SHADOW} stroke={OUTLINE} strokeWidth={3.5} />
        <ellipse cx={-10} cy={34} rx={12} ry={8} fill={RARA_SKIN_SHADOW} stroke={OUTLINE} strokeWidth={3.5} />
      </g>

      {/* 3. Pen attached at tip */}
      <BallpointPenProp x={tipX} y={tipY} rotDeg={penRotDeg} scale={penScale} />

      {/* 4. Front Hand Layer: Index finger + Thumb pinching barrel near tip (tip stays visible!) */}
      <g transform={`translate(${gripX}, ${gripY}) rotate(${wristFlexDeg}) scale(${handScale})`}>
        {/* Index finger arching over top of barrel */}
        <path
          d="M -14 -16 C 4 -32 28 -22 30 -6 C 31 4 14 8 0 -2 Z"
          fill={RARA_SKIN}
          stroke={OUTLINE}
          strokeWidth={4}
        />
        {/* Thumb pinching from front-left */}
        <path
          d="M -30 16 C -14 22 8 16 12 4 C 14 -6 -2 -10 -18 -2 Z"
          fill={RARA_SKIN}
          stroke={OUTLINE}
          strokeWidth={4}
        />
      </g>
    </g>
  );
};

/**
 * Enlarged Cross-Section of Metal Tip (S04E02 s4 & s5):
 * Seated ball with small bottom arc exposed, thin blue coat of ink traveling
 * on its surface to the contact point.
 */
const PenTipCutaway: React.FC<{
  liftProgress: number;
  ballRotDeg: number;
  inkCoatProgress: number;
  trailLength: number;
}> = ({ liftProgress, ballRotDeg, inkCoatProgress, trailLength }) => {
  const penY = interpolate(liftProgress, [0, 1], [0, -110], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const contactX = 330 + trailLength;

  return (
    <AbsoluteFill style={{ backgroundColor: "#E0F2FE" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <rect width={1080} height={1920} fill="#E0F2FE" />
        <rect x={52} y={295} width={976} height={1075} rx={40} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={6} />

        {/* Labels */}
        <g transform="translate(540, 385)">
          <rect x={-415} y={-36} width={260} height={58} rx={18} fill="#DBEAFE" stroke={INK_BLUE} strokeWidth={3} />
          <text x={-285} y={3} textAnchor="middle" fontSize={24} fontWeight={900} fill="#1E3A8A" fontFamily="sans-serif">
            Tabung Tinta
          </text>
          <rect x={-130} y={-36} width={260} height={58} rx={18} fill="#FEE2E2" stroke="#DC2626" strokeWidth={3} />
          <text x={0} y={3} textAnchor="middle" fontSize={24} fontWeight={900} fill="#991B1B" fontFamily="sans-serif">
            Bola di Ujung
          </text>
          <rect x={155} y={-36} width={260} height={58} rx={18} fill="#FEF3C7" stroke="#D97706" strokeWidth={3} />
          <text x={285} y={3} textAnchor="middle" fontSize={24} fontWeight={900} fill="#92400E" fontFamily="sans-serif">
            Garis Tinta
          </text>
        </g>

        {/* Paper */}
        <rect x={110} y={1110} width={860} height={95} rx={12} fill="#FFFBEB" stroke={OUTLINE} strokeWidth={4.5} />
        <text x={930} y={1175} textAnchor="end" fontSize={24} fontWeight={800} fill="#92400E" fontFamily="sans-serif">
          Kertas
        </text>

        {trailLength > 1 && (
          <line x1={330} y1={1110} x2={330 + trailLength} y2={1110} stroke={INK_BLUE} strokeWidth={11} strokeLinecap="round" />
        )}

        <g transform={`translate(${contactX}, ${1030 + penY})`}>
          <path
            d="M -108 -385 L 108 -385 L 108 -210 L 62 34 L -62 34 L -108 -210 Z"
            fill="#E2E8F0"
            stroke={OUTLINE}
            strokeWidth={6}
          />
          <rect x={-44} y={-375} width={88} height={225} rx={14} fill={INK_BLUE} stroke={OUTLINE} strokeWidth={4} />
          <polygon points="-44,-155 44,-155 32,20 -32,20" fill={INK_BLUE} />

          {/* Seated Ball with thin blue coat of ink traveling to contact point */}
          <g transform={`translate(0, 34) rotate(${ballRotDeg})`}>
            <circle cx={0} cy={0} r={46} fill="#CBD5E1" stroke={OUTLINE} strokeWidth={5} />
            <path
              d="M -43 -14 A 45 45 0 0 1 43 -14"
              fill="none"
              stroke={INK_BLUE}
              strokeWidth={10}
              strokeLinecap="round"
              opacity={0.4 + 0.6 * inkCoatProgress}
            />
            <circle cx={0} cy={-26} r={8.5} fill="#DC2626" stroke={OUTLINE} strokeWidth={2.5} />
            <line x1={-15} y1={4} x2={15} y2={4} stroke="#64748B" strokeWidth={3.5} strokeLinecap="round" />
          </g>

          {/* Crimped socket lips */}
          <path d="M -64 26 Q -56 54 -36 58 L -32 42 Q -46 38 -48 22 Z" fill="#94A3B8" stroke={OUTLINE} strokeWidth={3.5} />
          <path d="M 64 26 Q 56 54 36 58 L 32 42 Q 46 38 48 22 Z" fill="#94A3B8" stroke={OUTLINE} strokeWidth={3.5} />
        </g>

        <g transform="translate(540, 1275)">
          <rect x={-440} y={-42} width={880} height={82} rx={22} fill="#FEF9C3" stroke="#CA8A04" strokeWidth={3.5} />
          <text x={0} y={8} textAnchor="middle" fontSize={23} fontWeight={900} fill="#713F12" fontFamily="sans-serif">
            {liftProgress > 0.2
              ? "Pulpen diangkat, garis berhenti"
              : "Bola berputar membawa lapisan tipis tinta ke kertas"}
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const S04E02Scene: React.FC<{
  scene: S02Scene;
  sceneDurationFrames: number;
  speechEnergy: number;
}> = ({ scene, speechEnergy }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const nbX = 585;
  const nbY = 895;
  const nbScale = 1.48;

  // Beat 1: Brief side shot establishing Rara seated at desk (0..1.05s),
  // then close oblique view from writing-hand side while she writes "Ra" (1.05..2.35s+)
  if (scene.id === "s04e02-s1") {
    if (t < 1.05) {
      return (
        <AbsoluteFill>
          <Environment2D location="study-area" panX={0} />
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
            {/* Rara seated on the left of the desk, Lalisya observing on the right */}
            <ChibiCharacter
              id="rara"
              x={315}
              y={1285}
              scale={1.18}
              posture="standing"
              pose={{ ...CHIBI_POSES.standing_hold_prop, lookX: 0.45, lookY: 0.35 }}
              expression="neutral"
              isSpeaking={false}
              speechLevel={0}
              frame={frame}
            />
            <ChibiCharacter
              id="lalisya"
              x={775}
              y={1285}
              scale={1.18}
              posture="standing"
              pose={{ ...CHIBI_POSES.standing_idle, lookX: -0.45, lookY: 0.25 }}
              expression="curious"
              isSpeaking={false}
              speechLevel={0}
              frame={frame}
            />
            {/* Desk */}
            <rect x={110} y={1315} width={860} height={36} rx={12} fill="#D97706" stroke={OUTLINE} strokeWidth={5} />
            <StudyNotebookProp x={495} y={1255} scale={0.58} strokeReveals={[0, 0, 0, 0, 0]} />
            <BallpointPenProp x={425} y={1245} rotDeg={-20} scale={0.55} />
          </svg>
        </AbsoluteFill>
      );
    }

    const writeP = interpolate(t, [1.05, 2.35], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const { strokeReveals, tipLocal, liftAmount } = evaluateWritingState("ra_part1", writeP);
    const tipX = nbX + tipLocal[0] * nbScale;
    const tipY = nbY + tipLocal[1] * nbScale - liftAmount * 22;
    const wristFlex = Math.sin(writeP * 18) * 3;

    return (
      <AbsoluteFill style={{ backgroundColor: "#FEF3C7" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <rect width={1080} height={1920} fill="#D97706" />
          <rect x={0} y={0} width={1080} height={350} fill="#FEF3C7" stroke={OUTLINE} strokeWidth={5} />
          <rect x={0} y={335} width={1080} height={24} fill="#B45309" opacity={0.4} />
          <StudyNotebookProp x={nbX} y={nbY} scale={nbScale} strokeReveals={strokeReveals} />
          <ObliqueWritingHandAndPen
            tipX={tipX}
            tipY={tipY}
            penRotDeg={-22}
            penScale={1.22}
            handScale={1.12}
            wristFlexDeg={wristFlex}
          />
        </svg>
      </AbsoluteFill>
    );
  }

  // Beat 2: Rara lifts the same pen and turns it slightly toward Lalisya
  if (scene.id === "s04e02-s2") {
    const liftP = interpolate(t, [0.1, 0.9], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const tipX = interpolate(liftP, [0, 1], [540, 625]);
    const tipY = interpolate(liftP, [0, 1], [940, 770]);
    const penRot = interpolate(liftP, [0, 1], [-22, -4]);

    return (
      <AbsoluteFill style={{ backgroundColor: "#FEF3C7" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <rect width={1080} height={1920} fill="#D97706" />
          <g opacity={0.92}>
            <StudyNotebookProp x={nbX} y={1140} scale={1.38} strokeReveals={[1, 1, 1, 0, 0]} />
          </g>
          <ObliqueWritingHandAndPen
            tipX={tipX}
            tipY={tipY}
            penRotDeg={penRot}
            penScale={1.65}
            handScale={1.42}
            wristFlexDeg={-6 * liftP}
          />
          {liftP > 0.65 && (
            <g transform={`translate(${tipX}, ${tipY + 4})`}>
              <circle cx={0} cy={0} r={44} fill="none" stroke="#EF4444" strokeWidth={6} strokeDasharray="12 8" />
              <rect x={64} y={-30} width={235} height={58} rx={18} fill="#FEF3C7" stroke={OUTLINE} strokeWidth={3.5} />
              <text x={181} y={8} textAnchor="middle" fontSize={25} fontWeight={900} fill={OUTLINE} fontFamily="sans-serif">
                Bola Kecil!
              </text>
            </g>
          )}
        </svg>
      </AbsoluteFill>
    );
  }

  // Beat 3: Original S02 opener ("Maksudnya gimana sih? Mari kita bahas!")
  if (scene.id === "s04e02-s3") {
    return (
      <AbsoluteFill>
        <Environment2D location="study-area" panX={0} />
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <ChibiCharacter
            id="lalisya"
            x={540}
            y={1285}
            scale={1.42}
            posture="standing"
            pose={{ ...CHIBI_POSES.standing_point, lookX: 0, lookY: 0 }}
            expression="curious"
            isSpeaking={speechEnergy > 0.05}
            speechLevel={speechEnergy}
            frame={frame}
          />
          <rect x={110} y={1315} width={860} height={34} rx={12} fill="#D97706" stroke={OUTLINE} strokeWidth={5} />
          <StudyNotebookProp x={450} y={1285} scale={0.44} strokeReveals={[1, 1, 1, 0, 0]} />
          <BallpointPenProp x={630} y={1295} rotDeg={-68} scale={0.62} />
        </svg>
      </AbsoluteFill>
    );
  }

  // Beat 4: Enlarged cross-section — ball rolls & thin blue coat of ink travels to contact point
  if (scene.id === "s04e02-s4") {
    const ballRot = interpolate(t, [0.3, 5.2], [0, 640], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const inkCoat = interpolate(t, [1.5, 3.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const trailLen = interpolate(t, [2.2, 5.2], [0, 380], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

    return <PenTipCutaway liftProgress={0} ballRotDeg={ballRot} inkCoatProgress={inkCoat} trailLength={trailLen} />;
  }

  // Beat 5: Rara reacts ("Oh, pantes garisnya ngikutin ujung pulpen!") with cutaway lift
  if (scene.id === "s04e02-s5") {
    const liftP = interpolate(t, [0.2, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return <PenTipCutaway liftProgress={liftP} ballRotDeg={640} inkCoatProgress={1} trailLength={380} />;
  }

  // Beat 6: Return to same oblique close-up; "Ra" still on page; Rara finishes "ra",
  // lifts pen, and slides notebook toward Lalisya (to the right); hold on finished "Rara"
  const finishP = interpolate(t, [0.15, 1.35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const slideX = interpolate(t, [1.45, 2.15], [0, 75], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const { strokeReveals, tipLocal, liftAmount } = evaluateWritingState("ra_part2", finishP);
  const tipX = nbX + tipLocal[0] * nbScale + liftAmount * 65 + slideX * 0.2;
  const tipY = nbY + tipLocal[1] * nbScale - liftAmount * 55;

  return (
    <AbsoluteFill style={{ backgroundColor: "#FEF3C7" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <rect width={1080} height={1920} fill="#D97706" />
        <rect x={0} y={0} width={1080} height={350} fill="#FEF3C7" stroke={OUTLINE} strokeWidth={5} />
        <rect x={0} y={335} width={1080} height={24} fill="#B45309" opacity={0.4} />

        <StudyNotebookProp x={nbX + slideX} y={nbY} scale={nbScale} strokeReveals={strokeReveals} />

        {t < 1.55 && (
          <ObliqueWritingHandAndPen
            tipX={tipX}
            tipY={tipY}
            penRotDeg={-22 + liftAmount * 8}
            penScale={1.22}
            handScale={1.12}
            wristFlexDeg={0}
          />
        )}
      </svg>
    </AbsoluteFill>
  );
};
