import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ChibiCharacter, CHIBI_POSES } from "../../shared/chibi/ChibiCharacters";
import { Environment2D } from "../../shared/environments/Environment2D";
import type { S02Scene } from "../../shared/types/episode";

const OUTLINE = "#2B1B17";
const TAPE_YELLOW = "#FACC15";
const TAPE_DARK = "#CA8A04";
const CASE_BLUE = "#0284C7";
const BOX_TEAL = "#14B8A6";
const BOX_TEAL_DARK = "#0F766E";

export const S04E04Scene: React.FC<{
  scene: S02Scene;
  sceneDurationFrames: number;
  speechEnergy: number;
}> = ({ scene, sceneDurationFrames, speechEnergy }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const p = Math.min(1, frame / Math.max(1, sceneDurationFrames));

  // Beat 1: Lalisya wants to see if storage box fits on desk; Dito hooks tape over edge & extends it,
  // then tilts tape at end so curved profile becomes visible
  if (scene.id === "s04e04-s1") {
    const extLen = interpolate(t, [0.15, 1.05], [95, 330], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const tiltP = interpolate(t, [3.8, 4.4], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <AbsoluteFill>
        <Environment2D location="study-area" panX={0} />
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <ChibiCharacter
            id="lalisya"
            x={260}
            y={1285}
            scale={1.18}
            posture="standing"
            pose={{ ...CHIBI_POSES.standing_point, lookX: 0.45, lookY: 0.2 }}
            expression="curious"
            isSpeaking={speechEnergy > 0.05}
            speechLevel={speechEnergy}
            frame={frame}
          />
          <ChibiCharacter
            id="dito"
            x={520}
            y={1285}
            scale={1.18}
            posture="standing"
            pose={{ ...CHIBI_POSES.standing_hold_prop, lookX: 0.35, lookY: 0.25 }}
            expression="happy"
            isSpeaking={false}
            speechLevel={0}
            frame={frame}
          />

          {/* Study Table ending at x=620 so open space below extended blade is clearly visible */}
          <rect x={90} y={1315} width={530} height={36} rx={12} fill="#D97706" stroke={OUTLINE} strokeWidth={5} />
          <rect x={100} y={1351} width={510} height={24} rx={6} fill="#B45309" stroke={OUTLINE} strokeWidth={4} />
          <rect x={140} y={1375} width={34} height={110} rx={8} fill="#92400E" stroke={OUTLINE} strokeWidth={4} />
          <rect x={555} y={1375} width={34} height={110} rx={8} fill="#92400E" stroke={OUTLINE} strokeWidth={4} />

          {/* Storage box waiting on left side of desk */}
          <g transform="translate(215, 1265)">
            <rect x={-72} y={-44} width={144} height={92} rx={12} fill={BOX_TEAL} stroke={OUTLINE} strokeWidth={4.5} />
            <rect x={-78} y={-52} width={156} height={20} rx={6} fill={BOX_TEAL_DARK} stroke={OUTLINE} strokeWidth={4} />
          </g>

          {/* Tape Measure hooked at edge & extended */}
          <g transform={`translate(525, 1255) rotate(${-tiltP * 14})`}>
            <rect x={-52} y={-48} width={104} height={100} rx={24} fill={CASE_BLUE} stroke={OUTLINE} strokeWidth={5} />
            <circle cx={0} cy={2} r={24} fill="#E2E8F0" stroke={OUTLINE} strokeWidth={3.5} />
            <rect x={48} y={24} width={extLen} height={20 + tiltP * 8} rx={4} fill={TAPE_YELLOW} stroke={OUTLINE} strokeWidth={3.5} />
            {tiltP > 0.3 && (
              <path d={`M ${48 + extLen - 10} 26 Q ${48 + extLen} 38 ${48 + extLen - 10} 50`} fill="none" stroke="#EF4444" strokeWidth={5} />
            )}
            <path d={`M ${48 + extLen} 24 L ${48 + extLen} 54`} stroke="#475569" strokeWidth={7} strokeLinecap="round" />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // Beat 2: Close-up from the tip — showing the blade's transverse curve across its width
  if (scene.id === "s04e04-s2") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#FEF3C7" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <rect width={1080} height={1920} fill="#FDE68A" />
          <rect x={0} y={1180} width={1080} height={740} fill="#D97706" stroke={OUTLINE} strokeWidth={5} />
          <g transform="translate(540, 815)">
            <rect x={-165} y={-145} width={330} height={290} rx={64} fill={CASE_BLUE} stroke={OUTLINE} strokeWidth={7} />
            <circle cx={0} cy={0} r={62} fill="#E2E8F0" stroke={OUTLINE} strokeWidth={5} />
          </g>
          <path
            d="M 410 885 L 250 1120 Q 540 1205 830 1120 L 670 885 Q 540 935 410 885 Z"
            fill={TAPE_YELLOW}
            stroke={OUTLINE}
            strokeWidth={6}
          />
          <path d="M 250 1120 Q 540 1215 830 1120" fill="none" stroke="#EF4444" strokeWidth={12} strokeLinecap="round" />
          <g transform="translate(540, 1265)">
            <rect x={-230} y={-34} width={460} height={64} rx={20} fill="#FEF9C3" stroke="#CA8A04" strokeWidth={4} />
            <text x={0} y={8} textAnchor="middle" fontSize={28} fontWeight={900} fill="#713F12" fontFamily="sans-serif">
              Melengkung ke Samping!
            </text>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // Beat 4: Locked comparison shot (flat vs transversely curved)
  if (scene.id === "s04e04-s4") {
    const sagAmount = interpolate(p, [0.1, 0.75], [20, 165], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <AbsoluteFill style={{ backgroundColor: "#E0F2FE" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <rect width={1080} height={1920} fill="#E0F2FE" />
          <rect x={52} y={295} width={976} height={1075} rx={40} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={6} />

          {/* TOP: Flat Strip */}
          <g transform="translate(150, 520)">
            <rect x={0} y={-85} width={410} height={54} rx={16} fill="#FEE2E2" stroke="#DC2626" strokeWidth={3} />
            <text x={205} y={-49} textAnchor="middle" fontSize={24} fontWeight={900} fill="#991B1B" fontFamily="sans-serif">
              Pita Datar (Mudah Melendut)
            </text>
            <rect x={0} y={-10} width={84} height={90} rx={12} fill="#475569" stroke={OUTLINE} strokeWidth={4} />
            <path d={`M 84 25 Q 360 ${25 + sagAmount * 0.45} 680 ${25 + sagAmount}`} fill="none" stroke={TAPE_YELLOW} strokeWidth={26} strokeLinecap="round" />
            <path d={`M 84 25 Q 360 ${25 + sagAmount * 0.45} 680 ${25 + sagAmount}`} fill="none" stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
          </g>

          <line x1={120} y1={825} x2={960} y2={825} stroke="#CBD5E1" strokeWidth={4} strokeDasharray="12 10" />

          {/* BOTTOM: Transversely Curved Strip */}
          <g transform="translate(150, 965)">
            <rect x={0} y={-85} width={470} height={54} rx={16} fill="#DCFCE7" stroke="#16A34A" strokeWidth={3} />
            <text x={235} y={-49} textAnchor="middle" fontSize={24} fontWeight={900} fill="#166534" fontFamily="sans-serif">
              Pita Melengkung (Kaku & Lurus)
            </text>
            <g transform="translate(650, -58)">
              <rect x={-90} y={-28} width={180} height={56} rx={14} fill="#FEF9C3" stroke={OUTLINE} strokeWidth={3} />
              <path d="M -50 6 Q 0 -16 50 6" fill="none" stroke={TAPE_DARK} strokeWidth={8} strokeLinecap="round" />
            </g>
            <rect x={0} y={-10} width={84} height={90} rx={12} fill="#475569" stroke={OUTLINE} strokeWidth={4} />
            <path d={`M 84 25 Q 360 28 680 ${25 + sagAmount * 0.12}`} fill="none" stroke={TAPE_YELLOW} strokeWidth={28} strokeLinecap="round" />
            <path d={`M 84 19 Q 360 22 680 ${19 + sagAmount * 0.12}`} fill="none" stroke={TAPE_DARK} strokeWidth={5} strokeLinecap="round" />
          </g>

          <g transform="translate(540, 1275)">
            <rect x={-440} y={-42} width={880} height={82} rx={22} fill="#FEF9C3" stroke="#CA8A04" strokeWidth={3.5} />
            <text x={0} y={8} textAnchor="middle" fontSize={21} fontWeight={900} fill="#713F12" fontFamily="sans-serif">
              Lengkungan melintang membuat pita jauh lebih kaku dan tahan melendut
            </text>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // Beat 5: Housing coil cutaway (curve flattens inside housing)
  if (scene.id === "s04e04-s5") {
    const retractP = interpolate(p, [0.08, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const bladeOut = interpolate(retractP, [0, 1], [340, 40]);
    const coilTurns = retractP * 360;

    return (
      <AbsoluteFill style={{ backgroundColor: "#E0F2FE" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <rect width={1080} height={1920} fill="#E0F2FE" />
          <rect x={52} y={295} width={976} height={1075} rx={40} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={6} />
          <g transform="translate(420, 825)">
            <rect x={-230} y={-230} width={460} height={460} rx={95} fill="rgba(2, 132, 199, 0.22)" stroke={OUTLINE} strokeWidth={7} />
            <g transform={`rotate(${coilTurns})`}>
              {[155, 130, 105, 80].map((r, idx) => (
                <circle key={idx} cx={0} cy={0} r={r} fill="none" stroke={idx % 2 === 0 ? TAPE_YELLOW : TAPE_DARK} strokeWidth={14} />
              ))}
            </g>
            <circle cx={0} cy={0} r={44} fill="#475569" stroke={OUTLINE} strokeWidth={5} />
            <rect x={150} y={142} width={110} height={20} rx={4} fill={TAPE_YELLOW} stroke={OUTLINE} strokeWidth={3.5} />
            <rect x={230} y={138} width={bladeOut} height={28} rx={6} fill={TAPE_YELLOW} stroke={OUTLINE} strokeWidth={4} />
          </g>
          <g transform="translate(540, 405)">
            <rect x={-360} y={-34} width={720} height={60} rx={18} fill="#DBEAFE" stroke={CASE_BLUE} strokeWidth={3} />
            <text x={0} y={5} textAnchor="middle" fontSize={26} fontWeight={900} fill="#1E3A8A" fontFamily="sans-serif">
              Masuk Rumah Meteran: Pita Merata Lalu Tergulung
            </text>
          </g>
          <g transform="translate(540, 1275)">
            <rect x={-440} y={-42} width={880} height={82} rx={22} fill="#FEF9C3" stroke="#CA8A04" strokeWidth={3.5} />
            <text x={0} y={8} textAnchor="middle" fontSize={22} fontWeight={900} fill="#713F12" fontFamily="sans-serif">
              Pita yang datar mudah digulung rapat di dalam rumah meteran
            </text>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // Beat 6: Return to table — Dito reads the measurement
  return (
    <AbsoluteFill>
      <Environment2D location="study-area" panX={0} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <ChibiCharacter
          id="lalisya"
          x={245}
          y={1285}
          scale={1.18}
          posture="standing"
          pose={{ ...CHIBI_POSES.standing_hold_prop, lookX: 0.35, lookY: 0.2 }}
          expression="happy"
          isSpeaking={false}
          speechLevel={0}
          frame={frame}
        />
        <ChibiCharacter
          id="dito"
          x={795}
          y={1285}
          scale={1.18}
          posture="standing"
          pose={{ ...CHIBI_POSES.standing_point, lookX: -0.25, lookY: 0.25 }}
          expression="happy"
          isSpeaking={speechEnergy > 0.05}
          speechLevel={speechEnergy}
          frame={frame}
        />
        <rect x={140} y={1315} width={800} height={36} rx={12} fill="#D97706" stroke={OUTLINE} strokeWidth={5} />
        <rect x={145} y={1292} width={660} height={22} rx={4} fill={TAPE_YELLOW} stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={785} y={1242} width={84} height={74} rx={18} fill={CASE_BLUE} stroke={OUTLINE} strokeWidth={4.5} />
        <rect x={445} y={1205} width={190} height={56} rx={16} fill="#FEF9C3" stroke={OUTLINE} strokeWidth={3.5} />
        <text x={540} y={1242} textAnchor="middle" fontSize={28} fontWeight={900} fill={OUTLINE} fontFamily="sans-serif">
          120 cm
        </text>
      </svg>
    </AbsoluteFill>
  );
};
