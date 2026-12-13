import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ChibiCharacter, CHIBI_POSES } from "../../shared/chibi/ChibiCharacters";
import { ChibiHand } from "../../shared/chibi/ChibiHands";
import { Environment2D } from "../../shared/environments/Environment2D";
import type { S02Scene } from "../../shared/types/episode";
import { StudyNotebookProp } from "./S04E02PenVisual";

const OUTLINE = "#2B1B17";
const RARA_SKIN = "#FBDCC6";
const RARA_SKIN_SHADOW = "#EAB998";
const STICKER_YELLOW = "#FDE047";
const ADHESIVE_ORANGE = "#FB923C";
const LINER_BLUE = "#CBD5E1";

export const S04E05Scene: React.FC<{
  scene: S02Scene;
  sceneDurationFrames: number;
  speechEnergy: number;
}> = ({ scene, sceneDurationFrames, speechEnergy }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const p = Math.min(1, frame / Math.max(1, sceneDurationFrames));

  // Beat 1: Top-down shot — Rara pinches corner of sticker and lifts it easily from backing
  if (scene.id === "s04e05-s1") {
    const peelP = interpolate(t, [0.15, 0.85], [0, 0.75], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const cornerLiftX = interpolate(peelP, [0, 1], [0, -110]);
    const cornerLiftY = interpolate(peelP, [0, 1], [0, -85]);

    return (
      <AbsoluteFill style={{ backgroundColor: "#FEF3C7" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <rect width={1080} height={1920} fill="#D97706" />
          <g transform="translate(540, 890)">
            <rect x={-260} y={-150} width={520} height={300} rx={24} fill="#E2E8F0" stroke={OUTLINE} strokeWidth={5} />
            <text x={0} y={108} textAnchor="middle" fontSize={24} fontWeight={800} fill="#64748B" fontFamily="sans-serif">
              ALAS STIKER
            </text>
            <g transform={`translate(${cornerLiftX * 0.4}, ${cornerLiftY * 0.4}) rotate(${-peelP * 14})`}>
              <rect x={-165} y={-85} width={330} height={135} rx={22} fill={STICKER_YELLOW} stroke={OUTLINE} strokeWidth={5} />
              <text x={0} y={-4} textAnchor="middle" fontSize={44} fontWeight={900} fill={OUTLINE} fontFamily="sans-serif">
                RARA
              </text>
            </g>
          </g>
          <g transform="translate(310, 995) scale(2.8)">
            <ChibiHand x={0} y={0} angle={15} pose="openPalm" side="left" skin={RARA_SKIN} skinShadow={RARA_SKIN_SHADOW} layer="all" />
          </g>
          <g transform={`translate(${695 + cornerLiftX * 0.4}, ${815 + cornerLiftY * 0.4}) scale(2.8)`}>
            <ChibiHand x={0} y={0} angle={-24} pose="pinch" side="right" skin={RARA_SKIN} skinShadow={RARA_SKIN_SHADOW} layer="all" />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // Beat 2: Hand close-up — Rara presses the sticker onto her notebook ("Tapi pas ditempel di buku, kok bisa lengket?")
  if (scene.id === "s04e05-s2") {
    const placeP = interpolate(t, [0.15, 0.95], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const liftHandP = interpolate(t, [1.55, 2.15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

    return (
      <AbsoluteFill style={{ backgroundColor: "#FEF3C7" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <rect width={1080} height={1920} fill="#D97706" />
          <StudyNotebookProp x={540} y={940} scale={1.55} writtenProgress={1} stickerLabel={placeP > 0.7 ? "RARA" : undefined} />
          {placeP <= 0.7 && (
            <g transform={`translate(665, ${interpolate(placeP, [0, 0.7], [580, 820])})`}>
              <rect x={-145} y={-52} width={290} height={104} rx={22} fill={STICKER_YELLOW} stroke={OUTLINE} strokeWidth={5} />
              <text x={0} y={14} textAnchor="middle" fontSize={40} fontWeight={900} fill={OUTLINE} fontFamily="sans-serif">
                RARA
              </text>
            </g>
          )}
          <g
            transform={`translate(665, ${interpolate(placeP, [0, 0.95], [610, 845]) - liftHandP * 170}) scale(2.8)`}
            opacity={1 - liftHandP * 0.4}
          >
            <ChibiHand x={0} y={0} angle={-10} pose="openPalm" side="right" skin={RARA_SKIN} skinShadow={RARA_SKIN_SHADOW} layer="all" />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // Beat 4: Layer cutaway — release liner peels away while adhesive remains on sticker
  if (scene.id === "s04e05-s4") {
    const peelAngle = interpolate(p, [0.12, 0.85], [0, 36], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const peelDrop = interpolate(p, [0.12, 0.85], [0, 145], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

    return (
      <AbsoluteFill style={{ backgroundColor: "#E0F2FE" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <rect width={1080} height={1920} fill="#E0F2FE" />
          <rect x={52} y={295} width={976} height={1075} rx={40} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={6} />
          <g transform="translate(540, 385)">
            <rect x={-415} y={-36} width={260} height={58} rx={18} fill="#FEF9C3" stroke="#CA8A04" strokeWidth={3} />
            <text x={-285} y={3} textAnchor="middle" fontSize={23} fontWeight={900} fill="#713F12" fontFamily="sans-serif">
              1. Lapisan Stiker
            </text>
            <rect x={-130} y={-36} width={260} height={58} rx={18} fill="#FFEDD5" stroke="#EA580C" strokeWidth={3} />
            <text x={0} y={3} textAnchor="middle" fontSize={23} fontWeight={900} fill="#9A3412" fontFamily="sans-serif">
              2. Lapisan Perekat
            </text>
            <rect x={155} y={-36} width={260} height={58} rx={18} fill="#E2E8F0" stroke="#475569" strokeWidth={3} />
            <text x={285} y={3} textAnchor="middle" fontSize={23} fontWeight={900} fill="#1E293B" fontFamily="sans-serif">
              3. Alas Pelepas
            </text>
          </g>
          <g transform="translate(540, 725)">
            <rect x={-320} y={-65} width={640} height={82} rx={16} fill={STICKER_YELLOW} stroke={OUTLINE} strokeWidth={5} />
            <text x={0} y={-12} textAnchor="middle" fontSize={32} fontWeight={900} fill={OUTLINE} fontFamily="sans-serif">
              STIKER (RARA)
            </text>
            <rect x={-315} y={17} width={630} height={36} rx={8} fill={ADHESIVE_ORANGE} stroke={OUTLINE} strokeWidth={4} />
          </g>
          <g transform={`translate(220, ${782 + peelDrop * 0.25}) rotate(${peelAngle})`}>
            <rect x={0} y={0} width={640} height={58} rx={14} fill={LINER_BLUE} stroke={OUTLINE} strokeWidth={5} />
            <line x1={14} y1={10} x2={626} y2={10} stroke="#38BDF8" strokeWidth={8} strokeLinecap="round" />
            <text x={320} y={40} textAnchor="middle" fontSize={24} fontWeight={900} fill="#1E293B" fontFamily="sans-serif">
              ALAS PELEPAS (LICIN)
            </text>
          </g>
          <g transform="translate(540, 1275)">
            <rect x={-440} y={-42} width={880} height={82} rx={22} fill="#FEF9C3" stroke="#CA8A04" strokeWidth={3.5} />
            <text x={0} y={8} textAnchor="middle" fontSize={21} fontWeight={900} fill="#713F12" fontFamily="sans-serif">
              Alas pelepas licin membuat perekat tetap menempel di stiker saat dikupas
            </text>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // Beat 5: Continue cutaway — sticker pressed onto book cover
  if (scene.id === "s04e05-s5") {
    const pressP = interpolate(p, [0.1, 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const stickerDropY = interpolate(pressP, [0, 1], [-125, 0]);

    return (
      <AbsoluteFill style={{ backgroundColor: "#E0F2FE" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <rect width={1080} height={1920} fill="#E0F2FE" />
          <rect x={52} y={295} width={976} height={1075} rx={40} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={6} />
          <rect x={140} y={910} width={800} height={155} rx={20} fill="#3B82F6" stroke={OUTLINE} strokeWidth={5.5} />
          <text x={540} y={1000} textAnchor="middle" fontSize={32} fontWeight={900} fill="#FFFFFF" fontFamily="sans-serif">
            SAMPUL BUKU
          </text>
          <g transform={`translate(540, ${845 + stickerDropY})`}>
            <rect x={-315} y={-55} width={630} height={78} rx={16} fill={STICKER_YELLOW} stroke={OUTLINE} strokeWidth={5} />
            <text x={0} y={-4} textAnchor="middle" fontSize={32} fontWeight={900} fill={OUTLINE} fontFamily="sans-serif">
              STIKER (RARA)
            </text>
            <rect x={-310} y={23} width={620} height={36} rx={8} fill={ADHESIVE_ORANGE} stroke={OUTLINE} strokeWidth={4} />
          </g>
          <g transform={`translate(540, ${700 + stickerDropY}) scale(2.6)`}>
            <ChibiHand x={0} y={0} angle={0} pose="pointing" side="right" skin={RARA_SKIN} skinShadow={RARA_SKIN_SHADOW} layer="all" />
          </g>
          <g transform="translate(540, 1275)">
            <rect x={-440} y={-42} width={880} height={82} rx={22} fill="#FEF9C3" stroke="#CA8A04" strokeWidth={3.5} />
            <text x={0} y={8} textAnchor="middle" fontSize={21} fontWeight={900} fill="#713F12" fontFamily="sans-serif">
              Tekanan jari meratakan perekat agar menempel kuat di sampul buku
            </text>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // Beat 6: Return to opening tabletop shot — Rara lifts her labeled notebook ("Sekarang bukuku gampang dikenali!")
  const liftY = interpolate(t, [0.15, 0.8], [0, -14], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill>
      <Environment2D location="study-area" panX={0} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <ChibiCharacter
          id="lalisya"
          x={305}
          y={1285}
          scale={1.18}
          posture="standing"
          pose={{ ...CHIBI_POSES.standing_idle, lookX: 0.25, lookY: 0.1 }}
          expression="happy"
          isSpeaking={false}
          speechLevel={0}
          frame={frame}
        />
        <ChibiCharacter
          id="rara"
          x={775}
          y={1285}
          scale={1.18}
          posture="standing"
          pose={{ ...CHIBI_POSES.standing_hold_prop, lookX: -0.25, lookY: 0.1 }}
          expression="happy"
          isSpeaking={speechEnergy > 0.05}
          speechLevel={speechEnergy}
          frame={frame}
        />
        <rect x={110} y={1315} width={860} height={34} rx={12} fill="#D97706" stroke={OUTLINE} strokeWidth={5} />
        <StudyNotebookProp x={540} y={1245 + liftY} scale={0.52} writtenProgress={1} stickerLabel="RARA" />
      </svg>
    </AbsoluteFill>
  );
};
