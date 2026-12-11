import React from "react";
import { AbsoluteFill } from "remotion";
import type { S02LocationId } from "../types";

export interface EnvironmentProps {
  location: S02LocationId;
  /** Horizontal parallax offset in px driven by camera */
  parallaxX?: number;
}

const OUTLINE = "#2B1B17";

export const NeighborhoodEnvironment: React.FC<EnvironmentProps> = ({
  location,
  parallaxX = 0,
}) => {
  const bgShift = parallaxX * 0.25;
  const midShift = parallaxX * 0.6;

  if (location === "bedroom") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#FFF2DF" }}>
        {/* Back wall + wallpaper */}
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ transform: `translateX(${bgShift}px)` }}>
          <rect width={1080} height={1420} fill="#FFE9CC" />
          {/* Subtle vertical stripes */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <rect key={i} x={i * 130} y={0} width={45} height={1420} fill="#FFE0B8" opacity={0.45} />
          ))}
          {/* Baseboard */}
          <rect x={0} y={1380} width={1080} height={40} fill="#D9A875" stroke={OUTLINE} strokeWidth={3} />
          {/* Window */}
          <rect x={110} y={240} width={340} height={380} rx={16} fill="#BEE7FF" stroke={OUTLINE} strokeWidth={5} />
          <circle cx={210} cy={350} r={42} fill="#FFF4B8" />
          <path d="M270,420 Q320,370 380,410 Q420,420 420,450 L250,450 Z" fill="#FFFFFF" opacity={0.85} />
          <line x1={280} y1={240} x2={280} y2={620} stroke={OUTLINE} strokeWidth={5} />
          <line x1={110} y1={430} x2={450} y2={430} stroke={OUTLINE} strokeWidth={5} />
          {/* Bookshelf */}
          <g transform={`translate(${midShift * 0.5}, 0)`}>
            <rect x={680} y={540} width={300} height={840} rx={10} fill="#C68B59" stroke={OUTLINE} strokeWidth={5} />
            <rect x={700} y={700} width={260} height={18} fill="#9C6639" stroke={OUTLINE} strokeWidth={3} />
            <rect x={700} y={960} width={260} height={18} fill="#9C6639" stroke={OUTLINE} strokeWidth={3} />
            {/* Books */}
            <rect x={720} y={590} width={36} height={110} rx={4} fill="#0F5BB5" stroke={OUTLINE} strokeWidth={3} />
            <rect x={760} y={605} width={32} height={95} rx={4} fill="#E8831C" stroke={OUTLINE} strokeWidth={3} />
            <rect x={796} y={580} width={40} height={120} rx={4} fill="#2E8B57" stroke={OUTLINE} strokeWidth={3} />
            {/* Toy globe on shelf */}
            <circle cx={900} cy={655} r={34} fill="#4FB3E8" stroke={OUTLINE} strokeWidth={3} />
            <rect x={885} y={688} width={30} height={12} fill="#5B3A29" stroke={OUTLINE} strokeWidth={2.5} />
          </g>
          {/* Wooden floor */}
          <rect x={0} y={1420} width={1080} height={500} fill="#D6A16B" stroke={OUTLINE} strokeWidth={4} />
          {/* Cozy rug */}
          <ellipse cx={540} cy={1530} rx={390} ry={75} fill="#88C5E8" stroke={OUTLINE} strokeWidth={4} />
          <ellipse cx={540} cy={1530} rx={330} ry={52} fill="#A8D8F2" />
        </svg>
      </AbsoluteFill>
    );
  }

  if (location === "living-room") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#F6EBDC" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ transform: `translateX(${bgShift}px)` }}>
          <rect width={1080} height={1420} fill="#F7E8D0" />
          <rect x={0} y={1380} width={1080} height={40} fill="#C99663" stroke={OUTLINE} strokeWidth={3} />
          {/* Framed wall art */}
          <rect x={360} y={280} width={360} height={240} rx={12} fill="#FFFDF8" stroke={OUTLINE} strokeWidth={5} />
          <circle cx={490} cy={380} r={45} fill="#F5B935" />
          <path d="M400,480 L520,380 L610,450 L680,400 L680,490 L400,490 Z" fill="#6BBF8A" />
          {/* Sofa */}
          <g transform={`translate(${midShift * 0.4}, 0)`}>
            <rect x={140} y={1060} width={800} height={320} rx={36} fill="#4D88B8" stroke={OUTLINE} strokeWidth={5} />
            <rect x={170} y={1180} width={740} height={140} rx={24} fill="#66A1CF" stroke={OUTLINE} strokeWidth={4} />
            <rect x={120} y={1120} width={90} height={250} rx={28} fill="#3F74A0" stroke={OUTLINE} strokeWidth={4} />
            <rect x={870} y={1120} width={90} height={250} rx={28} fill="#3F74A0" stroke={OUTLINE} strokeWidth={4} />
          </g>
          {/* Floor */}
          <rect x={0} y={1420} width={1080} height={500} fill="#C8925C" stroke={OUTLINE} strokeWidth={4} />
          <ellipse cx={540} cy={1540} rx={420} ry={80} fill="#F2B42D" opacity={0.85} stroke={OUTLINE} strokeWidth={4} />
        </svg>
      </AbsoluteFill>
    );
  }

  if (location === "kitchen") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#EBF6F5" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ transform: `translateX(${bgShift}px)` }}>
          <rect width={1080} height={1420} fill="#E4F4F1" />
          {/* Cabinets */}
          <rect x={60} y={240} width={440} height={280} rx={12} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={5} />
          <line x1={280} y1={240} x2={280} y2={520} stroke={OUTLINE} strokeWidth={4} />
          {/* Window */}
          <rect x={580} y={240} width={400} height={320} rx={14} fill="#BEE7FF" stroke={OUTLINE} strokeWidth={5} />
          {/* Counter */}
          <rect x={0} y={1080} width={1080} height={340} fill="#A7D4CE" stroke={OUTLINE} strokeWidth={5} />
          <rect x={0} y={1055} width={1080} height={42} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={5} />
          {/* Tiled floor */}
          <rect x={0} y={1420} width={1080} height={500} fill="#F4EDE2" stroke={OUTLINE} strokeWidth={4} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} x1={i * 180} y1={1420} x2={i * 180} y2={1920} stroke="#D9CFC1" strokeWidth={3} />
          ))}
        </svg>
      </AbsoluteFill>
    );
  }

  // Outdoor locations: front-yard, residential-street, playground, covered-area
  return (
    <AbsoluteFill style={{ backgroundColor: "#BFE6FF" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {/* Sky gradient */}
        <defs>
          <linearGradient id="skyGradS02" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8FD3FF" />
            <stop offset="100%" stopColor="#E6F6FF" />
          </linearGradient>
        </defs>
        <rect width={1080} height={1420} fill="url(#skyGradS02)" />

        {/* Clouds */}
        <g transform={`translate(${bgShift}, 0)`}>
          <path d="M120,260 Q160,210 220,235 Q270,190 330,240 Q380,250 370,290 L110,290 Z" fill="#FFFFFF" opacity={0.9} />
          <path d="M680,320 Q720,270 780,295 Q830,255 890,305 Q930,315 920,350 L670,350 Z" fill="#FFFFFF" opacity={0.85} />
        </g>

        {/* Distant Neighborhood Houses & Trees */}
        <g transform={`translate(${midShift}, 0)`}>
          <rect x={70} y={880} width={280} height={360} fill="#FFE3B3" stroke={OUTLINE} strokeWidth={4} />
          <polygon points="40,890 210,760 380,890" fill="#D96B43" stroke={OUTLINE} strokeWidth={4} />
          <rect x={170} y={1040} width={80} height={200} fill="#8C583A" stroke={OUTLINE} strokeWidth={4} />

          {/* Trees */}
          <rect x={850} y={960} width={44} height={290} fill="#7B4E32" stroke={OUTLINE} strokeWidth={4} />
          <circle cx={872} cy={880} r={120} fill="#5BB36A" stroke={OUTLINE} strokeWidth={4} />
          <circle cx={800} cy={920} r={80} fill="#4DA35C" stroke={OUTLINE} strokeWidth={4} />
          <circle cx={940} cy={925} r={80} fill="#6BC47A" stroke={OUTLINE} strokeWidth={4} />
        </g>

        {/* Covered Area Roof if covered-area */}
        {location === "covered-area" ? (
          <g>
            <rect x={140} y={560} width={28} height={860} fill="#8C583A" stroke={OUTLINE} strokeWidth={4} />
            <rect x={912} y={560} width={28} height={860} fill="#8C583A" stroke={OUTLINE} strokeWidth={4} />
            <polygon points="80,580 540,420 1000,580" fill="#D96B43" stroke={OUTLINE} strokeWidth={5} />
          </g>
        ) : null}

        {/* Playground Slide if playground */}
        {location === "playground" ? (
          <g transform={`translate(${midShift * 0.7}, 0)`}>
            <rect x={760} y={1020} width={18} height={400} fill="#D96B43" stroke={OUTLINE} strokeWidth={3} />
            <path d="M778,1040 Q880,1220 980,1390" fill="none" stroke="#F5B935" strokeWidth={24} strokeLinecap="round" />
          </g>
        ) : null}

        {/* Fence for front-yard */}
        {location === "front-yard" ? (
          <g>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
              <rect key={i} x={i * 102} y={1200} width={52} height={220} rx={8} fill="#FFFDF8" stroke={OUTLINE} strokeWidth={4} />
            ))}
            <rect x={0} y={1270} width={1080} height={28} fill="#F2E9DA" stroke={OUTLINE} strokeWidth={4} />
          </g>
        ) : null}

        {/* Ground */}
        {location === "residential-street" ? (
          <>
            <rect x={0} y={1360} width={1080} height={80} fill="#C9C2B6" stroke={OUTLINE} strokeWidth={4} />
            <rect x={0} y={1440} width={1080} height={480} fill="#5C6470" stroke={OUTLINE} strokeWidth={4} />
          </>
        ) : (
          <>
            <rect x={0} y={1360} width={1080} height={560} fill="#76C26D" stroke={OUTLINE} strokeWidth={4} />
            <rect x={0} y={1420} width={1080} height={500} fill="#D9C39E" opacity={0.92} />
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};
