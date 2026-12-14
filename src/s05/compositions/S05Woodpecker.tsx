import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { S05Captions } from "../components/S05Captions";
import type { S05EpisodeData, S05ShotData } from "../types";

export type S05WoodpeckerProps = {
  episode: S05EpisodeData;
};

const INK = "#0B0F19";

const ForestBackdrop: React.FC<{
  frame: number;
  scrollY?: number;
  sunset?: boolean;
}> = ({ frame, scrollY = 0, sunset = false }) => {
  const skyTop = sunset ? "#1E1B4B" : "#022C22";
  const skyBot = sunset ? "#7C2D12" : "#064E3B";
  const beamColor = sunset ? "#F59E0B" : "#FDE68A";
  const beamOpacity = sunset ? 0.24 : 0.14;

  return (
    <g>
      <defs>
        <linearGradient id="wpSkyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
        <linearGradient id="wpSunBeam" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor={beamColor} stopOpacity={beamOpacity} />
          <stop offset="100%" stopColor={beamColor} stopOpacity={0} />
        </linearGradient>
        <radialGradient id="wpAmberOrb" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity={0.65} />
          <stop offset="60%" stopColor="#F59E0B" stopOpacity={0.2} />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity={0} />
        </radialGradient>
      </defs>

      <rect x={-120} y={-120} width={1320} height={2160} fill="url(#wpSkyGrad)" />

      {/* Distant sun / moon glow */}
      <circle cx={sunset ? 780 : 860} cy={sunset ? 420 : 280} r={340} fill="url(#wpAmberOrb)" />

      {/* Diagonal golden sunbeams */}
      <polygon points="640,-40 920,-40 360,1960 40,1960" fill="url(#wpSunBeam)" />
      <polygon points="900,-40 1160,-40 760,1960 480,1960" fill="url(#wpSunBeam)" />

      {/* Background forest silhouettes with parallax scroll */}
      <g transform={`translate(0, ${(scrollY * 0.35) % 400})`}>
        <rect x={40} y={-400} width={120} height={2800} fill="#033A2C" opacity={0.55} />
        <rect x={460} y={-400} width={90} height={2800} fill="#043E30" opacity={0.45} />
        <rect x={920} y={-400} width={140} height={2800} fill="#033A2C" opacity={0.55} />
      </g>

      {/* Subtle floating forest dust motes */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const px = 140 + i * 165 + Math.sin(frame * 0.03 + i) * 28;
        const py = ((320 + i * 260 + frame * 0.6 + scrollY * 0.5) % 1920);
        return (
          <circle
            key={i}
            cx={px}
            cy={py}
            r={4 + (i % 3) * 2}
            fill="#FDE68A"
            opacity={0.38}
          />
        );
      })}
    </g>
  );
};

const TreeTrunk: React.FC<{
  x: number;
  width?: number;
  scrollY?: number;
  skewTop?: number;
}> = ({ x, width = 260, scrollY = 0, skewTop = 0 }) => {
  const half = width / 2;
  const topLeft = x - half + skewTop;
  const topRight = x + half + skewTop;
  const botLeft = x - half;
  const botRight = x + half;
  const notchOffset = ((scrollY % 320) + 320) % 320;

  return (
    <g>
      <polygon
        points={`${topLeft},-200 ${topRight},-200 ${botRight},2120 ${botLeft},2120`}
        fill="#451A03"
        stroke={INK}
        strokeWidth={7}
      />
      {/* Highlight strip on right edge (sunlight) */}
      <polygon
        points={`${topRight - 42},-200 ${topRight},-200 ${botRight},2120 ${botRight - 42},2120`}
        fill="#78350F"
        opacity={0.75}
      />
      {/* Hand-drawn hatching & bark cracks */}
      {[-320, 0, 320, 640, 960, 1280, 1600, 1920].map((baseY, idx) => {
        const y = baseY + notchOffset;
        const t = y / 1920;
        const cx = x + skewTop * (1 - t);
        return (
          <g key={idx} opacity={0.6}>
            <path
              d={`M ${cx - half * 0.6} ${y} L ${cx - half * 0.2} ${y + 65} L ${cx - half * 0.45} ${y + 130}`}
              fill="none"
              stroke={INK}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <line
              x1={cx + half * 0.15}
              y1={y + 30}
              x2={cx + half * 0.15}
              y2={y + 145}
              stroke={INK}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <line
              x1={cx + half * 0.4}
              y1={y + 80}
              x2={cx + half * 0.4}
              y2={y + 150}
              stroke="#290F02"
              strokeWidth={3}
              strokeLinecap="round"
            />
          </g>
        );
      })}
    </g>
  );
};

