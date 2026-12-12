import React, { useId } from "react";
import type { ChibiCharacterId } from "./InteractionTimeline";

export type HairViewAngle =
  | "front"
  | "three_quarter_left"
  | "three_quarter_right"
  | "side_left"
  | "side_right";

export function resolveHairViewAngle(lookX: number): HairViewAngle {
  if (lookX <= -0.72) return "side_left";
  if (lookX < -0.22) return "three_quarter_left";
  if (lookX >= 0.72) return "side_right";
  if (lookX > 0.22) return "three_quarter_right";
  return "front";
}

export interface HairPalette {
  base: string;
  dark: string;
  light: string;
  highlight: string;
  outline: string;
  accessoryPrimary: string;
  accessorySecondary: string;
}

export const HAIR_PALETTES: Record<ChibiCharacterId, HairPalette> = {
  lalisya: {
    base: "#5A3825",
    dark: "#3A2214",
    light: "#7C4E34",
    highlight: "#A56D4C",
    outline: "#2B170D",
    accessoryPrimary: "#F5C72E",
    accessorySecondary: "#FFF3B0",
  },
  rara: {
    base: "#633C26",
    dark: "#3F2415",
    light: "#87563A",
    highlight: "#AC7252",
    outline: "#2B170D",
    accessoryPrimary: "#E9841E",
    accessorySecondary: "#F7A448",
  },
  dito: {
    base: "#523421",
    dark: "#341F12",
    light: "#724A32",
    highlight: "#966547",
    outline: "#26150B",
    accessoryPrimary: "#F2B42D",
    accessorySecondary: "#FFD060",
  },
  bimo: {
    base: "#4A2E1D",
    dark: "#2E1A0F",
    light: "#6A432D",
    highlight: "#8D5C40",
    outline: "#231208",
    accessoryPrimary: "#0099A8",
    accessorySecondary: "#35BCC9",
  },
};

export interface ChibiHairLayerProps {
  id: ChibiCharacterId;
  frame: number;
  lookX?: number;
  headTiltDeg?: number;
}

function getSecondarySway(id: ChibiCharacterId, frame: number, headTiltDeg: number) {
  const phase = id === "rara" ? 1.15 : id === "dito" ? 2.1 : id === "bimo" ? 0.5 : 0;
  return {
    swayX: Math.sin(frame * 0.08 + phase) * 1.4 - headTiltDeg * 0.14,
    tailSwingDeg: Math.sin(frame * 0.085 + phase) * 2.4 - headTiltDeg * 0.3,
  };
}

function getPartShift(view: HairViewAngle): number {
  switch (view) {
    case "side_left":
      return -10;
    case "three_quarter_left":
      return -5;
    case "side_right":
      return 10;
    case "three_quarter_right":
      return 5;
    default:
      return 0;
  }
}

/**
 * Layer 1: BackHair — single coherent external silhouette behind the face, ears, and neck.
 * For Lalisya: structured chin-length short brown bob with soft wavy ends (never below jawline).
 */
