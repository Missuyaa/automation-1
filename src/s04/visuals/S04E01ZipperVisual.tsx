import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ChibiCharacter, CHIBI_POSES } from "../../shared/chibi/ChibiCharacters";
import { ChibiHand } from "../../shared/chibi/ChibiHands";
import { Environment2D } from "../../shared/environments/Environment2D";
import type { S02Scene } from "../../shared/types/episode";

const OUTLINE = "#2B1B17";
const LALISYA_BLUE = "#1565C0";
const LALISYA_ACCENT = "#3686E0";
const LALISYA_SKIN = "#FBD8BF";
const LALISYA_SKIN_SHADOW = "#EAB694";

const BAG_RED = "#E11D48";
const BAG_RED_DARK = "#BE123C";
const BAG_TRIM = "#1E293B";
const TOOTH_TOP = "#0284C7";
const TOOTH_TOP_LIGHT = "#38BDF8";
const TOOTH_BOT = "#EA580C";
const TOOTH_BOT_LIGHT = "#FB923C";

/**
 * Reusable cel-shaded school bag with interactive zipper progress (0 = open, 1 = closed).
 */
const SchoolBagProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  zipProgress: number;
  bookInsertProgress?: number; // 0 = above bag, 1 = tucked inside
}> = ({ x, y, scale = 1, zipProgress, bookInsertProgress = 1 }) => {
  const openGap = (1 - zipProgress) * 44;
  const sliderX = interpolate(zipProgress, [0, 1], [-120, 120]);
  const bookY = interpolate(bookInsertProgress, [0, 1], [-195, -25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bookOpacity = bookInsertProgress >= 0.92 ? 0 : 1;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Shadow */}
      <ellipse cx={0} cy={132} rx={155} ry={22} fill="rgba(15,23,42,0.18)" />
      {/* Top handle */}
      <path
        d="M -42 -125 Q 0 -175 42 -125"
        fill="none"
        stroke={BAG_TRIM}
        strokeWidth={18}
        strokeLinecap="round"
      />
      {/* Bag back rim / interior when open */}
      <path
        d={`M -145 -80 Q 0 ${-118 - openGap} 145 -80 L 135 20 L -135 20 Z`}
        fill="#334155"
        stroke={OUTLINE}
        strokeWidth={5}
      />

      {/* Book being inserted into open bag */}
      {bookOpacity > 0 && (
        <g transform={`translate(0, ${bookY}) rotate(-6)`} opacity={bookOpacity}>
          <rect x={-54} y={-72} width={108} height={138} rx={10} fill="#3B82F6" stroke={OUTLINE} strokeWidth={4.5} />
          <rect x={-54} y={-72} width={22} height={138} rx={6} fill="#1D4ED8" stroke={OUTLINE} strokeWidth={4} />
          <rect x={-20} y={-46} width={58} height={24} rx={5} fill="#FEF3C7" stroke={OUTLINE} strokeWidth={2.5} />
        </g>
      )}

      {/* Bag main body */}
      <path
        d="M -155 -65 Q -165 65 -140 120 Q 0 138 140 120 Q 165 65 155 -65 Q 0 -92 -155 -65 Z"
        fill={BAG_RED}
        stroke={OUTLINE}
        strokeWidth={6}
      />
      {/* Front pocket */}
      <rect x={-105} y={10} width={210} height={88} rx={24} fill={BAG_RED_DARK} stroke={OUTLINE} strokeWidth={4.5} />
      <line x1={-85} y1={28} x2={85} y2={28} stroke="#94A3B8" strokeWidth={5} strokeLinecap="round" />

      {/* Zipper track along top */}
      {Array.from({ length: 13 }).map((_, i) => {
        const tx = -114 + i * 19;
        const isClosed = tx <= sliderX;
        const splitY = isClosed ? 0 : openGap * 0.45 * ((tx - sliderX) / 140);
        return (
          <g key={i}>
            <rect
              x={tx - 5}
              y={-82 - splitY}
              width={10}
              height={10}
              rx={2}
              fill={TOOTH_TOP_LIGHT}
              stroke={OUTLINE}
              strokeWidth={1.8}
            />
            <rect
              x={tx - 5}
              y={-72 + splitY}
              width={10}
              height={10}
              rx={2}
              fill={TOOTH_BOT_LIGHT}
              stroke={OUTLINE}
              strokeWidth={1.8}
            />
          </g>
        );
      })}

      {/* Zipper slider + pull tab */}
      <g transform={`translate(${sliderX}, -73)`}>
        <rect x={-16} y={-14} width={32} height={28} rx={7} fill="#94A3B8" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={-6} y={6} width={12} height={28} rx={5} fill="#CBD5E1" stroke={OUTLINE} strokeWidth={3} />
      </g>
    </g>
  );
};