const Woodpecker2D: React.FC<{
  x: number;
  y: number;
  scale?: number;
  peckAngleDeg?: number;
  headTurnToCamera?: boolean;
  eyeBlink?: number;
  proudChest?: boolean;
  facingLeft?: boolean;
}> = ({
  x,
  y,
  scale = 1,
  peckAngleDeg = 0,
  headTurnToCamera = false,
  eyeBlink = 1,
  proudChest = false,
  facingLeft = true,
}) => {
  const dir = facingLeft ? 1 : -1;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * dir}, ${scale})`}>
      {/* Tail bracing against tree */}
      <polygon
        points="20,95 95,215 45,220 -5,125"
        fill="#0F172A"
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      {/* Claws gripping bark */}
      <path d="M -32,65 L -78,52 M -30,85 L -76,82" stroke="#64748B" strokeWidth={8} strokeLinecap="round" />

      {/* Body / Torso */}
      <ellipse
        cx={proudChest ? -5 : 10}
        cy={35}
        rx={proudChest ? 68 : 56}
        ry={88}
        transform="rotate(-14)"
        fill="#F8FAFC"
        stroke={INK}
        strokeWidth={7}
      />
      {/* Black Wing */}
      <path
        d="M -5,-25 C 58,-20 82,60 45,125 C 12,115 -10,55 -5,-25 Z"
        fill="#1E293B"
        stroke={INK}
        strokeWidth={6}
      />
      {/* White wing spots */}
      <circle cx={34} cy={35} r={8} fill="#FFFFFF" />
      <circle cx={42} cy={65} r={7} fill="#FFFFFF" />
      <circle cx={28} cy={88} r={6} fill="#FFFFFF" />

      {/* Head & Beak Group (pivots on neck for pecking) */}
      <g transform={`translate(-18, -58) rotate(${peckAngleDeg})`}>
        {/* Red Crest */}
        <path
          d="M -18,-42 C -12,-92 42,-88 54,-46 C 32,-52 10,-46 -18,-42 Z"
          fill="#DC2626"
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        {/* Head */}
        <circle cx={0} cy={-12} r={44} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
        {/* Black eye stripe */}
        <path
          d={headTurnToCamera ? "M -42,-14 L 42,-14" : "M -38,-14 L 38,-6"}
          stroke="#0F172A"
          strokeWidth={14}
          strokeLinecap="round"
        />

        {headTurnToCamera ? (
          <g>
            {/* Front-facing intense eyes */}
            <ellipse cx={-16} cy={-14} rx={10} ry={10 * eyeBlink} fill="#FACC15" stroke={INK} strokeWidth={3} />
            <ellipse cx={16} cy={-14} rx={10} ry={10 * eyeBlink} fill="#FACC15" stroke={INK} strokeWidth={3} />
            <circle cx={-16} cy={-14} r={4} fill={INK} />
            <circle cx={16} cy={-14} r={4} fill={INK} />
            {/* Front beak */}
            <polygon points="-10,2 10,2 0,24" fill="#94A3B8" stroke={INK} strokeWidth={5} />
          </g>
        ) : (
          <g>
            {/* Sharp profile eye */}
            <ellipse cx={-14} cy={-14} rx={11} ry={11 * eyeBlink} fill="#FACC15" stroke={INK} strokeWidth={3} />
            <circle cx={-16} cy={-14} r={5} fill={INK} />
            <circle cx={-18} cy={-17} r={2} fill="#FFFFFF" />
            {/* Confident brow */}
            <line x1={-28} y1={-28} x2={-2} y2={-22} stroke={INK} strokeWidth={5} strokeLinecap="round" />
            {/* Chisel Beak */}
            <polygon
              points="-38,-14 -116,-4 -38,10"
              fill="#94A3B8"
              stroke={INK}
              strokeWidth={6}
              strokeLinejoin="round"
            />
          </g>
        )}
      </g>
    </g>
  );
};

const CommonBird2D: React.FC<{
  x: number;
  y: number;
  scale?: number;
  peckAngleDeg?: number;
  dizzyPhase?: number;
  isDizzy?: boolean;
  facingLeft?: boolean;
}> = ({
  x,
  y,
  scale = 1,
  peckAngleDeg = 0,
  dizzyPhase = 0,
  isDizzy = false,
  facingLeft = false,
}) => {
  const wobble = isDizzy ? Math.sin(dizzyPhase * 0.25) * 14 : 0;
  const dir = facingLeft ? -1 : 1;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${wobble}) scale(${scale * dir}, ${scale})`}>
      {/* Tail */}
      <polygon points="-25,60 -85,125 -55,135 -10,80" fill="#78350F" stroke={INK} strokeWidth={5} />
      {/* Claws */}
      <path d="M 24,52 L 62,48 M 22,68 L 60,68" stroke="#D97706" strokeWidth={6} strokeLinecap="round" />
      {/* Round body */}
      <ellipse cx={0} cy={22} rx={48} ry={62} fill="#B45309" stroke={INK} strokeWidth={6} />
      <ellipse cx={16} cy={26} rx={30} ry={44} fill="#FDE68A" stroke={INK} strokeWidth={4} />
      {/* Wing */}
      <ellipse cx={-14} cy={28} rx={26} ry={40} fill="#78350F" stroke={INK} strokeWidth={5} />

      {/* Head */}
      <g transform={`translate(14, -46) rotate(${peckAngleDeg})`}>
        <circle cx={0} cy={0} r={34} fill="#B45309" stroke={INK} strokeWidth={6} />
        {/* Beak */}
        <polygon points="28,-6 68,2 28,12" fill="#F59E0B" stroke={INK} strokeWidth={5} strokeLinejoin="round" />

        {isDizzy ? (
          <g>
            {/* Comic spiral dizzy eye */}
            <circle cx={10} cy={-4} r={12} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
            <path
              d="M 10,-4 m -6,0 a 6,6 0 1,0 12,0 a 4,4 0 1,0 -8,0"
              fill="none"
              stroke={INK}
              strokeWidth={2.5}
              transform={`rotate(${dizzyPhase * 18}, 10, -4)`}
            />
            {/* Orbiting dizzy stars */}
            {[0, 1, 2].map((s) => {
              const ang = dizzyPhase * 0.14 + (s * Math.PI * 2) / 3;
              const sx = Math.cos(ang) * 42;
              const sy = -44 + Math.sin(ang) * 12;
              return <circle key={s} cx={sx} cy={sy} r={6} fill="#FACC15" stroke={INK} strokeWidth={2.5} />;
            })}
          </g>
        ) : (
          <g>
            <circle cx={10} cy={-4} r={9} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
            <circle cx={12} cy={-4} r={4.5} fill={INK} />
          </g>
        )}
      </g>
    </g>
  );
};

