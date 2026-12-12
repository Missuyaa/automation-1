import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

export type PovLocationId =
  | "living-room"
  | "bedroom"
  | "study-area"
  | "kitchen"
  | "dining-room"
  | "bathroom"
  | "front-yard"
  | "playground"
  | "visualization-space";

export interface PovBackgroundProps {
  location: PovLocationId;
  panX?: number;
  panY?: number;
}

const OUTLINE = "#2B1B17";

/**
 * Detailed 2D illustrated neighborhood & household environments with separate
 * background, midground, and foreground layers, moving curtains, shifting sunlight,
 * swaying plants, drifting clouds, and everyday household props.
 */
export const PovBackground: React.FC<PovBackgroundProps> = ({
  location,
  panX = 0,
  panY = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const bgShiftX = panX * 0.25;
  const midShiftX = panX * 0.6;
  const curtainSway = Math.sin(t * 1.4) * 12;
  const plantSway = Math.sin(t * 1.9) * 4;
  const sunShift = Math.sin(t * 0.7) * 16;
  const cloudDrift = (t * 18) % 340;

  if (location === "visualization-space") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#0F172A", overflow: "hidden" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <defs>
            <radialGradient id="sciBgGrad" cx="50%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#1E3A5F" />
              <stop offset="100%" stopColor="#0B1324" />
            </radialGradient>
          </defs>
          <rect width={1080} height={1920} fill="url(#sciBgGrad)" />
          {/* Subtle animated grid */}
          <g transform={`translate(${bgShiftX}, ${panY * 0.2})`} opacity={0.14}>
            {Array.from({ length: 12 }).map((_, i) => (
              <line key={`v${i}`} x1={i * 100} y1={0} x2={i * 100} y2={1920} stroke="#7DD3FC" strokeWidth={2} />
            ))}
            {Array.from({ length: 20 }).map((_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 100} x2={1080} y2={i * 100} stroke="#7DD3FC" strokeWidth={2} />
            ))}
          </g>
          {/* Floating bokeh particles */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <circle
              key={i}
              cx={110 + i * 128 + Math.sin(t + i) * 20}
              cy={260 + ((i * 210 + t * 24) % 1350)}
              r={6 + (i % 3) * 4}
              fill="#38BDF8"
              opacity={0.18 + Math.sin(t * 1.8 + i) * 0.08}
            />
          ))}
        </svg>
      </AbsoluteFill>
    );
  }

  const isOutdoor = location === "front-yard" || location === "playground";

  if (isOutdoor) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#9AD6FF", overflow: "hidden" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <defs>
            <linearGradient id="outdoorSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7CC8FF" />
              <stop offset="100%" stopColor="#E4F5FF" />
            </linearGradient>
          </defs>
          <rect width={1080} height={1380} fill="url(#outdoorSky)" />
          {/* Sun & rays */}
          <circle cx={880 + sunShift * 0.3} cy={220} r={68} fill="#FFE885" opacity={0.95} />

          {/* Drifting Clouds */}
          <g transform={`translate(${bgShiftX + cloudDrift - 140}, 0)`}>
            <path d="M120,250 Q175,190 250,220 Q315,170 385,230 Q435,245 420,285 L105,285 Z" fill="#FFFFFF" opacity={0.94} />
            <path d="M680,320 Q735,260 805,290 Q870,245 935,305 Q980,320 965,355 L665,355 Z" fill="#FFFFFF" opacity={0.88} />
          </g>

          {/* Midground House / Playground */}
          <g transform={`translate(${midShiftX}, 0)`}>
            {location === "front-yard" ? (
              <>
                <rect x={85} y={760} width={440} height={540} fill="#FFF0D4" stroke={OUTLINE} strokeWidth={5} />
                <polygon points="45,775 305,595 565,775" fill="#D96B43" stroke={OUTLINE} strokeWidth={5} />
                <rect x={165} y={960} width={110} height={340} rx={8} fill="#8C583A" stroke={OUTLINE} strokeWidth={4} />
                <rect x={335} y={880} width={130} height={150} rx={8} fill="#BCE3FF" stroke={OUTLINE} strokeWidth={4} />
              </>
            ) : (
              <>
                {/* Playground Slide & Swing */}
                <rect x={750} y={840} width={22} height={460} fill="#D96B43" stroke={OUTLINE} strokeWidth={4} />
                <path d="M772,870 Q890,1080 995,1275" fill="none" stroke="#F5B935" strokeWidth={28} strokeLinecap="round" />
                <line x1={120} y1={780} x2={420} y2={780} stroke="#475569" strokeWidth={14} strokeLinecap="round" />
                <line x1={140} y1={780} x2={100} y2={1300} stroke="#475569" strokeWidth={12} />
                <line x1={400} y1={780} x2={440} y2={1300} stroke="#475569" strokeWidth={12} />
              </>
            )}

            {/* Swaying Neighborhood Tree */}
            <g transform={`translate(885, 1180) rotate(${plantSway * 0.4})`}>
              <rect x={-26} y={-280} width={52} height={320} fill="#7B4E32" stroke={OUTLINE} strokeWidth={4.5} />
              <circle cx={0} cy={-360} r={145} fill="#5BB36A" stroke={OUTLINE} strokeWidth={4.5} />
              <circle cx={-95} cy={-300} r={95} fill="#4DA35C" stroke={OUTLINE} strokeWidth={4.5} />
              <circle cx={90} cy={-305} r={95} fill="#6BC47A" stroke={OUTLINE} strokeWidth={4.5} />
            </g>
          </g>

          {/* White Picket Fence */}
          <g>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
              <rect key={i} x={i * 102} y={1140} width={54} height={210} rx={10} fill="#FFFDF8" stroke={OUTLINE} strokeWidth={4} />
            ))}
            <rect x={0} y={1210} width={1080} height={28} fill="#F2E9DA" stroke={OUTLINE} strokeWidth={4} />
          </g>

          {/* Grass & Patio Table Surface */}
          <rect x={0} y={1310} width={1080} height={150} fill="#76C26D" stroke={OUTLINE} strokeWidth={5} />
          <rect x={0} y={1420} width={1080} height={500} fill="#D9B78C" stroke={OUTLINE} strokeWidth={5} />
        </svg>
      </AbsoluteFill>
    );
  }

  // Indoor Locations: living-room, bedroom, study-area, kitchen, dining-room, bathroom
  const wallColors: Record<string, [string, string]> = {
    "living-room": ["#F9E8D2", "#EDD0AA"],
    bedroom: ["#FFEAD6", "#F3D1AE"],
    "study-area": ["#EEF5FF", "#D5E5FA"],
    kitchen: ["#E2F5F2", "#C2E6E0"],
    "dining-room": ["#FFF2DF", "#F0D5B2"],
    bathroom: ["#E5F6FD", "#C4E9F7"],
  };
  const [wTop, wBot] = wallColors[location] ?? wallColors["living-room"];

  return (
    <AbsoluteFill style={{ backgroundColor: wTop, overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="indoorWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={wTop} />
            <stop offset="100%" stopColor={wBot} />
          </linearGradient>
          <linearGradient id="woodDesk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={location === "kitchen" ? "#FFFFFF" : "#D49B63"} />
            <stop offset="100%" stopColor={location === "kitchen" ? "#D5E2E0" : "#A26C3B"} />
          </linearGradient>
        </defs>

        <rect width={1080} height={1920} fill="url(#indoorWall)" />

        {/* Background Layer: Sunlit Window + Moving Curtains */}
        <g transform={`translate(${bgShiftX}, 0)`}>
          <rect x={75} y={175} width={350} height={450} rx={18} fill="#BCE3FF" stroke={OUTLINE} strokeWidth={5} />
          <circle cx={195} cy={295} r={44} fill="#FFF5BA" />
          <path d="M225,390 Q280,335 345,375 Q395,385 385,420 L210,420 Z" fill="#FFFFFF" opacity={0.9} />
          <line x1={250} y1={175} x2={250} y2={625} stroke={OUTLINE} strokeWidth={5} />
          <line x1={75} y1={400} x2={425} y2={400} stroke={OUTLINE} strokeWidth={5} />

          {/* Shifting Sunlight Beam */}
          <polygon
            points={`${75 + sunShift},625 ${425 + sunShift},625 ${780 + sunShift},1400 ${200 + sunShift},1400`}
            fill="#FFFBEB"
            opacity={0.22}
          />

          {/* Moving Curtains */}
          <path
            d={`M55,165 L145,165 Q${125 + curtainSway},390 ${138 + curtainSway},645 L55,645 Z`}
            fill="#F4A261"
            stroke={OUTLINE}
            strokeWidth={4}
          />
          <path
            d={`M355,165 L445,165 L445,645 L${362 + curtainSway},645 Q${375 + curtainSway},390 355,165 Z`}
            fill="#F4A261"
            stroke={OUTLINE}
            strokeWidth={4}
          />

          {/* Bookshelf / Kitchen Cabinets / Wall Frame */}
          {location === "kitchen" || location === "dining-room" ? (
            <g>
              <rect x={540} y={190} width={450} height={260} rx={14} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={5} />
              <line x1={765} y1={190} x2={765} y2={450} stroke={OUTLINE} strokeWidth={4} />
              <circle cx={740} cy={325} r={8} fill="#64748B" />
              <circle cx={790} cy={325} r={8} fill="#64748B" />
            </g>
          ) : (
            <g>
              <rect x={580} y={200} width={410} height={470} rx={14} fill="#C68B59" stroke={OUTLINE} strokeWidth={5} />
              <rect x={600} y={355} width={370} height={18} fill="#9C6639" stroke={OUTLINE} strokeWidth={3} />
              <rect x={600} y={515} width={370} height={18} fill="#9C6639" stroke={OUTLINE} strokeWidth={3} />
              {/* Books & Globe */}
              <rect x={625} y={245} width={36} height={110} rx={4} fill="#0F5BB5" stroke={OUTLINE} strokeWidth={3} />
              <rect x={665} y={260} width={32} height={95} rx={4} fill="#E8831C" stroke={OUTLINE} strokeWidth={3} />
              <rect x={701} y={240} width={38} height={115} rx={4} fill="#2E8B57" stroke={OUTLINE} strokeWidth={3} />
              <circle cx={865} cy={305} r={42} fill="#4FB3E8" stroke={OUTLINE} strokeWidth={3.5} />
              <rect x={630} y={405} width={110} height={110} rx={8} fill="#F5B935" stroke={OUTLINE} strokeWidth={3} />
            </g>
          )}
        </g>

        {/* Midground: Sofa / Counter + Swaying Potted Plant */}
        <g transform={`translate(${midShiftX}, 0)`}>
          {location === "living-room" || location === "study-area" ? (
            <>
              <rect x={120} y={960} width={840} height={360} rx={40} fill="#4B84B3" stroke={OUTLINE} strokeWidth={5} />
              <rect x={165} y={1085} width={750} height={180} rx={26} fill="#66A1CF" stroke={OUTLINE} strokeWidth={4} />
            </>
          ) : null}

          {/* Gently Swaying Potted Plant */}
          <g transform={`translate(105, 1260) rotate(${plantSway})`}>
            <path d="M-15,-90 Q-65,-210 -10,-280 Q25,-210 15,-90 Z" fill="#4BA865" stroke={OUTLINE} strokeWidth={4} />
            <path d="M10,-90 Q65,-215 40,-285 Q-10,-215 0,-90 Z" fill="#5FC27B" stroke={OUTLINE} strokeWidth={4} />
            <polygon points="-40,-95 40,-95 28,0 -28,0" fill="#D97848" stroke={OUTLINE} strokeWidth={4} />
          </g>
        </g>

        {/* Foreground: Table / Counter Surface */}
        <path
          d="M-60,1360 L1140,1360 L1140,1920 L-60,1920 Z"
          fill="url(#woodDesk)"
          stroke={OUTLINE}
          strokeWidth={6}
        />
        <line x1={0} y1={1435} x2={1080} y2={1435} stroke="#8C592E" strokeWidth={3} opacity={0.28} />
        <line x1={0} y1={1565} x2={1080} y2={1565} stroke="#8C592E" strokeWidth={3} opacity={0.22} />
      </svg>
    </AbsoluteFill>
  );
};
