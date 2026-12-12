import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export type StageLocation =
  | "living-room"
  | "bedroom"
  | "study-area"
  | "kitchen"
  | "kitchen-sink"
  | "dining-room"
  | "house-terrace"
  | "front-yard"
  | "street"
  | "playground"
  | "neighborhood-playground"
  | "laundry-area"
  | "visualization-space";

const OUTLINE = "#2B1B17";

/**
 * Full-room Third-Person 2D cartoon environments with background, midground furniture,
 * floor plane (ground Y = 1480), moving curtains, sunlight shafts, swaying plants, and drifting clouds.
 */
export const Environment2D: React.FC<{
  location: StageLocation;
  panX?: number;
  sceneId?: string;
}> = ({
  location,
  panX = 0,
  sceneId,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const bgShift = panX * 0.25;
  const midShift = panX * 0.55;
  const curtainSway = Math.sin(t * 1.4) * 10;
  const plantSway = Math.sin(t * 1.8) * 3.5;
  const sunShift = Math.sin(t * 0.7) * 14;

  if (location === "visualization-space") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#0F172A", overflow: "hidden" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <defs>
            <radialGradient id="envSciGrad" cx="50%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#1E3A5F" />
              <stop offset="100%" stopColor="#0B1324" />
            </radialGradient>
          </defs>
          <rect width={1080} height={1920} fill="url(#envSciGrad)" />
          <g opacity={0.14}>
            {Array.from({ length: 12 }).map((_, i) => (
              <line key={`v${i}`} x1={i * 100} y1={0} x2={i * 100} y2={1920} stroke="#7DD3FC" strokeWidth={2} />
            ))}
            {Array.from({ length: 20 }).map((_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 100} x2={1080} y2={i * 100} stroke="#7DD3FC" strokeWidth={2} />
            ))}
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  if (
    location === "front-yard" ||
    location === "street" ||
    location === "playground" ||
    location === "neighborhood-playground" ||
    location === "house-terrace"
  ) {
    const bgAsset =
      location === "house-terrace"
        ? "assets/backgrounds/mgs/chibi-v1/exteriors/terrace.svg"
        : location === "street" ||
          location === "neighborhood-playground" ||
          location === "playground"
        ? "assets/backgrounds/mgs/chibi-v1/exteriors/street.svg"
        : location === "front-yard" || sceneId === "s02e05-s6"
        ? "assets/backgrounds/mgs/chibi-v1/exteriors/front-yard.svg"
        : "assets/backgrounds/mgs/exteriors-v2/garden.webp";

    return (
      <AbsoluteFill style={{ backgroundColor: "#E4F5FF", overflow: "hidden" }}>
        <Img
          src={staticFile(bgAsset)}
          style={{
            width: 1080,
            height: 1920,
            objectFit: "cover",
            transform: `scale(1.04) translateX(${bgShift * 0.4}px)`,
          }}
        />
      </AbsoluteFill>
    );
  }

  // Indoor Full-Room Third-Person Environments (Floor at Y = 1480)
  const wallMap: Record<string, [string, string]> = {
    "living-room": ["#F9E8D2", "#EDD0AA"],
    bedroom: ["#FFEAD6", "#F3D1AE"],
    "study-area": ["#EEF5FF", "#D5E5FA"],
    kitchen: ["#E2F5F2", "#C2E6E0"],
  };
  const [wTop, wBot] = wallMap[location] ?? wallMap["living-room"];

  return (
    <AbsoluteFill style={{ backgroundColor: wTop, overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="envWallGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={wTop} />
            <stop offset="100%" stopColor={wBot} />
          </linearGradient>
        </defs>

        {/* Back Wall */}
        <rect width={1080} height={1440} fill="url(#envWallGrad)" />
        <rect x={0} y={1405} width={1080} height={35} fill="#C69262" stroke={OUTLINE} strokeWidth={3.5} />

        {/* Sunlit Window + Moving Curtains */}
        <g transform={`translate(${bgShift}, 0)`}>
          <rect x={75} y={185} width={340} height={430} rx={18} fill="#BCE3FF" stroke={OUTLINE} strokeWidth={5} />
          <circle cx={190} cy={300} r={42} fill="#FFF5BA" />
          <path d="M220,390 Q275,335 340,375 Q390,385 380,420 L205,420 Z" fill="#FFFFFF" opacity={0.9} />
          <line x1={245} y1={185} x2={245} y2={615} stroke={OUTLINE} strokeWidth={5} />
          <line x1={75} y1={400} x2={415} y2={400} stroke={OUTLINE} strokeWidth={5} />
          <polygon
            points={`${75 + sunShift},615 ${415 + sunShift},615 ${760 + sunShift},1440 ${190 + sunShift},1440`}
            fill="#FFFBEB"
            opacity={0.2}
          />
          <path d={`M55,175 L140,175 Q${120 + curtainSway},390 ${132 + curtainSway},635 L55,635 Z`} fill="#F4A261" stroke={OUTLINE} strokeWidth={4} />
          <path d={`M350,175 L435,175 L435,635 L${358 + curtainSway},635 Q${370 + curtainSway},390 350,175 Z`} fill="#F4A261" stroke={OUTLINE} strokeWidth={4} />

          {/* Bookshelf / Cabinets */}
          {location === "kitchen" ? (
            <g>
              <rect x={540} y={200} width={460} height={250} rx={14} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={5} />
              <line x1={770} y1={200} x2={770} y2={450} stroke={OUTLINE} strokeWidth={4} />
              <rect x={520} y={1080} width={540} height={360} fill="#A7D4CE" stroke={OUTLINE} strokeWidth={5} />
              <rect x={505} y={1055} width={570} height={38} rx={8} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={5} />
            </g>
          ) : (
            <g>
              <rect x={585} y={210} width={400} height={460} rx={14} fill="#C68B59" stroke={OUTLINE} strokeWidth={5} />
              <rect x={605} y={365} width={360} height={18} fill="#9C6639" stroke={OUTLINE} strokeWidth={3} />
              <rect x={605} y={525} width={360} height={18} fill="#9C6639" stroke={OUTLINE} strokeWidth={3} />
              <rect x={630} y={255} width={36} height={110} rx={4} fill="#0F5BB5" stroke={OUTLINE} strokeWidth={3} />
              <rect x={670} y={270} width={32} height={95} rx={4} fill="#E8831C" stroke={OUTLINE} strokeWidth={3} />
              <rect x={706} y={250} width={38} height={115} rx={4} fill="#2E8B57" stroke={OUTLINE} strokeWidth={3} />
              <circle cx={865} cy={315} r={40} fill="#4FB3E8" stroke={OUTLINE} strokeWidth={3.5} />
            </g>
          )}
        </g>

        {/* Midground Furniture */}
        <g transform={`translate(${midShift}, 0)`}>
          {location === "living-room" ? (
            <g>
              {/* Sofa (seat surface aligns with sitting characters at Y ~ 1320) */}
              <rect x={140} y={1040} width={800} height={380} rx={38} fill="#4B84B3" stroke={OUTLINE} strokeWidth={5} />
              <rect x={180} y={1205} width={720} height={135} rx={24} fill="#66A1CF" stroke={OUTLINE} strokeWidth={4} />
              <rect x={115} y={1135} width={85} height={290} rx={26} fill="#3F74A0" stroke={OUTLINE} strokeWidth={4.5} />
              <rect x={880} y={1135} width={85} height={290} rx={26} fill="#3F74A0" stroke={OUTLINE} strokeWidth={4.5} />
            </g>
          ) : location === "study-area" ? (
            <g>
              {/* Study Desk */}
              <rect x={220} y={1120} width={640} height={32} rx={8} fill="#D49B63" stroke={OUTLINE} strokeWidth={4.5} />
              <rect x={255} y={1152} width={36} height={290} fill="#A26C3B" stroke={OUTLINE} strokeWidth={4} />
              <rect x={785} y={1152} width={36} height={290} fill="#A26C3B" stroke={OUTLINE} strokeWidth={4} />
            </g>
          ) : location === "dining-room" ? (
            <g>
              {/* Warm Dining Table */}
              <rect x={190} y={1180} width={700} height={36} rx={10} fill="#C68642" stroke={OUTLINE} strokeWidth={4.5} />
              <rect x={235} y={1216} width={38} height={225} fill="#8D5B2D" stroke={OUTLINE} strokeWidth={4} />
              <rect x={805} y={1216} width={38} height={225} fill="#8D5B2D" stroke={OUTLINE} strokeWidth={4} />
            </g>
          ) : location === "kitchen-sink" ? (
            <g>
              {/* Kitchen Counter & Sink Faucet */}
              <rect x={160} y={1100} width={760} height={340} rx={18} fill="#A3D5D3" stroke={OUTLINE} strokeWidth={5} />
              <rect x={145} y={1080} width={790} height={32} rx={8} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={4.5} />
              <rect x={360} y={1088} width={360} height={26} rx={6} fill="#CBD5E1" stroke={OUTLINE} strokeWidth={3} />
              <path d="M540,1080 L540,985 Q540,955 570,955 Q595,955 595,985" fill="none" stroke="#64748B" strokeWidth={12} strokeLinecap="round" />
            </g>
          ) : location === "laundry-area" ? (
            <g>
              {/* Laundry Basket & Drying Rack */}
              <rect x={700} y={1240} width={220} height={190} rx={24} fill="#93C5FD" stroke={OUTLINE} strokeWidth={4.5} />
              <line x1={180} y1={1020} x2={580} y2={1020} stroke="#64748B" strokeWidth={6} strokeLinecap="round" />
              <line x1={210} y1={1020} x2={210} y2={1440} stroke="#64748B" strokeWidth={6} />
              <line x1={550} y1={1020} x2={550} y2={1440} stroke="#64748B" strokeWidth={6} />
            </g>
          ) : null}

          {/* Swaying Plant */}
          <g transform={`translate(95, 1440) rotate(${plantSway})`}>
            <path d="M-14,-85 Q-58,-195 -10,-260 Q22,-195 14,-85 Z" fill="#4BA865" stroke={OUTLINE} strokeWidth={4} />
            <path d="M10,-85 Q58,-200 36,-265 Q-10,-200 0,-85 Z" fill="#5FC27B" stroke={OUTLINE} strokeWidth={4} />
            <polygon points="-36,-90 36,-90 26,0 -26,0" fill="#D97848" stroke={OUTLINE} strokeWidth={4} />
          </g>
        </g>

        {/* Floor Plane (Y = 1440..1920) */}
        <rect
          x={0}
          y={1440}
          width={1080}
          height={480}
          fill={location === "kitchen" ? "#F0EBE1" : "#D49E6A"}
          stroke={OUTLINE}
          strokeWidth={5}
        />
        {location === "living-room" ? (
          <ellipse cx={540} cy={1560} rx={420} ry={76} fill="#F2B42D" opacity={0.85} stroke={OUTLINE} strokeWidth={4} />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