export const BackHair: React.FC<ChibiHairLayerProps> = ({
  id,
  frame,
  lookX = 0,
  headTiltDeg = 0,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const pal = HAIR_PALETTES[id];
  const view = resolveHairViewAngle(lookX);
  const { swayX, tailSwingDeg } = getSecondarySway(id, frame, headTiltDeg);
  const shift = getPartShift(view);

  if (id === "lalisya") {
    const gradId = `lalisyaBobGrad-${uid}`;
    const bobPath = `M -68 -154
             C -72 -188, -48 -209, 0 -209
             C 48 -209, 72 -188, 68 -154
             C 76 -136, 78 -118, ${72 + swayX * 0.6} -106
             C ${78 + swayX} -98, ${77 + swayX} -91, ${66 + swayX * 0.7} -91
             C 56 -91, 48 -98, 36 -101
             C 16 -105, -16 -105, -36 -101
             C -48 -98, -56 -91, ${-66 + swayX * 0.7} -91
             C ${-77 + swayX} -91, ${-78 + swayX} -98, ${-72 + swayX * 0.6} -106
             C -78 -118, -76 -136, -68 -154 Z`;
    return (
      <g>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.light} />
            <stop offset="45%" stopColor={pal.base} />
            <stop offset="100%" stopColor={pal.dark} />
          </linearGradient>
        </defs>
        {/* Explicit solid base fallback so hair never turns transparent */}
        <path d={bobPath} fill={pal.base} />
        {/* Handcrafted wavy chin-length short bob silhouette */}
        <path
          d={bobPath}
          fill={`url(#${gradId})`}
          stroke={pal.outline}
          strokeWidth={2.6}
          strokeLinejoin="round"
        />
        {/* Subtle inner wave shading at curled tips */}
        <path
          d={`M ${-70 + swayX * 0.6} -104 C ${-66 + swayX * 0.5} -95, -56 -94, -46 -98`}
          fill="none"
          stroke={pal.dark}
          strokeWidth={2.2}
          strokeLinecap="round"
          opacity={0.55}
        />
        <path
          d={`M ${70 + swayX * 0.6} -104 C ${66 + swayX * 0.5} -95, 56 -94, 46 -98`}
          fill="none"
          stroke={pal.dark}
          strokeWidth={2.2}
          strokeLinecap="round"
          opacity={0.55}
        />
      </g>
    );
  }

  if (id === "rara") {
    const tailGradId = `raraTailGrad-${uid}`;
    const leftTailScale = view === "side_left" ? 0.88 : view === "side_right" ? 0.74 : 1.0;
    const rightTailScale = view === "side_right" ? 0.88 : view === "side_left" ? 0.74 : 1.0;
    const leftAnchorX = view === "side_left" ? -50 : view === "side_right" ? -58 : -62;
    const rightAnchorX = view === "side_right" ? 50 : view === "side_left" ? 58 : 62;

    return (
      <g>
        <defs>
          <linearGradient id={tailGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.light} />
            <stop offset="45%" stopColor={pal.base} />
            <stop offset="100%" stopColor={pal.dark} />
          </linearGradient>
        </defs>

        {/* Left Twin Ponytail */}
        <g
          transform={`translate(${leftAnchorX}, -162) rotate(${tailSwingDeg}) scale(${leftTailScale}, 1)`}
        >
          <path
            d="M 0 0 C -34 -8, -48 28, -36 60 C -30 76, -16 84, -6 74 C -14 58, -10 34, 2 14 Z"
            fill={pal.base}
          />
          <path
            d="M 0 0 C -34 -8, -48 28, -36 60 C -30 76, -16 84, -6 74 C -14 58, -10 34, 2 14 Z"
            fill={`url(#${tailGradId})`}
            stroke={pal.outline}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <path
            d="M -10 12 C -26 28, -26 52, -13 70"
            fill="none"
            stroke={pal.highlight}
            strokeWidth={2.2}
            strokeLinecap="round"
            opacity={0.65}
          />
        </g>

        {/* Right Twin Ponytail */}
        <g
          transform={`translate(${rightAnchorX}, -162) rotate(${-tailSwingDeg}) scale(${rightTailScale}, 1)`}
        >
          <path
            d="M 0 0 C 34 -8, 48 28, 36 60 C 30 76, 16 84, 6 74 C 14 58, 10 34, -2 14 Z"
            fill={pal.base}
          />
          <path
            d="M 0 0 C 34 -8, 48 28, 36 60 C 30 76, 16 84, 6 74 C 14 58, 10 34, -2 14 Z"
            fill={`url(#${tailGradId})`}
            stroke={pal.outline}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <path
            d="M 10 12 C 26 28, 26 52, 13 70"
            fill="none"
            stroke={pal.highlight}
            strokeWidth={2.2}
            strokeLinecap="round"
            opacity={0.65}
          />
        </g>

        {/* Back scalp coverage */}
        <path
          d={`M -68 -154 C -72 -210, 72 -210, 68 -154 C 66 -120, 46 -102, ${shift * 0.4} -102 C -46 -102, -66 -120, -68 -154 Z`}
          fill={pal.dark}
        />
      </g>
    );
  }

  return (
    <path
      d={`M -67 -152 C -70 -208, 70 -208, 67 -152 C 65 -124, 48 -108, ${shift * 0.3} -108 C -48 -108, -65 -124, -67 -152 Z`}
      fill={pal.dark}
    />
  );
};

/**
 * Layer 2: FrontHair — covers only the forehead & upper temple bangs.
 * Avoids duplicating external cheek/chin outlines.
 */