const Animated2DWoodpeckerScene: React.FC<{ shot: S05ShotData }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const dur = Math.max(1, shot.durationFrames - 1);
  const p = Math.min(1, Math.max(0, frame / dur));

  // O01: Medium-Wide Smooth Steady Dolly-In | Fast pecking 20x/s then sharp look at camera
  if (shot.id === "O01") {
    const camScale = interpolate(p, [0, 1], [1.0, 1.15], { easing: Easing.out(Easing.cubic) });
    const isPecking = p < 0.62;
    const peckAngle = isPecking ? Math.sin(frame * 2.6) * 20 - 12 : 0;
    const lookAtCam = p >= 0.65;
    const blink = p > 0.72 && p < 0.78 ? 0.15 : 1;

    return (
      <AbsoluteFill style={{ backgroundColor: "#022C22", overflow: "hidden" }}>
        <svg viewBox="0 0 1080 1920" width="100%" height="100%">
          <g transform={`translate(540, 960) scale(${camScale}) translate(-540, -960)`}>
            <ForestBackdrop frame={frame} />
            <TreeTrunk x={280} width={310} />

            {/* Woodchips & 2D speed motion lines during blur-fast pecking */}
            {isPecking && (
              <g>
                <path
                  d="M 420,835 L 365,815 M 420,855 L 355,855 M 420,875 L 370,895"
                  stroke="#FDE68A"
                  strokeWidth={6}
                  strokeLinecap="round"
                />
                {[0, 1, 2, 3].map((c) => {
                  const cp = ((frame * 0.18 + c * 0.25) % 1);
                  const cx = 420 + cp * 130;
                  const cy = 855 + cp * cp * 180 - cp * 70;
                  return (
                    <rect
                      key={c}
                      x={cx}
                      y={cy}
                      width={16}
                      height={9}
                      fill="#D97706"
                      stroke={INK}
                      strokeWidth={3}
                      transform={`rotate(${cp * 240}, ${cx}, ${cy})`}
                    />
                  );
                })}
              </g>
            )}

            <Woodpecker2D
              x={555}
              y={940}
              scale={1.55}
              peckAngleDeg={peckAngle}
              headTurnToCamera={lookAtCam}
              eyeBlink={blink}
            />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // O02: Extreme Close-Up (ECU) ke Smooth Pull-Back
  if (shot.id === "O02") {
    const camScale = interpolate(p, [0, 0.28, 1], [2.75, 2.75, 1.0], {
      easing: Easing.inOut(Easing.cubic),
    });
    const focusX = interpolate(p, [0, 0.28, 1], [665, 665, 540], {
      easing: Easing.inOut(Easing.cubic),
    });
    const focusY = interpolate(p, [0, 0.28, 1], [865, 865, 960], {
      easing: Easing.inOut(Easing.cubic),
    });
    const blink = p > 0.1 && p < 0.18 ? 0.1 : 1;
    const commonBirdY = interpolate(p, [0.45, 0.78], [760, 1020], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.back(1.2)),
    });

    return (
      <AbsoluteFill style={{ backgroundColor: "#022C22", overflow: "hidden" }}>
        <svg viewBox="0 0 1080 1920" width="100%" height="100%">
          <g
            transform={`translate(540, 960) scale(${camScale}) translate(${-focusX}, ${-focusY})`}
          >
            <ForestBackdrop frame={frame} />
            <TreeTrunk x={210} width={220} />
            <TreeTrunk x={870} width={240} />
            <CommonBird2D x={390} y={commonBirdY} scale={1.15} facingLeft />
            <Woodpecker2D x={635} y={960} scale={1.35} eyeBlink={blink} facingLeft={false} />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // O03: Smooth Side-by-Side Medium Shot (Cyan shockwave hits common bird!)
  if (shot.id === "O03") {
    const commonPeck = p < 0.36 ? interpolate(p, [0.18, 0.36], [0, 24]) : 0;
    const hitTime = p >= 0.36;
    const waveR = hitTime ? interpolate(p, [0.36, 0.65], [15, 155], { extrapolateRight: "clamp" }) : 0;
    const waveOp = hitTime ? interpolate(p, [0.36, 0.72], [0.95, 0], { extrapolateRight: "clamp" }) : 0;
    const wpPeck = Math.sin(frame * 2.2) * 18 - 10;

    return (
      <AbsoluteFill style={{ backgroundColor: "#022C22", overflow: "hidden" }}>
        <svg viewBox="0 0 1080 1920" width="100%" height="100%">
          <ForestBackdrop frame={frame} />
          <TreeTrunk x={180} width={210} />
          <TreeTrunk x={900} width={220} />

          {/* Left: Common bird grips left trunk & pecks left -> cyan shockwave hits brain -> dizzy */}
          <CommonBird2D
            x={360}
            y={980}
            scale={1.25}
            peckAngleDeg={commonPeck}
            isDizzy={hitTime}
            dizzyPhase={frame}
            facingLeft
          />
          {hitTime && (
            <g opacity={waveOp}>
              <circle cx={342} cy={922} r={waveR} fill="none" stroke="#22D3EE" strokeWidth={9} />
              <circle cx={342} cy={922} r={waveR * 0.65} fill="none" stroke="#67E8F9" strokeWidth={5} />
              {/* Jagged cyan bolt up beak (left) to brain (right) */}
              <polyline
                points="265,926 295,910 315,930 345,916"
                fill="none"
                stroke="#22D3EE"
                strokeWidth={8}
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Right: Woodpecker grips right trunk & pecks right smoothly */}
          <Woodpecker2D
            x={675}
            y={960}
            scale={1.35}
            peckAngleDeg={wpPeck}
            facingLeft={false}
          />
        </svg>
      </AbsoluteFill>
    );
  }

  // O04: Smooth Macro X-Ray Zoom-In (Tengkorak & Tulang Spons Emas)
  if (shot.id === "O04") {
    const camScale = interpolate(p, [0, 1], [1.0, 1.24], { easing: Easing.out(Easing.cubic) });
    const pulse = (frame % 24) / 24;
    const cyanX = interpolate(pulse, [0, 0.55], [220, 480], { extrapolateRight: "clamp" });
    const cyanOp = interpolate(pulse, [0, 0.45, 0.7], [1, 0.9, 0], { extrapolateRight: "clamp" });

    return (
      <AbsoluteFill style={{ backgroundColor: "#0F172A", overflow: "hidden" }}>
        <svg viewBox="0 0 1080 1920" width="100%" height="100%">
          <defs>
            <radialGradient id="xrayBg" cx="50%" cy="48%" r="55%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#090D16" />
            </radialGradient>
          </defs>
          <rect x={0} y={0} width={1080} height={1920} fill="url(#xrayBg)" />

          <g transform={`translate(540, 900) scale(${camScale}) translate(-540, -900)`}>
            {/* Translucent X-Ray Skull Outline */}
            <path
              d="M 160,920 L 420,840 C 480,680 760,660 840,860 C 880,990 790,1150 610,1160 L 440,1040 L 160,955 Z"
              fill="#1E3A8A"
              fillOpacity={0.38}
              stroke="#60A5FA"
              strokeWidth={7}
            />
            {/* Beak Tip Impact */}
            <circle cx={160} cy={938} r={18 + pulse * 35} fill="none" stroke="#22D3EE" strokeWidth={6} opacity={cyanOp} />

            {/* Cyan shockwave traveling from beak -> stopped at spongy bone */}
            <polyline
              points={`${cyanX - 60},932 ${cyanX - 25},914 ${cyanX},942 ${cyanX + 25},922`}
              fill="none"
              stroke="#22D3EE"
              strokeWidth={10}
              strokeLinecap="round"
              opacity={cyanOp}
            />

            {/* Golden Honeycomb Spongy Bone Shield */}
            <g>
              <path
                d="M 445,765 C 510,745 555,810 545,930 C 535,1030 485,1055 445,1010 Z"
                fill="#F59E0B"
                fillOpacity={0.45}
                stroke="#FACC15"
                strokeWidth={7}
              />
              {/* Honeycomb cells */}
              {[
                [475, 815],
                [508, 845],
                [478, 880],
                [512, 915],
                [475, 955],
                [505, 985],
              ].map(([hx, hy], idx) => (
                <circle
                  key={idx}
                  cx={hx}
                  cy={hy}
                  r={14}
                  fill="#FACC15"
                  fillOpacity={0.6 + Math.sin(frame * 0.25 + idx) * 0.25}
                  stroke="#FEF08A"
                  strokeWidth={3}
                />
              ))}
            </g>

            {/* Protected Brain (completely calm & steady) */}
            <ellipse
              cx={670}
              cy={905}
              rx={115}
              ry={92}
              fill="#FB7185"
              fillOpacity={0.85}
              stroke="#FECDD3"
              strokeWidth={6}
            />
            <path
              d="M 605,885 Q 645,850 685,885 Q 720,915 745,880"
              fill="none"
              stroke="#9F1239"
              strokeWidth={5}
              strokeLinecap="round"
            />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // O05: Smooth Macro X-Ray Tracking (Tulang Lidah / Hyoid Seatbelt)
  if (shot.id === "O05") {
    const camX = interpolate(p, [0, 1], [60, -70], { easing: Easing.inOut(Easing.cubic) });
    const camScale = interpolate(p, [0, 1], [1.05, 1.18]);
    const beltGlow = 0.75 + Math.sin(frame * 0.2) * 0.25;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0F172A", overflow: "hidden" }}>
        <svg viewBox="0 0 1080 1920" width="100%" height="100%">
          <rect x={0} y={0} width={1080} height={1920} fill="#090D16" />
          <g transform={`translate(${540 + camX}, 900) scale(${camScale}) translate(-540, -900)`}>
            {/* Translucent Skull */}
            <path
              d="M 190,920 L 420,840 C 480,680 760,660 840,860 C 880,990 790,1150 610,1160 L 440,1040 L 190,955 Z"
              fill="#1E3A8A"
              fillOpacity={0.32}
              stroke="#60A5FA"
              strokeWidth={6}
            />
            {/* Protected Brain */}
            <ellipse cx={655} cy={905} rx={110} ry={88} fill="#FB7185" stroke="#FECDD3" strokeWidth={6} />

            {/* Glowing Golden Hyoid Bone Seatbelt wrapping around back of skull */}
            <path
              d="M 270,940 C 390,1135 795,1235 885,950 C 930,740 720,625 535,705 C 460,740 420,825 405,875"
              fill="none"
              stroke="#FACC15"
              strokeWidth={20}
              strokeLinecap="round"
              opacity={beltGlow}
            />
            <path
              d="M 270,940 C 390,1135 795,1235 885,950 C 930,740 720,625 535,705 C 460,740 420,825 405,875"
              fill="none"
              stroke="#FEF08A"
              strokeWidth={7}
              strokeLinecap="round"
            />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // O06: Wide Steady Ascending Tracking (Pelatuk melesat naik, burung biasa tertinggal di bawah)
  if (shot.id === "O06") {
    const climbScroll = interpolate(p, [0, 1], [0, 920], { easing: Easing.inOut(Easing.cubic) });
    const wpY = interpolate(p, [0, 1], [1080, 640], { easing: Easing.inOut(Easing.cubic) });
    const commonY = interpolate(p, [0, 1], [1160, 1780], { easing: Easing.in(Easing.cubic) });
    const wpPeck = Math.sin(frame * 2.1) * 16 - 8;

    return (
      <AbsoluteFill style={{ backgroundColor: "#022C22", overflow: "hidden" }}>
        <svg viewBox="0 0 1080 1920" width="100%" height="100%">
          <ForestBackdrop frame={frame} scrollY={climbScroll} />
          <TreeTrunk x={190} width={200} scrollY={climbScroll} />
          <TreeTrunk x={880} width={220} scrollY={climbScroll} />

          {/* Dizzy common bird left far below, gripping left trunk */}
          <CommonBird2D x={360} y={commonY} scale={1.15} isDizzy dizzyPhase={frame} facingLeft />

          {/* Woodpecker ascending rapidly on right trunk */}
          <Woodpecker2D
            x={655}
            y={wpY}
            scale={1.35}
            peckAngleDeg={wpPeck}
            facingLeft={false}
          />
        </svg>
      </AbsoluteFill>
    );
  }

  // O07: Smooth Low-Angle Hero Shot (Melihat ke atas ke puncak dahan saat matahari sore)
  const heroScale = interpolate(p, [0, 1], [1.0, 1.12], { easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ backgroundColor: "#1E1B4B", overflow: "hidden" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <g transform={`translate(540, 1100) scale(${heroScale}) translate(-540, -1100)`}>
          <ForestBackdrop frame={frame} sunset />
          {/* Low-angle converging giant trunk */}
          <TreeTrunk x={540} width={440} skewTop={-110} />
          {/* Branch jutting out near canopy */}
          <path
            d="M 470,690 L 760,640 L 760,685 L 470,745 Z"
            fill="#451A03"
            stroke={INK}
            strokeWidth={7}
          />
          <Woodpecker2D
            x={645}
            y={575}
            scale={1.55}
            proudChest
            headTurnToCamera
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const WoodpeckerShotRenderer: React.FC<{ shot: S05ShotData }> = ({ shot }) => {
  if (shot.clipReady && shot.clipFile.trim().length > 0) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#022C22", overflow: "hidden" }}>
        <OffthreadVideo
          src={staticFile(shot.clipFile)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>
    );
  }
  return <Animated2DWoodpeckerScene shot={shot} />;
};

export const S05Woodpecker: React.FC<S05WoodpeckerProps> = ({ episode }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#022C22" }}>
      {episode.shots.map((shot) => {
        const audioDelayFrames = Math.round((shot.audioDelaySec || 0) * episode.fps);
        const hasAudio = typeof shot.audioFile === "string" && shot.audioFile.trim().length > 0;
        const hasSfx = typeof shot.sfxFile === "string" && shot.sfxFile.trim().length > 0;
        return (
          <Sequence
            key={shot.id}
            from={shot.startFrame}
            durationInFrames={shot.durationFrames}
          >
            <WoodpeckerShotRenderer shot={shot} />
            {hasSfx && shot.sfxFile ? (
              <Audio src={staticFile(shot.sfxFile)} volume={0.35} />
            ) : null}
            {hasAudio ? (
              <Sequence from={audioDelayFrames}>
                <Audio src={staticFile(shot.audioFile)} volume={1} />
              </Sequence>
            ) : null}
          </Sequence>
        );
      })}

      <S05Captions captions={episode.captions} />
    </AbsoluteFill>
  );
};
