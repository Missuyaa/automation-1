import React from "react";

export type Stickman2DExpression = "neutral" | "curious" | "focused" | "shocked" | "relieved";

export interface Stickman2DCharacterProps {
  /** Facing direction: 1 = facing right (3/4 right), -1 = facing left (3/4 left) */
  facing?: 1 | -1;
  shirtColor: string;
  shirtShadow: string;
  jacketColor: string;
  jacketShadow: string;
  beanieColor: string;
  beanieShadow: string;
  expression?: Stickman2DExpression;
  /** Front arm raise angle in degrees (negative = raised up holding phone) */
  frontArmDeg?: number;
  /** Head tilt in degrees */
  headTiltDeg?: number;
  /** Optional subtle breathing/bob offset in px */
  bobY?: number;
  scale?: number;
}

const INK = "#18181B";

export const Stickman2DCharacter: React.FC<Stickman2DCharacterProps> = ({
  facing = 1,
  shirtColor,
  shirtShadow,
  jacketColor,
  jacketShadow,
  beanieColor,
  beanieShadow,
  expression = "neutral",
  frontArmDeg = -28,
  headTiltDeg = 0,
  bobY = 0,
  scale = 1,
}) => {
  return (
    <svg
      width={360}
      height={680}
      viewBox="-180 -60 360 680"
      style={{
        overflow: "visible",
        transform: `scale(${scale * facing}, ${scale}) translateY(${bobY}px)`,
        transformOrigin: "center bottom",
      }}
    >
      {/* Ground contact shadow */}
      <ellipse cx={0} cy={585} rx={88} ry={18} fill="rgba(15, 23, 42, 0.28)" />

      {/* Back Leg */}
      <g>
        <path
          d="M -26 375 L -34 552"
          stroke={INK}
          strokeWidth={26}
          strokeLinecap="round"
        />
        <path
          d="M -26 375 L -34 552"
          stroke="#263140"
          strokeWidth={16}
          strokeLinecap="round"
        />
        {/* Back Sneaker */}
        <g transform="translate(-34, 558)">
          <path
            d="M -18 0 C -18 -14, 18 -14, 42 4 C 46 10, 44 18, 34 18 L -16 18 C -22 18, -22 6, -18 0 Z"
            fill={beanieColor}
            stroke={INK}
            strokeWidth={5}
          />
          <path
            d="M -18 13 L 40 13 C 42 17, 38 20, 32 20 L -16 20 C -20 20, -20 15, -18 13 Z"
            fill="#F8FAFC"
            stroke={INK}
            strokeWidth={4}
          />
          <path
            d="M 24 2 C 34 2, 42 7, 41 13 L 24 13 Z"
            fill="#F8FAFC"
            stroke={INK}
            strokeWidth={3.5}
          />
        </g>
      </g>

      {/* Back Arm */}
      <g transform="translate(36, 206) rotate(16)">
        <path
          d="M 0 0 Q 22 52 14 106"
          fill="none"
          stroke={INK}
          strokeWidth={34}
          strokeLinecap="round"
        />
        <path
          d="M 0 0 Q 22 52 14 106"
          fill="none"
          stroke={jacketShadow}
          strokeWidth={24}
          strokeLinecap="round"
        />
        {/* Ribbed cuff */}
        <rect
          x={-1}
          y={98}
          width={28}
          height={14}
          rx={5}
          fill={beanieShadow}
          stroke={INK}
          strokeWidth={4.5}
        />
        {/* Hand */}
        <path
          d="M 4 114 C -2 126, 4 142, 16 142 C 26 142, 30 128, 22 114 Z"
          fill="#FBEAD6"
          stroke={INK}
          strokeWidth={4.5}
        />
      </g>

      {/* Front Leg */}
      <g>
        <path
          d="M 22 375 L 26 558"
          stroke={INK}
          strokeWidth={27}
          strokeLinecap="round"
        />
        <path
          d="M 22 375 L 26 558"
          stroke="#2E3B4E"
          strokeWidth={17}
          strokeLinecap="round"
        />
        {/* Front Sneaker */}
        <g transform="translate(26, 564)">
          <path
            d="M -18 0 C -18 -14, 22 -14, 46 4 C 50 10, 48 18, 36 18 L -16 18 C -22 18, -22 6, -18 0 Z"
            fill={beanieColor}
            stroke={INK}
            strokeWidth={5}
          />
          <path
            d="M -18 13 L 44 13 C 46 17, 42 20, 34 20 L -16 20 C -20 20, -20 15, -18 13 Z"
            fill="#F8FAFC"
            stroke={INK}
            strokeWidth={4}
          />
          <path
            d="M 27 2 C 37 2, 46 7, 45 13 L 27 13 Z"
            fill="#F8FAFC"
            stroke={INK}
            strokeWidth={3.5}
          />
          {/* Laces */}
          <line x1={6} y1={-3} x2={14} y2={2} stroke="#F8FAFC" strokeWidth={3.5} strokeLinecap="round" />
          <line x1={13} y1={-1} x2={21} y2={4} stroke="#F8FAFC" strokeWidth={3.5} strokeLinecap="round" />
        </g>
      </g>

      {/* Pelvis / Shorts Waist */}
      <path
        d="M -48 352 L 48 352 L 44 388 L -44 388 Z"
        fill="#1E293B"
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="round"
      />

      {/* Torso: Inner Tee + Open Zip-Up Hoodie Jacket */}
      <g>
        {/* Neck */}
        <rect x={-14} y={160} width={28} height={32} fill="#FBEAD6" stroke={INK} strokeWidth={5} />
        <path d="M -11 164 Q 0 176 11 164 L 11 174 Q 0 182 -11 174 Z" fill="#E5C5A3" />

        {/* Back Hood resting on shoulders */}
        <path
          d="M -46 196 C -58 176, -34 166, 0 166 C 34 166, 56 176, 46 196 Z"
          fill={shirtColor}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />

        {/* Inner Tee */}
        <path
          d="M -38 190 L 38 190 L 42 356 L -42 356 Z"
          fill={shirtColor}
          stroke={INK}
          strokeWidth={5}
        />
        {/* Inner Tee 2-tone shadow */}
        <path d="M 10 192 L 36 192 L 40 354 L 14 354 Z" fill={shirtShadow} opacity={0.55} />

        {/* Left Jacket Panel (open front) */}
        <path
          d="M -52 192 C -58 235, -58 310, -52 354 L -10 354 L -12 192 Z"
          fill={jacketColor}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        {/* Right Jacket Panel */}
        <path
          d="M 16 192 L 52 192 C 58 235, 58 310, 52 354 L 16 354 Z"
          fill={jacketColor}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        {/* Jacket 2-tone cel shadow on right side */}
        <path d="M 32 195 L 50 195 L 50 350 L 32 350 Z" fill={jacketShadow} opacity={0.55} />

        {/* Pocket trims */}
        <path d="M -44 294 L -20 318" stroke={beanieColor} strokeWidth={6} strokeLinecap="round" />
        <path d="M 44 294 L 22 318" stroke={beanieColor} strokeWidth={6} strokeLinecap="round" />

        {/* Ribbed Bottom Hem */}
        <rect
          x={-53}
          y={342}
          width={43}
          height={18}
          rx={4}
          fill={beanieColor}
          stroke={INK}
          strokeWidth={4.5}
        />
        <rect
          x={16}
          y={342}
          width={38}
          height={18}
          rx={4}
          fill={beanieColor}
          stroke={INK}
          strokeWidth={4.5}
        />

        {/* Hoodie Drawstrings */}
        <line x1={-10} y1={192} x2={-12} y2={236} stroke={beanieColor} strokeWidth={5} strokeLinecap="round" />
        <line x1={12} y1={192} x2={14} y2={236} stroke={beanieColor} strokeWidth={5} strokeLinecap="round" />
      </g>

      {/* Head + Organic Jaw + Beanie + Expressive Face */}
      <g transform={`translate(0, 102) rotate(${headTiltDeg})`}>
        {/* Organic slightly oval/jawed head */}
        <path
          d="M -62 -10 C -64 -54, -36 -74, 0 -74 C 38 -74, 64 -52, 62 -8 C 60 36, 34 62, 0 62 C -34 62, -60 36, -62 -10 Z"
          fill="#FBEAD6"
          stroke={INK}
          strokeWidth={5.5}
        />
        {/* 2-tone cel shadow along lower-right cheek/jaw */}
        <path
          d="M 28 -52 C 54 -36, 58 24, 18 52 C 38 42, 56 18, 56 -10 C 56 -32, 44 -46, 28 -52 Z"
          fill="#EAD0B3"
        />

        {/* Expressive 2D Face (shifted slightly toward facing direction) */}
        <g transform="translate(8, -4)">
          {/* Rosy cheeks */}
          <ellipse cx={-34} cy={18} rx={11} ry={6} fill="rgba(244, 114, 182, 0.35)" />
          <ellipse cx={30} cy={18} rx={11} ry={6} fill="rgba(244, 114, 182, 0.35)" />

          {/* Eyes */}
          <ellipse cx={-20} cy={-4} rx={11} ry={13} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
          <circle cx={-17} cy={-4} r={5.2} fill={INK} />
          <circle cx={-19} cy={-6} r={2} fill="#FFFFFF" />

          <ellipse cx={22} cy={-4} rx={11} ry={13} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
          <circle cx={25} cy={-4} r={5.2} fill={INK} />
          <circle cx={23} cy={-6} r={2} fill="#FFFFFF" />

          {/* Eyebrows */}
          {expression === "curious" && (
            <>
              <path d="M -32 -23 Q -20 -29 -8 -22" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
              <path d="M 10 -25 Q 22 -32 34 -24" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            </>
          )}
          {expression === "focused" && (
            <>
              <path d="M -32 -24 L -8 -18" fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
              <path d="M 10 -18 L 34 -24" fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
            </>
          )}
          {(expression === "neutral" || expression === "relieved") && (
            <>
              <path d="M -30 -23 Q -20 -26 -10 -23" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
              <path d="M 12 -23 Q 22 -26 32 -23" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            </>
          )}

          {/* Mouth */}
          {expression === "curious" && (
            <path d="M -12 26 Q 0 20 12 27" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          )}
          {expression === "focused" && (
            <line x1={-12} y1={25} x2={12} y2={25} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          )}
          {expression === "neutral" && (
            <path d="M -14 23 Q 0 32 14 23" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          )}
          {expression === "relieved" && (
            <path
              d="M -16 20 Q 0 38 16 20 Z"
              fill="#FFFFFF"
              stroke={INK}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
          )}
        </g>

        {/* Casual Ribbed Beanie */}
        <g>
          {/* Crown */}
          <path
            d="M -60 -34 C -58 -84, -22 -102, 4 -100 C 34 -98, 60 -78, 60 -34 Z"
            fill={beanieColor}
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          {/* Beanie 2-tone cel highlight */}
          <path
            d="M -42 -58 C -36 -84, -12 -92, 6 -90 C -14 -82, -26 -68, -32 -54 Z"
            fill="#FFFFFF"
            opacity={0.22}
          />
          {/* Folded Ribbed Cuff */}
          <path
            d="M -66 -38 C -66 -54, 66 -54, 66 -38 L 64 -20 C 64 -14, -64 -14, -64 -20 Z"
            fill={beanieColor}
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          {/* Vertical rib lines */}
          {[-42, -20, 2, 24, 44].map((rx) => (
            <line
              key={rx}
              x1={rx}
              y1={-46}
              x2={rx}
              y2={-18}
              stroke={beanieShadow}
              strokeWidth={3.5}
              strokeLinecap="round"
            />
          ))}
        </g>
      </g>

      {/* Front Arm (animated via frontArmDeg) */}
      <g transform={`translate(-38, 206) rotate(${frontArmDeg})`}>
        <path
          d="M 0 0 Q -14 52 10 98"
          fill="none"
          stroke={INK}
          strokeWidth={34}
          strokeLinecap="round"
        />
        <path
          d="M 0 0 Q -14 52 10 98"
          fill="none"
          stroke={jacketColor}
          strokeWidth={24}
          strokeLinecap="round"
        />
        {/* Ribbed wrist cuff */}
        <rect
          x={-4}
          y={90}
          width={28}
          height={14}
          rx={5}
          fill={beanieColor}
          stroke={INK}
          strokeWidth={4.5}
        />
        {/* Hand */}
        <circle cx={12} cy={114} r={14} fill="#FBEAD6" stroke={INK} strokeWidth={4.5} />
      </g>
    </svg>
  );
};