/**
 * Shared Bedroom Study Table backdrop for S04E01 third-person shots.
 * Characters stand on the floor (y=1465) behind the study table (tabletop at y=1240).
 */
const BedroomStudyStage: React.FC<{
  characters: React.ReactNode;
  foreground: React.ReactNode;
}> = ({ characters, foreground }) => (
  <AbsoluteFill>
    <Environment2D location="bedroom" panX={0} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      {/* Characters standing on floor behind the study table */}
      {characters}
      {/* Study Table in bedroom foreground (hides lower legs naturally, heads & torsos clearly above) */}
      <rect x={110} y={1315} width={860} height={34} rx={12} fill="#D97706" stroke={OUTLINE} strokeWidth={5} />
      <rect x={120} y={1349} width={840} height={22} rx={6} fill="#B45309" stroke={OUTLINE} strokeWidth={4} />
      <rect x={165} y={1371} width={34} height={115} rx={8} fill="#92400E" stroke={OUTLINE} strokeWidth={4} />
      <rect x={881} y={1371} width={34} height={115} rx={8} fill="#92400E" stroke={OUTLINE} strokeWidth={4} />
      {/* Props on tabletop */}
      {foreground}
    </svg>
  </AbsoluteFill>
);

/**
 * Dedicated Zipper Mechanism Cutaway (S04E01 s4 & s5):
 * Fixed framing, Y-shaped internal channel, color-coded opposing teeth rows.
 * pullDirection = "close" (left->right) or "open" (right->left).
 */
