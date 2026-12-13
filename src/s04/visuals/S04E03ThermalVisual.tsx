import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ChibiCharacter, CHIBI_POSES } from "../../shared/chibi/ChibiCharacters";
import { ChibiHand } from "../../shared/chibi/ChibiHands";
import { Environment2D } from "../../shared/environments/Environment2D";
import type { S02Scene } from "../../shared/types/episode";

const OUTLINE = "#2B1B17";
const BIMO_SKIN = "#FAD6BA";
const BIMO_SKIN_SHADOW = "#E6B28D";

/**
 * Fictional Direct Thermal Receipt prop.
 */
const ReceiptPaper: React.FC<{
  x: number;
  y: number;
  scale?: number;
  revealProgress?: number; // 0..1 lines revealed from bottom
  rotDeg?: number;
}> = ({ x, y, scale = 1, revealProgress = 1, rotDeg = 0 }) => {
  const lines = [
    "TOKO KAWAN",
    "----------------",
    "ROTI       5.000",
    "SUSU       7.000",
    "DONAT x2   6.000",
    "TOTAL     18.000",
  ];
  const visibleCount = Math.floor(
    interpolate(revealProgress, [0, 1], [1, lines.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotDeg}) scale(${scale})`}>
      <path
        d="M -115 -190 L 115 -190 L 115 160 L 95 174 L 75 160 L 55 174 L 35 160 L 15 174 L -5 160 L -25 174 L -45 160 L -65 174 L -85 160 L -115 174 Z"
        fill="#FFFFFF"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      {lines.slice(0, visibleCount).map((line, i) => (
        <text
          key={i}
          x={0}
          y={-135 + i * 48}
          textAnchor="middle"
          fontSize={i === 0 || i === 5 ? 24 : 21}
          fontWeight={i === 0 || i === 5 ? 900 : 700}
          fill="#1E293B"
          fontFamily="monospace"
        >
          {line}
        </text>
      ))}
    </g>
  );
};

/**
 * Neighborhood Shop Counter backdrop for S04E03 third-person shots.
 */
const ShopCounterStage: React.FC<{
  characters: React.ReactNode;
  foreground: React.ReactNode;
}> = ({ characters, foreground }) => (
  <AbsoluteFill>
    <Environment2D location="kitchen" panX={0} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      {/* Shop Signboard on back wall */}
      <rect x={330} y={295} width={420} height={74} rx={18} fill="#FEF3C7" stroke={OUTLINE} strokeWidth={4.5} />
      <text x={540} y={343} textAnchor="middle" fontSize={32} fontWeight={900} fill="#92400E" fontFamily="sans-serif">
        TOKO KAWAN
      </text>
      {characters}
      {/* Shop Counter */}
      <rect x={95} y={1315} width={890} height={38} rx={12} fill="#0EA5E9" stroke={OUTLINE} strokeWidth={5} />
      <rect x={110} y={1353} width={860} height={145} rx={8} fill="#0284C7" stroke={OUTLINE} strokeWidth={4.5} />
      {foreground}
    </svg>
  </AbsoluteFill>
);

export const S04E03Scene: React.FC<{
  scene: S02Scene;
  sceneDurationFrames: number;
  speechEnergy: number;
}> = ({ scene, sceneDurationFrames, speechEnergy }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const p = Math.min(1, frame / Math.max(1, sceneDurationFrames));

  // Beat 1: Receipt printer buzzes; Bimo waits until strip stops moving, then picks it up
  if (scene.id === "s04e03-s1") {
    const printP = interpolate(t, [0.1, 1.05], [0.15, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const pickUpY = interpolate(t, [1.25, 1.85], [0, -110], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const paperLift = interpolate(printP, [0.15, 1], [150, 0]) + pickUpY;

    return (
      <AbsoluteFill style={{ backgroundColor: "#E0F2FE" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <rect width={1080} height={1920} fill="#BAE6FD" />
          {/* Counter surface */}
          <rect x={0} y={1080} width={1080} height={840} fill="#0284C7" stroke={OUTLINE} strokeWidth={5} />

          {/* Receipt emerging from printer slot */}
          <g transform={`translate(0, ${paperLift})`}>
            <ReceiptPaper x={540} y={670} scale={1.7} revealProgress={printP} />
          </g>

          {/* Direct Thermal Receipt Printer Housing */}
          <g transform="translate(540, 1080)">
            <rect x={-260} y={-120} width={520} height={240} rx={30} fill="#334155" stroke={OUTLINE} strokeWidth={6} />
            <rect x={-210} y={-120} width={420} height={26} rx={8} fill="#0F172A" />
            <rect x={-210} y={-55} width={420} height={125} rx={18} fill="#475569" stroke={OUTLINE} strokeWidth={4} />
            <circle cx={155} cy={-82} r={12} fill="#22C55E" stroke={OUTLINE} strokeWidth={2.5} />
            <text x={0} y={18} textAnchor="middle" fontSize={26} fontWeight={900} fill="#E2E8F0" fontFamily="sans-serif">
              PRINTER TERMAL
            </text>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // Beat 2: Two-shot — Bimo takes & turns receipt, Lalisya points at printer
  if (scene.id === "s04e03-s2") {
    const turnAngle = interpolate(Math.sin(t * 2.5), [-1, 1], [-12, 12]);
    return (
      <ShopCounterStage
        characters={
          <>
            <ChibiCharacter
              id="lalisya"
              x={330}
              y={1285}
              scale={1.18}
              posture="standing"
              pose={{ ...CHIBI_POSES.standing_point, lookX: -0.25, lookY: 0.2 }}
              expression="curious"
              isSpeaking={speechEnergy > 0.05}
              speechLevel={speechEnergy}
              frame={frame}
            />
            <ChibiCharacter
              id="bimo"
              x={745}
              y={1285}
              scale={1.18}
              posture="standing"
              pose={{ ...CHIBI_POSES.standing_hold_prop, lookX: -0.15, lookY: 0.25 }}
              expression="confused"
              isSpeaking={false}
              speechLevel={0}
              frame={frame}
            />
          </>
        }
        foreground={
          <>
            {/* Printer on left counter */}
            <g transform="translate(215, 1255) scale(0.45)">
              <rect x={-220} y={-110} width={440} height={220} rx={26} fill="#334155" stroke={OUTLINE} strokeWidth={8} />
              <circle cx={140} cy={-70} r={14} fill="#22C55E" />
            </g>
            {/* Bimo holding & turning receipt */}
            <ReceiptPaper x={705} y={1145} scale={0.58} revealProgress={1} rotDeg={turnAngle} />
          </>
        }
      />
    );
  }

  // Beat 3: Reaction close-up — Lalisya holds receipt where it can still be seen
  if (scene.id === "s04e03-s3") {
    return (
      <ShopCounterStage
        characters={
          <ChibiCharacter
            id="lalisya"
            x={540}
            y={1295}
            scale={1.45}
            posture="standing"
            pose={{ ...CHIBI_POSES.standing_point, lookX: 0, lookY: 0 }}
            expression="happy"
            isSpeaking={speechEnergy > 0.05}
            speechLevel={speechEnergy}
            frame={frame}
          />
        }
        foreground={<ReceiptPaper x={410} y={1145} scale={0.62} revealProgress={1} rotDeg={-6} />}
      />
    );
  }

  // Beat 4: Side cutaway — Direct thermal print head heating elements & thermal paper
  if (scene.id === "s04e03-s4") {
    const paperShift = interpolate(p, [0, 1], [0, 320]);
    const elements = [0, 1, 2, 3, 4, 5, 6];

    return (
      <AbsoluteFill style={{ backgroundColor: "#E0F2FE" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <rect width={1080} height={1920} fill="#E0F2FE" />
          <rect x={52} y={295} width={976} height={1075} rx={40} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={6} />

          {/* Top Badges */}
          <g transform="translate(540, 385)">
            <rect x={-415} y={-36} width={390} height={58} rx={18} fill="#FFEDD5" stroke="#EA580C" strokeWidth={3} />
            <text x={-220} y={3} textAnchor="middle" fontSize={23} fontWeight={900} fill="#9A3412" fontFamily="sans-serif">
              Elemen Pemanas (Tanpa Tinta)
            </text>
            <rect x={25} y={-36} width={390} height={58} rx={18} fill="#E2E8F0" stroke="#334155" strokeWidth={3} />
            <text x={220} y={3} textAnchor="middle" fontSize={23} fontWeight={900} fill="#0F172A" fontFamily="sans-serif">
              Kertas Termal Berubah Gelap
            </text>
          </g>

          {/* Moving Thermal Paper Sheet */}
          <g transform="translate(0, 895)">
            {/* Paper base + thermal coating top layer */}
            <rect x={110} y={-24} width={860} height={74} rx={8} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={4.5} />
            <rect x={110} y={-24} width={860} height={18} fill="#FEF3C7" stroke={OUTLINE} strokeWidth={2.5} />

            {/* Darkened spots formed at & to the right of the print head (x=540) */}
            {Array.from({ length: 12 }).map((_, idx) => {
              const markX = 540 + ((idx * 55 + paperShift) % 410);
              const isHeated = markX >= 535 && markX <= 930;
              return (
                <rect
                  key={idx}
                  x={markX}
                  y={-23}
                  width={26}
                  height={16}
                  rx={4}
                  fill="#1E293B"
                  opacity={isHeated ? 0.95 : 0}
                />
              );
            })}

            {/* Platen roller beneath paper */}
            <circle cx={540} cy={112} r={58} fill="#475569" stroke={OUTLINE} strokeWidth={5} />
            <circle cx={540} cy={112} r={22} fill="#94A3B8" stroke={OUTLINE} strokeWidth={3.5} />
          </g>

          {/* Direct Thermal Print Head above paper */}
          <g transform="translate(540, 775)">
            <path
              d="M -160 -220 L 160 -220 L 110 80 L -110 80 Z"
              fill="#64748B"
              stroke={OUTLINE}
              strokeWidth={5.5}
            />
            <text x={0} y={-105} textAnchor="middle" fontSize={27} fontWeight={900} fill="#FFFFFF" fontFamily="sans-serif">
              KEPALA CETAK
            </text>
            <text x={0} y={-68} textAnchor="middle" fontSize={23} fontWeight={800} fill="#FDE047" fontFamily="sans-serif">
              TERMAL
            </text>
            {/* Active Heating Elements along bottom contact edge */}
            {elements.map((el) => {
              const active = Math.sin(frame * 0.35 + el * 1.3) > -0.15;
              return (
                <g key={el} transform={`translate(${(el - 3) * 28}, 82)`}>
                  <rect
                    x={-10}
                    y={-10}
                    width={20}
                    height={18}
                    rx={4}
                    fill={active ? "#FB923C" : "#334155"}
                    stroke={OUTLINE}
                    strokeWidth={2.5}
                  />
                  {active && <circle cx={0} cy={10} r={14} fill="rgba(251, 146, 60, 0.38)" />}
                </g>
              );
            })}
          </g>

          {/* Bottom Pill */}
          <g transform="translate(540, 1275)">
            <rect x={-430} y={-40} width={860} height={78} rx={22} fill="#FEF9C3" stroke="#CA8A04" strokeWidth={3.5} />
            <text x={0} y={9} textAnchor="middle" fontSize={25} fontWeight={900} fill="#713F12" fontFamily="sans-serif">
              Panas memicu reaksi warna gelap di lapisan kertas termal
            </text>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // Beat 5: Top-down macro — dots forming readable "12.000" row by row
  if (scene.id === "s04e03-s5") {
    // 5x7 dot matrix for "120" / "RP 12"
    const glyphRows = [
      "01100.01110.000.01110.01110",
      "10100.10001.000.10001.10001",
      "00100.00010.000.10001.10001",
      "00100.00100.000.10001.10001",
      "00100.01000.000.10001.10001",
      "00100.10000.010.10001.10001",
      "11111.11111.010.01110.01110",
    ];
    const revealedRows = Math.floor(
      interpolate(p, [0.05, 0.85], [1, 7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    );

    return (
      <AbsoluteFill style={{ backgroundColor: "#E0F2FE" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <rect width={1080} height={1920} fill="#E0F2FE" />
          <rect x={52} y={295} width={976} height={1075} rx={40} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={6} />

          {/* Macro Thermal Paper Strip */}
          <rect x={115} y={465} width={850} height={630} rx={24} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={5} />
          <text x={540} y={535} textAnchor="middle" fontSize={30} fontWeight={900} fill="#475569" fontFamily="sans-serif">
            MAKRO BARIS CETAK: "12.000"
          </text>

          {/* Dot Matrix Grid */}
          <g transform="translate(175, 600)">
            {glyphRows.map((rowStr, rIdx) => {
              const rowActive = rIdx < revealedRows;
              return Array.from(rowStr).map((ch, cIdx) => {
                if (ch === ".") return null;
                const isOn = ch === "1" && rowActive;
                return (
                  <circle
                    key={`${rIdx}-${cIdx}`}
                    cx={cIdx * 28}
                    cy={rIdx * 56}
                    r={11}
                    fill={isOn ? "#0F172A" : "#E2E8F0"}
                    stroke={isOn ? "#0F172A" : "#CBD5E1"}
                    strokeWidth={2}
                  />
                );
              });
            })}
            {/* Active thermal scan line */}
            {revealedRows < 7 && (
              <rect
                x={-15}
                y={revealedRows * 56 - 20}
                width={760}
                height={40}
                rx={10}
                fill="rgba(251, 146, 60, 0.25)"
                stroke="#EA580C"
                strokeWidth={3}
              />
            )}
          </g>

          <g transform="translate(540, 1275)">
            <rect x={-430} y={-40} width={860} height={78} rx={22} fill="#FEF9C3" stroke="#CA8A04" strokeWidth={3.5} />
            <text x={0} y={9} textAnchor="middle" fontSize={26} fontWeight={900} fill="#713F12" fontFamily="sans-serif">
              Titik-titik panas tersusun baris demi baris menjadi huruf & angka
            </text>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // Beat 6: Return to Bimo looking at the printed thermal receipt
  return (
    <ShopCounterStage
      characters={
        <>
          <ChibiCharacter
            id="lalisya"
            x={330}
            y={1285}
            scale={1.18}
            posture="standing"
            pose={{ ...CHIBI_POSES.standing_idle, lookX: 0.35, lookY: 0.15 }}
            expression="happy"
            isSpeaking={false}
            speechLevel={0}
            frame={frame}
          />
          <ChibiCharacter
            id="bimo"
            x={735}
            y={1285}
            scale={1.18}
            posture="standing"
            pose={{ ...CHIBI_POSES.standing_hold_prop, lookX: -0.25, lookY: 0.25 }}
            expression="happy"
            isSpeaking={speechEnergy > 0.05}
            speechLevel={speechEnergy}
            frame={frame}
          />
        </>
      }
      foreground={
        <>
          <ReceiptPaper x={635} y={1195} scale={0.46} revealProgress={1} rotDeg={0} />
          <g transform="translate(740, 1185) scale(1.25)">
            <ChibiHand
              x={0}
              y={0}
              angle={-15}
              pose="pinch"
              side="right"
              skin={BIMO_SKIN}
              skinShadow={BIMO_SKIN_SHADOW}
              layer="all"
            />
          </g>
        </>
      }
    />
  );
};