export const FrontHair: React.FC<ChibiHairLayerProps> = ({
  id,
  lookX = 0,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const pal = HAIR_PALETTES[id];
  const view = resolveHairViewAngle(lookX);
  const shift = getPartShift(view);

  if (id === "lalisya") {
    const gradId = `lalisyaBangsGrad-${uid}`;
    const bangsPath = `M -68 -146
             C -70 -180, -49 -207, 0 -207
             C 49 -207, 70 -180, 68 -146
             C 62 -152, 54 -158, 46 -162
             C 36 -174, ${22 + shift * 0.5} -166, ${10 + shift * 0.6} -154
             C ${2 + shift * 0.5} -164, ${-4 + shift * 0.5} -173, ${-14 + shift * 0.5} -158
             C ${-24 + shift * 0.4} -168, ${-34 + shift * 0.3} -154, -46 -160
             C -56 -164, -62 -154, -68 -146 Z`;
    return (
      <g>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.light} />
            <stop offset="55%" stopColor={pal.base} />
            <stop offset="100%" stopColor={pal.dark} />
          </linearGradient>
        </defs>
        <path d={bangsPath} fill={pal.base} />
        <path d={bangsPath} fill={`url(#${gradId})`} />
        {/* Clean outline ONLY along the lower wavy bang locks over forehead */}
        <path
          d={`M -66 -147
             C -61 -154, -55 -162, -46 -160
             C ${-34 + shift * 0.3} -154, ${-24 + shift * 0.4} -168, ${-14 + shift * 0.5} -158
             C ${-4 + shift * 0.5} -173, ${2 + shift * 0.5} -164, ${10 + shift * 0.6} -154
             C ${22 + shift * 0.5} -166, 36 -174, 46 -162
             C 54 -158, 62 -152, 66 -147`}
          fill="none"
          stroke={pal.outline}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  if (id === "rara") {
    const gradId = `raraFrontHairGrad-${uid}`;
    const raraPath = `M -66 -144
             C -70 -180, -48 -208, 0 -208
             C 48 -208, 70 -180, 66 -144
             C 56 -156, 44 -168, ${28 + shift * 0.4} -168
             C ${16 + shift * 0.5} -160, ${8 + shift * 0.6} -164, ${2 + shift * 0.7} -176
             C ${-4 + shift * 0.6} -164, ${-14 + shift * 0.5} -160, ${-26 + shift * 0.4} -168
             C -42 -168, -56 -156, -66 -144 Z`;
    return (
      <g>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.light} />
            <stop offset="50%" stopColor={pal.base} />
            <stop offset="100%" stopColor={pal.dark} />
          </linearGradient>
        </defs>
        <path d={raraPath} fill={pal.base} />
        <path
          d={raraPath}
          fill={`url(#${gradId})`}
          stroke={pal.outline}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
      </g>
    );
  }

  if (id === "dito") {
    const gradId = `ditoFrontHairGrad-${uid}`;
    const ditoPath = `M -66 -146
             C -70 -184, -46 -210, 0 -210
             C 48 -210, 70 -182, 66 -146
             C 58 -158, 46 -166, 32 -166
             C ${22 + shift * 0.5} -154, ${10 + shift * 0.6} -158, ${0 + shift * 0.6} -168
             C ${-14 + shift * 0.5} -155, ${-28 + shift * 0.4} -158, -38 -168
             C -50 -164, -58 -154, -66 -146 Z`;
    return (
      <g>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.light} />
            <stop offset="50%" stopColor={pal.base} />
            <stop offset="100%" stopColor={pal.dark} />
          </linearGradient>
        </defs>
        <path d={ditoPath} fill={pal.base} />
        <path
          d={ditoPath}
          fill={`url(#${gradId})`}
          stroke={pal.outline}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <path
          d={`M ${-16 + shift * 0.4} -204 C ${4 + shift * 0.4} -216, ${26 + shift * 0.4} -212, ${32 + shift * 0.4} -198`}
          fill={pal.base}
          stroke={pal.outline}
          strokeWidth={2.3}
          strokeLinecap="round"
        />
      </g>
    );
  }

  // Bimo
  const bimoGradId = `bimoFrontHairGrad-${uid}`;
  const bimoPath = `M -66 -144
           C -72 -182, -48 -210, 0 -210
           C 48 -210, 72 -182, 66 -144
           C 56 -158, 46 -166, 36 -162
           C 28 -150, 18 -154, 12 -166
           C ${2 + shift * 0.5} -152, ${-10 + shift * 0.5} -152, ${-16 + shift * 0.5} -166
           C -24 -154, -36 -154, -44 -164
           C -54 -160, -60 -152, -66 -144 Z`;
  return (
    <g>
      <defs>
        <linearGradient id={bimoGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.light} />
          <stop offset="50%" stopColor={pal.base} />
          <stop offset="100%" stopColor={pal.dark} />
        </linearGradient>
      </defs>
      <path d={bimoPath} fill={pal.base} />
      <path
        d={bimoPath}
        fill={`url(#${bimoGradId})`}
        stroke={pal.outline}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path
        d={`M ${-22 + shift * 0.3} -202 C ${-14 + shift * 0.3} -218, ${-2 + shift * 0.3} -216, ${4 + shift * 0.3} -204 C ${14 + shift * 0.3} -216, ${28 + shift * 0.3} -212, ${32 + shift * 0.3} -198`}
        fill={pal.base}
        stroke={pal.outline}
        strokeWidth={2.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
};

/**
 * Layer 3: HairDetails — subtle internal lock curves, forehead shadow, and warm highlights.
 * Never produces secondary external silhouettes.
 */
export const HairDetails: React.FC<ChibiHairLayerProps> = ({
  id,
  lookX = 0,
}) => {
  const pal = HAIR_PALETTES[id];
  const view = resolveHairViewAngle(lookX);
  const shift = getPartShift(view);

  if (id === "lalisya") {
    return (
      <g>
        {/* Distinct internal curved lock lines */}
        <path
          d={`M ${8 + shift * 0.5} -186 C 26 -182, 42 -171, 49 -158`}
          fill="none"
          stroke={pal.dark}
          strokeWidth={2}
          strokeLinecap="round"
          opacity={0.48}
        />
        <path
          d={`M ${-18 + shift * 0.5} -184 C -32 -179, -44 -168, -50 -156`}
          fill="none"
          stroke={pal.dark}
          strokeWidth={2}
          strokeLinecap="round"
          opacity={0.48}
        />
        {/* Warm brown highlights */}
        <path
          d={`M ${-34 + shift * 0.4} -189 Q ${shift * 0.4} -199 ${34 + shift * 0.4} -189`}
          fill="none"
          stroke={pal.highlight}
          strokeWidth={4.2}
          strokeLinecap="round"
          opacity={0.58}
        />
        <path
          d={`M ${-16 + shift * 0.4} -181 Q ${4 + shift * 0.4} -188 ${22 + shift * 0.4} -181`}
          fill="none"
          stroke="#BE8461"
          strokeWidth={2.2}
          strokeLinecap="round"
          opacity={0.5}
        />
      </g>
    );
  }

  return (
    <g>
      <path
        d={`M ${-30 + shift * 0.3} -188 Q ${shift * 0.3} -197 ${30 + shift * 0.3} -188`}
        fill="none"
        stroke={pal.highlight}
        strokeWidth={3.8}
        strokeLinecap="round"
        opacity={0.55}
      />
    </g>
  );
};

/**
 * Layer 4: HairClip — hair accessories attached to the head coordinate system.
 */
export const HairClip: React.FC<ChibiHairLayerProps> = ({
  id,
  lookX = 0,
}) => {
  const pal = HAIR_PALETTES[id];
  const view = resolveHairViewAngle(lookX);
  const shift = getPartShift(view);

  if (id === "lalisya") {
    const clipX = -42 + shift * 0.45;
    return (
      <g transform={`translate(${clipX}, -172) rotate(${-18 + shift * 0.3})`}>
        <rect
          x={-11}
          y={-4.5}
          width={22}
          height={9}
          rx={4.5}
          fill={pal.accessoryPrimary}
          stroke="#8C6209"
          strokeWidth={2}
        />
        <line
          x1={-6}
          y1={-1}
          x2={6}
          y2={-1}
          stroke={pal.accessorySecondary}
          strokeWidth={2}
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (id === "rara") {
    const leftAnchorX = view === "side_left" ? -56 : view === "side_right" ? -64 : -67;
    const rightAnchorX = view === "side_right" ? 56 : view === "side_left" ? 64 : 67;
    return (
      <g>
        <g transform={`translate(${leftAnchorX}, -162) rotate(-22)`}>
          <rect
            x={-7}
            y={-5}
            width={14}
            height={10}
            rx={5}
            fill={pal.accessoryPrimary}
            stroke={pal.outline}
            strokeWidth={2}
          />
          <line
            x1={-2.5}
            y1={-4}
            x2={-2.5}
            y2={4}
            stroke={pal.accessorySecondary}
            strokeWidth={1.8}
          />
        </g>
        <g transform={`translate(${rightAnchorX}, -162) rotate(22)`}>
          <rect
            x={-7}
            y={-5}
            width={14}
            height={10}
            rx={5}
            fill={pal.accessoryPrimary}
            stroke={pal.outline}
            strokeWidth={2}
          />
          <line
            x1={2.5}
            y1={-4}
            x2={2.5}
            y2={4}
            stroke={pal.accessorySecondary}
            strokeWidth={1.8}
          />
        </g>
      </g>
    );
  }

  return null;
};