const ZipperCutawayView: React.FC<{
  pullDirection: "close" | "open";
  progress: number;
}> = ({ pullDirection, progress }) => {
  // Slider position along X: closing moves LEFT -> RIGHT, opening moves RIGHT -> LEFT
  const sliderX =
    pullDirection === "close"
      ? interpolate(progress, [0.08, 0.92], [300, 760], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(progress, [0.08, 0.92], [760, 300], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const numTeeth = 14;
  const startX = 130;
  const spacing = 60;

  return (
    <AbsoluteFill style={{ backgroundColor: "#E0F2FE" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="zipBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#BAE6FD" />
          </linearGradient>
          <marker id="dirArrow" markerWidth="12" markerHeight="12" refX="8" refY="6" orient="auto">
            <path d="M0,1 L10,6 L0,11 Z" fill="#0F172A" />
          </marker>
        </defs>
        <rect width={1080} height={1920} fill="url(#zipBg)" />

        {/* Clean Cutaway Card Frame (all content safely between y=290 and y=1390, above captions) */}
        <rect
          x={52}
          y={295}
          width={976}
          height={1075}
          rx={40}
          fill="#F8FAFC"
          stroke={OUTLINE}
          strokeWidth={6}
        />

        {/* Top Legend Badges */}
        <g transform="translate(540, 380)">
          <rect x={-410} y={-40} width={250} height={62} rx={18} fill="#E0F2FE" stroke={TOOTH_TOP} strokeWidth={3.5} />
          <circle cx={-375} cy={-9} r={13} fill={TOOTH_TOP} stroke={OUTLINE} strokeWidth={2.5} />
          <text x={-350} y={0} fontSize={26} fontWeight={800} fill="#0F172A" fontFamily="sans-serif">
            Gigi Atas
          </text>

          <rect x={-125} y={-40} width={250} height={62} rx={18} fill="#FFEDD5" stroke={TOOTH_BOT} strokeWidth={3.5} />
          <circle cx={-90} cy={-9} r={13} fill={TOOTH_BOT} stroke={OUTLINE} strokeWidth={2.5} />
          <text x={-65} y={0} fontSize={26} fontWeight={800} fill="#0F172A" fontFamily="sans-serif">
            Gigi Bawah
          </text>

          <rect x={160} y={-40} width={250} height={62} rx={18} fill="#FEF3C7" stroke="#D97706" strokeWidth={3.5} />
          <text x={285} y={0} textAnchor="middle" fontSize={25} fontWeight={900} fill="#92400E" fontFamily="sans-serif">
            Jalur Bentuk Y
          </text>
        </g>

        {/* Direction Indicator Arrow (clean polygon, zero text overlap) */}
        <g transform="translate(540, 505)">
          <rect x={-280} y={-34} width={560} height={58} rx={20} fill="#E2E8F0" stroke={OUTLINE} strokeWidth={3} />
          {pullDirection === "close" ? (
            <>
              <line x1={-240} y1={-5} x2={-175} y2={-5} stroke="#0F172A" strokeWidth={6} strokeLinecap="round" />
              <polygon points="-178,-16 -156,-5 -178,6" fill="#0F172A" />
              <text x={45} y={4} textAnchor="middle" fontSize={26} fontWeight={900} fill="#0F172A" fontFamily="sans-serif">
                Tarik Menutup (Kanan)
              </text>
            </>
          ) : (
            <>
              <line x1={240} y1={-5} x2={175} y2={-5} stroke="#0F172A" strokeWidth={6} strokeLinecap="round" />
              <polygon points="178,-16 156,-5 178,6" fill="#0F172A" />
              <text x={-45} y={4} textAnchor="middle" fontSize={26} fontWeight={900} fill="#0F172A" fontFamily="sans-serif">
                Tarik Membuka (Kiri)
              </text>
            </>
          )}
        </g>

        {/* Fabric Tapes (Left open, Right closed behind slider) */}
        <g transform="translate(0, 860)">
          {/* Top fabric tape */}
          <path
            d={`M 90 -150 L ${sliderX - 30} -150 Q ${sliderX + 10} -58 ${sliderX + 45} -58 L 990 -58 L 990 -120 L ${sliderX + 45} -120 Q ${sliderX} -120 ${sliderX - 30} -210 L 90 -210 Z`}
            fill="#F43F5E"
            stroke={OUTLINE}
            strokeWidth={4}
          />
          {/* Bottom fabric tape */}
          <path
            d={`M 90 150 L ${sliderX - 30} 150 Q ${sliderX + 10} 58 ${sliderX + 45} 58 L 990 58 L 990 120 L ${sliderX + 45} 120 Q ${sliderX} 120 ${sliderX - 30} 210 L 90 210 Z`}
            fill="#E11D48"
            stroke={OUTLINE}
            strokeWidth={4}
          />

          {/* Teeth Rows: Note! To the RIGHT of sliderX they are interlocked (closed); to the LEFT of sliderX they are separated (open)! */}
          {/* Wait: check physical zipper geometry!
              If slider moves LEFT -> RIGHT to CLOSE:
              Behind the slider (to its LEFT) are the ALREADY CLOSED interlocked teeth!
              Ahead of the slider (to its RIGHT) are the OPEN separated teeth!
              Let's double check! YES!
              When you zip up from left to right:
              - Left side of slider = closed/interlocked section!
              - Right side of slider = open two rows entering the wide mouth of the Y-channel!
              Thank goodness we checked that! Let's make sure the Y-channel mouth faces RIGHT (wide opening on the right, narrow exit on the left) when pulling LEFT -> RIGHT! */}
          {Array.from({ length: numTeeth }).map((_, i) => {
            const tx = startX + i * spacing;
            const rel = tx - sliderX; // negative = left of slider (CLOSED!), positive = right of slider (OPEN!)

            let topY = -20;
            let botY = 20;
            let topRot = 0;
            let botRot = 0;

            if (rel > 75) {
              // Ahead of slider (open)
              topY = -125;
              botY = 125;
            } else if (rel > -45) {
              // Inside Y-channel converging
              const u = (rel + 45) / 120; // 0 at left exit, 1 at right entry
              topY = interpolate(u, [0, 1], [-18, -125]);
              botY = interpolate(u, [0, 1], [18, 125]);
              topRot = interpolate(u, [0, 1], [0, -24]);
              botRot = interpolate(u, [0, 1], [0, 24]);
            } else {
              // Behind slider (interlocked!)
              topY = -16;
              botY = 16;
            }

            return (
              <g key={i}>
                {/* Top tooth */}
                <g transform={`translate(${tx}, ${topY}) rotate(${topRot})`}>
                  <path
                    d="M -16 -14 L 16 -14 L 16 14 L 6 24 L -6 24 L -16 14 Z"
                    fill={TOOTH_TOP_LIGHT}
                    stroke={OUTLINE}
                    strokeWidth={3.5}
                  />
                  <circle cx={0} cy={4} r={5} fill={TOOTH_TOP} />
                </g>
                {/* Bottom tooth (offset by half spacing when interlocked so teeth mesh!) */}
                <g transform={`translate(${tx + (rel <= -45 ? 28 : 0)}, ${botY}) rotate(${botRot})`}>
                  <path
                    d="M -16 14 L 16 14 L 16 -14 L 6 -24 L -6 -24 L -16 -14 Z"
                    fill={TOOTH_BOT_LIGHT}
                    stroke={OUTLINE}
                    strokeWidth={3.5}
                  />
                  <circle cx={0} cy={-4} r={5} fill={TOOTH_BOT} />
                </g>
              </g>
            );
          })}

          {/* Cutaway Slider Housing with Y-Shaped Channel (wide mouth on RIGHT, narrow exit on LEFT) */}
          <g transform={`translate(${sliderX}, 0)`}>
            {/* Outer cutaway housing */}
            <path
              d="M -95 -64 L 110 -168 Q 145 -172 145 -130 L 145 130 Q 145 172 110 168 L -95 64 Q -120 50 -120 0 Q -120 -50 -95 -64 Z"
              fill="rgba(148, 163, 184, 0.42)"
              stroke={OUTLINE}
              strokeWidth={6}
            />
            {/* Inner Y-Channel Walls */}
            <path
              d="M -100 -42 L 125 -142 M -100 42 L 125 142"
              fill="none"
              stroke="#334155"
              strokeWidth={12}
              strokeLinecap="round"
            />
            {/* Center Diamond / Wedge Divider inside the Y-channel */}
            <polygon
              points="18,0 112,-58 128,0 112,58"
              fill="#FBBF24"
              stroke={OUTLINE}
              strokeWidth={4.5}
            />
            <text x={82} y={7} textAnchor="middle" fontSize={22} fontWeight={900} fill={OUTLINE} fontFamily="sans-serif">
              Y
            </text>
          </g>
        </g>

        {/* Bottom Explanatory Caption inside Card (above video captions) */}
        <g transform="translate(540, 1265)">
          <rect x={-440} y={-44} width={880} height={82} rx={22} fill="#FEF9C3" stroke="#CA8A04" strokeWidth={3.5} />
          <text x={0} y={8} textAnchor="middle" fontSize={25} fontWeight={900} fill="#713F12" fontFamily="sans-serif">
            {pullDirection === "close"
              ? "Jalur Y mempertemukan dan mengunci dua baris gigi"
              : "Arah terbalik: baji tengah memisahkan gigi kembali"}
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const S04E01Scene: React.FC<{
  scene: S02Scene;
  sceneDurationFrames: number;
  speechEnergy: number;
}> = ({ scene, sceneDurationFrames, speechEnergy }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const p = Math.min(1, frame / Math.max(1, sceneDurationFrames));

  // Beat 1: Bimo lifts his bag, and the corner of a notebook starts slipping out!
  if (scene.id === "s04e01-s1") {
    const bagLift = interpolate(t, [0.1, 0.7], [0, -55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const slipOut = interpolate(t, [0.4, 1.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    // bookInsertProgress: 1 = tucked, < 1 = slipping out!
    const bookPos = 1 - slipOut * 0.72;

    return (
      <BedroomStudyStage
        characters={
          <>
            <ChibiCharacter
              id="lalisya"
              x={315}
              y={1285}
              scale={1.18}
              posture="standing"
              pose={{ ...CHIBI_POSES.standing_point, lookX: 0.35, lookY: 0.15 }}
              expression="surprised"
              isSpeaking={speechEnergy > 0.05}
              speechLevel={speechEnergy}
              frame={frame}
            />
            <ChibiCharacter
              id="bimo"
              x={765}
              y={1285}
              scale={1.18}
              posture="standing"
              pose={{ ...CHIBI_POSES.standing_hold_prop, lookX: -0.35, lookY: 0.2 }}
              expression={t > 0.8 ? "surprised" : "neutral"}
              isSpeaking={false}
              speechLevel={0}
              frame={frame}
            />
          </>
        }
        foreground={
          <SchoolBagProp x={540} y={1210 + bagLift} scale={0.92} zipProgress={0.05} bookInsertProgress={bookPos} />
        }
      />
    );
  }

  // Beat 2: Hand close-up — Lalisya steadies fabric & pulls slider LEFT->RIGHT, holds half-closed
  if (scene.id === "s04e01-s2") {
    const zipP = interpolate(t, [0.45, 1.85], [0.06, 0.52], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const sliderScreenX = interpolate(zipP, [0, 1], [290, 790]);

    return (
      <AbsoluteFill style={{ backgroundColor: "#FEF3C7" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          {/* Warm bedroom study table macro surface */}
          <rect width={1080} height={1920} fill="#FDE68A" />
          <rect x={0} y={620} width={1080} height={1300} fill="#D97706" stroke={OUTLINE} strokeWidth={5} />
          <rect x={0} y={620} width={1080} height={45} fill="#F59E0B" opacity={0.45} />

          {/* Back hand layer steadying left fabric edge */}
          <g transform="translate(232, 912) scale(3.0)">
            <ChibiHand
              x={0}
              y={0}
              angle={24}
              pose="objectGrip"
              side="left"
              skin={LALISYA_SKIN}
              skinShadow={LALISYA_SKIN_SHADOW}
              layer="back"
            />
          </g>

          {/* Macro School Bag Top & Zipper */}
          <g transform="translate(540, 1020) scale(2.05)">
            <SchoolBagProp x={0} y={0} scale={1} zipProgress={zipP} bookInsertProgress={1} />
          </g>

          {/* Front fingers of left hand gripping left fabric */}
          <path d="M 60 1580 L 160 1120 L 218 948" fill="none" stroke={OUTLINE} strokeWidth={86} strokeLinecap="round" />
          <path d="M 60 1580 L 160 1120 L 218 948" fill="none" stroke={LALISYA_BLUE} strokeWidth={76} strokeLinecap="round" />
          <circle cx={218} cy={948} r={42} fill={LALISYA_ACCENT} stroke={OUTLINE} strokeWidth={4} />
          <g transform="translate(232, 912) scale(3.0)">
            <ChibiHand
              x={0}
              y={0}
              angle={24}
              pose="objectGrip"
              side="left"
              skin={LALISYA_SKIN}
              skinShadow={LALISYA_SKIN_SHADOW}
              layer="front"
            />
          </g>

          {/* Right hand pinching & pulling slider LEFT -> RIGHT */}
          <path
            d={`M ${sliderScreenX + 185} 1580 L ${sliderScreenX + 95} 1180 L ${sliderScreenX + 26} 962`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={86}
            strokeLinecap="round"
          />
          <path
            d={`M ${sliderScreenX + 185} 1580 L ${sliderScreenX + 95} 1180 L ${sliderScreenX + 26} 962`}
            fill="none"
            stroke={LALISYA_BLUE}
            strokeWidth={76}
            strokeLinecap="round"
          />
          <circle cx={sliderScreenX + 26} cy={962} r={42} fill={LALISYA_ACCENT} stroke={OUTLINE} strokeWidth={4} />
          <g transform={`translate(${sliderScreenX + 14}, 914) scale(2.9)`}>
            <ChibiHand
              x={0}
              y={0}
              angle={-15}
              pose="pinch"
              side="right"
              skin={LALISYA_SKIN}
              skinShadow={LALISYA_SKIN_SHADOW}
              layer="all"
            />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // Beat 3: Reaction close-up — Lalisya looks from slider to viewer
  if (scene.id === "s04e01-s3") {
    const lookDownToCam = interpolate(t, [0.1, 0.85], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <BedroomStudyStage
        characters={
          <ChibiCharacter
            id="lalisya"
            x={540}
            y={1295}
            scale={1.48}
            posture="standing"
            pose={{
              ...CHIBI_POSES.standing_point,
              lookX: 0.22 * lookDownToCam,
              lookY: 0.42 * lookDownToCam,
            }}
            expression="happy"
            isSpeaking={speechEnergy > 0.05}
            speechLevel={speechEnergy}
            frame={frame}
          />
        }
        foreground={
          <SchoolBagProp x={540} y={1245} scale={0.78} zipProgress={0.52} bookInsertProgress={1} />
        }
      />
    );
  }

  // Beat 4: Match cut into slider cutaway (closing, LEFT -> RIGHT)
  if (scene.id === "s04e01-s4") {
    return <ZipperCutawayView pullDirection="close" progress={p} />;
  }

  // Beat 5: Same cutaway angle, reverse slider (opening, RIGHT -> LEFT)
  if (scene.id === "s04e01-s5") {
    return <ZipperCutawayView pullDirection="open" progress={p} />;
  }

  // Beat 6: Same opening camera angle — Bimo zips bag shut, lifts it, takes two steps, pats bag
  const bimoZipP = interpolate(t, [0.15, 0.75], [0.52, 0.98], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bagLiftY = interpolate(t, [0.75, 1.25], [0, -55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stepX = interpolate(t, [1.3, 2.2], [0, 95], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const patBounce = t >= 2.25 && t <= 2.75 ? Math.sin((t - 2.25) * 16) * 8 : 0;

  return (
    <BedroomStudyStage
      characters={
        <>
          <ChibiCharacter
            id="lalisya"
            x={315}
            y={1285}
            scale={1.18}
            posture="standing"
            pose={{ ...CHIBI_POSES.standing_idle, lookX: 0.3, lookY: 0.1 }}
            expression="happy"
            isSpeaking={false}
            speechLevel={0}
            frame={frame}
          />
          <ChibiCharacter
            id="bimo"
            x={765 + stepX}
            y={1285}
            scale={1.18}
            posture="standing"
            pose={{ ...CHIBI_POSES.standing_hold_prop, lookX: -0.35, lookY: 0.1 }}
            expression="happy"
            isSpeaking={speechEnergy > 0.05}
            speechLevel={speechEnergy}
            frame={frame}
          />
        </>
      }
      foreground={
        <SchoolBagProp x={540 + stepX * 0.55} y={1210 + bagLiftY + patBounce} scale={0.92} zipProgress={bimoZipP} bookInsertProgress={1} />
      }
    />
  );
};
