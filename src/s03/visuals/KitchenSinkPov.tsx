import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ChibiHand } from "../../shared/chibi/ChibiHands";

const OUTLINE = "#2B1B17";
const BIMO_TEAL = "#0099A8";
const BIMO_TEAL_DARK = "#00717D";
const BIMO_SKIN = "#FAD6BA";
const BIMO_SKIN_SHADOW = "#E6B28D";

export type SinkPovStage =
  | "s1_rinse_oily"
  | "s3_soap_and_scrub"
  | "s4_macro_rinse_clean";

/**
 * Dedicated First-Person Kitchen Sink POV (Bimo's perspective).
 * Renders Bimo's two teal sleeves & 5-digit hands ONLY (never Bimo's full body),
 * with consistent back-hand -> object -> front-fingers occlusion over the sink basin & drain.
 */
export const KitchenSinkPov: React.FC<{
  stage: SinkPovStage;
  sceneDurationFrames: number;
}> = ({ stage, sceneDurationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const p = Math.min(1, frame / Math.max(1, sceneDurationFrames));

  const isMacro = stage === "s4_macro_rinse_clean";
  const soapPourActive = stage === "s3_soap_and_scrub" && t < 1.65;
  const scrubActive = stage === "s3_soap_and_scrub" && t >= 1.65;

  const camScale = isMacro
    ? interpolate(p, [0, 1], [1.08, 1.18])
    : soapPourActive
    ? interpolate(t, [0, 1.4], [1.06, 1.14], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : interpolate(p, [0, 1], [1.0, 1.05]);

  // Faucet state
  const faucetOn =
    stage === "s1_rinse_oily"
      ? t < 3.6
      : stage === "s4_macro_rinse_clean"
      ? t > 0.25
      : false;

  // Plate tilt during S1 rinsing
  const plateTilt =
    stage === "s1_rinse_oily" && t < 3.5
      ? Math.sin(t * 2.8) * 7
      : 0;

  // Oil & Foam visibility across states
  const oilOpacity =
    stage === "s1_rinse_oily"
      ? 0.88
      : stage === "s3_soap_and_scrub"
      ? interpolate(p, [0.35, 0.95], [0.85, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(p, [0.15, 0.72], [0.35, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const foamOpacity =
    stage === "s3_soap_and_scrub"
      ? interpolate(p, [0.32, 0.68], [0, 0.92], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : stage === "s4_macro_rinse_clean"
      ? interpolate(p, [0.15, 0.82], [0.92, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 0;

  const foamWashY = stage === "s4_macro_rinse_clean"
    ? interpolate(p, [0.15, 0.85], [0, 185], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;

  const isClean = stage === "s4_macro_rinse_clean" && p > 0.74;

  // S3 soap squeeze + circular scrubbing
  const scrubX = scrubActive ? Math.sin((t - 1.65) * 6.5) * 58 : 0;
  const scrubY = scrubActive ? Math.cos((t - 1.65) * 6.5) * 32 : 0;

  // S1 pointing at oil after turning off faucet
  const pointingOil = stage === "s1_rinse_oily" && t >= 3.7;

  // Left hand holds sponge during soapPourActive; otherwise grips left rim of plate
  const leftHoldingSponge = soapPourActive;

  return (
    <AbsoluteFill style={{ backgroundColor: "#E2E8F0", overflow: "hidden" }}>
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{
          transform: `scale(${camScale})`,
          transformOrigin: soapPourActive ? "510px 940px" : "540px 960px",
        }}
      >
        {/* Kitchen Backsplash Tiles */}
        <rect width={1080} height={680} fill="#F1F5F9" />
        {[1, 2, 3, 4].map((r) => (
          <line key={`h${r}`} x1={0} y1={r * 140} x2={1080} y2={r * 140} stroke="#CBD5E1" strokeWidth={3} />
        ))}
        {[1, 2, 3, 4, 5].map((c) => (
          <line key={`v${c}`} x1={c * 180} y1={0} x2={c * 180} y2={680} stroke="#CBD5E1" strokeWidth={3} />
        ))}

        {/* Stone Countertop */}
        <rect x={0} y={660} width={1080} height={1260} fill="#E2E8F0" stroke={OUTLINE} strokeWidth={5} />
        <rect x={40} y={710} width={1000} height={740} rx={48} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={5} />

        {/* Stainless-Steel Sink Basin */}
        <rect x={95} y={760} width={890} height={630} rx={42} fill="#CBD5E1" stroke="#475569" strokeWidth={6} />
        <rect x={125} y={790} width={830} height={570} rx={32} fill="#94A3B8" stroke="#64748B" strokeWidth={4} />
        {/* Sink Drain */}
        <circle cx={540} cy={1215} r={44} fill="#475569" stroke="#1E293B" strokeWidth={4} />
        <circle cx={540} cy={1215} r={24} fill="#1E293B" />

        {/* Faucet Base & Curved Spout */}
        <rect x={475} y={625} width={130} height={46} rx={14} fill="#64748B" stroke={OUTLINE} strokeWidth={4} />
        <path
          d="M 540 625 L 540 530 Q 540 470 590 470 Q 640 470 640 530"
          fill="none"
          stroke="#94A3B8"
          strokeWidth={34}
          strokeLinecap="round"
        />
        <path
          d="M 540 625 L 540 530 Q 540 470 590 470 Q 640 470 640 530"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth={22}
          strokeLinecap="round"
        />
        {/* Faucet Outlet centered above plate */}
        <rect x={515} y={665} width={50} height={38} rx={10} fill="#475569" stroke={OUTLINE} strokeWidth={3.5} />

        {/* BACK HAND LAYERS (behind plate when gripping plate rims) */}
        {!leftHoldingSponge && (
          <g>
            <path d="M 110 1920 L 210 1320 L 330 1045" fill="none" stroke={OUTLINE} strokeWidth={84} strokeLinecap="round" />
            <path d="M 110 1920 L 210 1320 L 330 1045" fill="none" stroke={BIMO_TEAL} strokeWidth={74} strokeLinecap="round" />
            <circle cx={330} cy={1045} r={40} fill={BIMO_TEAL_DARK} stroke={OUTLINE} strokeWidth={4} />
            <g transform="translate(324, 1004) scale(2.8)">
              <ChibiHand
                x={0}
                y={0}
                angle={-15}
                pose="objectGrip"
                side="left"
                skin={BIMO_SKIN}
                skinShadow={BIMO_SKIN_SHADOW}
                layer="back"
              />
            </g>
          </g>
        )}

        {!pointingOil && !scrubActive && !soapPourActive && (
          <g>
            <path d="M 970 1920 L 860 1320 L 750 1045" fill="none" stroke={OUTLINE} strokeWidth={84} strokeLinecap="round" />
            <path d="M 970 1920 L 860 1320 L 750 1045" fill="none" stroke={BIMO_TEAL} strokeWidth={74} strokeLinecap="round" />
            <circle cx={750} cy={1045} r={40} fill={BIMO_TEAL_DARK} stroke={OUTLINE} strokeWidth={4} />
            <g transform="translate(756, 1004) scale(2.8)">
              <ChibiHand
                x={0}
                y={0}
                angle={15}
                pose="objectGrip"
                side="right"
                skin={BIMO_SKIN}
                skinShadow={BIMO_SKIN_SHADOW}
                layer="back"
              />
            </g>
          </g>
        )}

        {/* Plate Held Inside/Above Sink Basin */}
        <g transform={`translate(540, 995) rotate(${plateTilt})`}>
          {/* Plate shadow in basin */}
          <ellipse cx={0} cy={38} rx={215} ry={135} fill="rgba(15, 23, 42, 0.22)" />
          {/* Plate outer & inner rim */}
          <ellipse cx={0} cy={0} rx={215} ry={142} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={5.5} />
          <ellipse cx={0} cy={0} rx={155} ry={102} fill="#F8FAFC" stroke="#CBD5E1" strokeWidth={3.5} />

          {/* Visible Yellow Translucent Oil Residue */}
          {oilOpacity > 0.02 && (
            <g opacity={oilOpacity}>
              <path
                d="M -95 -28 C -115 -60, -35 -75, 5 -45 C 35 -25, 10 -5, -35 5 C -75 15, -82 0, -95 -28 Z"
                fill="#FACC15"
                stroke="#CA8A04"
                strokeWidth={2.5}
              />
              <path
                d="M 25 10 C 65 -10, 115 15, 90 50 C 65 75, 10 65, 5 35 C 0 18, 12 16, 25 10 Z"
                fill="#EAB308"
                stroke="#CA8A04"
                strokeWidth={2.5}
              />
              <ellipse cx={-25} cy={42} rx={36} ry={18} fill="#FDE047" />
            </g>
          )}

          {/* White Soap Foam & Dispersed Oil Bubbles (carried toward drain when rinsing) */}
          {foamOpacity > 0.02 && (
            <g opacity={foamOpacity} transform={`translate(0, ${foamWashY})`}>
              {[
                [-55, -20, 26],
                [-15, -35, 22],
                [35, -15, 28],
                [60, 22, 24],
                [0, 28, 30],
                [-50, 26, 20],
              ].map(([bx, by, br], idx) => (
                <circle
                  key={idx}
                  cx={bx}
                  cy={by}
                  r={br}
                  fill="#FFFFFF"
                  stroke="#93C5FD"
                  strokeWidth={2.5}
                />
              ))}
            </g>
          )}

          {/* Sparkling Clean Stars when rinsed clean */}
          {isClean && (
            <g>
              <path d="M-65,-20 L-56,-34 L-47,-20 L-33,-11 L-47,-2 L-56,12 L-65,-2 L-79,-11 Z" fill="#38BDF8" />
              <path d="M55,15 L63,3 L71,15 L83,23 L71,31 L63,43 L55,31 L43,23 Z" fill="#FACC15" />
            </g>
          )}
        </g>

        {/* FRONT FINGERS wrapping over plate rims */}
        {!leftHoldingSponge && (
          <g transform="translate(324, 1004) scale(2.8)">
            <ChibiHand
              x={0}
              y={0}
              angle={-15}
              pose="objectGrip"
              side="left"
              skin={BIMO_SKIN}
              skinShadow={BIMO_SKIN_SHADOW}
              layer="front"
            />
          </g>
        )}

        {!pointingOil && !scrubActive && !soapPourActive && (
          <g transform="translate(756, 1004) scale(2.8)">
            <ChibiHand
              x={0}
              y={0}
              angle={15}
              pose="objectGrip"
              side="right"
              skin={BIMO_SKIN}
              skinShadow={BIMO_SKIN_SHADOW}
              layer="front"
            />
          </g>
        )}

        {/* Running Water Stream from Faucet -> Plate -> Sink Drain */}
        {faucetOn && (
          <g>
            <rect x={526} y={703} width={28} height={275} rx={12} fill="#38BDF8" opacity={0.72} />
            {[0, 1, 2].map((i) => {
              const dropY = (t * 240 + i * 75) % 210;
              return (
                <circle key={i} cx={522 + (i - 1) * 26} cy={995 + dropY} r={8} fill="#BAE6FD" opacity={0.85} />
              );
            })}
            <ellipse
              cx={540}
              cy={990}
              rx={38 + Math.sin(t * 14) * 8}
              ry={18 + Math.sin(t * 14) * 4}
              fill="none"
              stroke="#E0F2FE"
              strokeWidth={4}
              opacity={0.85}
            />
          </g>
        )}

        {/* S3 Phase A (0..1.65s): Left hand holds sponge + Right hand holds & squeezes soap bottle onto sponge */}
        {soapPourActive && (
          <g>
            {/* Left sleeve & back hand behind sponge */}
            <path d="M 110 1920 L 220 1340 L 365 1035" fill="none" stroke={OUTLINE} strokeWidth={84} strokeLinecap="round" />
            <path d="M 110 1920 L 220 1340 L 365 1035" fill="none" stroke={BIMO_TEAL} strokeWidth={74} strokeLinecap="round" />
            <circle cx={365} cy={1035} r={40} fill={BIMO_TEAL_DARK} stroke={OUTLINE} strokeWidth={4} />
            <g transform="translate(390, 998) scale(2.8)">
              <ChibiHand x={0} y={0} angle={-12} pose="objectGrip" side="left" skin={BIMO_SKIN} skinShadow={BIMO_SKIN_SHADOW} layer="back" />
            </g>

            {/* Sponge held by left hand */}
            <g transform="translate(425, 985) scale(1.25)">
              <rect x={-34} y={-20} width={68} height={38} rx={10} fill="#FDE047" stroke={OUTLINE} strokeWidth={3.5} />
              <rect x={-34} y={5} width={68} height={13} rx={4} fill="#16A34A" />
              {/* Green soap puddle landing on sponge */}
              <ellipse cx={0} cy={-16} rx={18} ry={7} fill="#4ADE80" stroke="#16A34A" strokeWidth={2} />
            </g>

            {/* Left front fingers gripping sponge */}
            <g transform="translate(390, 998) scale(2.8)">
              <ChibiHand x={0} y={0} angle={-12} pose="objectGrip" side="left" skin={BIMO_SKIN} skinShadow={BIMO_SKIN_SHADOW} layer="front" />
            </g>

            {/* Falling green soap drop from nozzle to sponge */}
            <circle cx={435} cy={885 + ((t * 140) % 75)} r={11} fill="#4ADE80" stroke="#16A34A" strokeWidth={2.5} />

            {/* Right sleeve & back hand behind soap bottle */}
            <path d="M 970 1920 L 820 1320 L 615 835" fill="none" stroke={OUTLINE} strokeWidth={84} strokeLinecap="round" />
            <path d="M 970 1920 L 820 1320 L 615 835" fill="none" stroke={BIMO_TEAL} strokeWidth={74} strokeLinecap="round" />
            <circle cx={615} cy={835} r={40} fill={BIMO_TEAL_DARK} stroke={OUTLINE} strokeWidth={4} />
            <g transform="translate(565, 815) scale(2.8)">
              <ChibiHand x={0} y={0} angle={32} pose="objectGrip" side="right" skin={BIMO_SKIN} skinShadow={BIMO_SKIN_SHADOW} layer="back" />
            </g>

            {/* Soap bottle gripped by right hand, tilted toward sponge */}
            <g transform="translate(525, 815) rotate(-128)">
              <rect x={-26} y={-55} width={52} height={110} rx={16} fill="#22C55E" stroke={OUTLINE} strokeWidth={4} />
              <rect x={-10} y={-78} width={20} height={24} rx={5} fill="#FACC15" stroke={OUTLINE} strokeWidth={3} />
              <circle cx={0} cy={-5} r={12} fill="#BBF7D0" />
            </g>

            {/* Right front fingers wrapping around soap bottle */}
            <g transform="translate(565, 815) scale(2.8)">
              <ChibiHand x={0} y={0} angle={32} pose="objectGrip" side="right" skin={BIMO_SKIN} skinShadow={BIMO_SKIN_SHADOW} layer="front" />
            </g>
          </g>
        )}

        {/* S3 Phase B (1.65s+): Right hand grips sponge and scrubs plate in circular motion */}
        {scrubActive && (
          <g>
            <path
              d={`M 970 1920 L 840 1360 L ${590 + scrubX} ${1045 + scrubY}`}
              fill="none"
              stroke={OUTLINE}
              strokeWidth={84}
              strokeLinecap="round"
            />
            <path
              d={`M 970 1920 L 840 1360 L ${590 + scrubX} ${1045 + scrubY}`}
              fill="none"
              stroke={BIMO_TEAL}
              strokeWidth={74}
              strokeLinecap="round"
            />
            <circle cx={590 + scrubX} cy={1045 + scrubY} r={40} fill={BIMO_TEAL_DARK} stroke={OUTLINE} strokeWidth={4} />
            <g transform={`translate(${565 + scrubX}, ${1018 + scrubY}) scale(2.8)`}>
              <ChibiHand x={0} y={0} angle={-25} pose="objectGrip" side="right" skin={BIMO_SKIN} skinShadow={BIMO_SKIN_SHADOW} layer="back" />
            </g>

            {/* Sponge in contact with plate */}
            <g transform={`translate(${540 + scrubX}, ${995 + scrubY}) scale(1.22)`}>
              <rect x={-34} y={-20} width={68} height={38} rx={10} fill="#FDE047" stroke={OUTLINE} strokeWidth={3.5} />
              <rect x={-34} y={5} width={68} height={13} rx={4} fill="#16A34A" />
            </g>

            <g transform={`translate(${565 + scrubX}, ${1018 + scrubY}) scale(2.8)`}>
              <ChibiHand x={0} y={0} angle={-25} pose="objectGrip" side="right" skin={BIMO_SKIN} skinShadow={BIMO_SKIN_SHADOW} layer="front" />
            </g>
          </g>
        )}

        {/* S1: Right hand pointing at stubborn oil residue after turning off faucet */}
        {pointingOil && (
          <g>
            <path d="M 970 1920 L 840 1360 L 675 1070" fill="none" stroke={OUTLINE} strokeWidth={84} strokeLinecap="round" />
            <path d="M 970 1920 L 840 1360 L 675 1070" fill="none" stroke={BIMO_TEAL} strokeWidth={74} strokeLinecap="round" />
            <circle cx={675} cy={1070} r={40} fill={BIMO_TEAL_DARK} stroke={OUTLINE} strokeWidth={4} />
            <g transform="translate(650, 1045) scale(2.8)">
              <ChibiHand x={0} y={0} angle={-38} pose="pointing" side="right" skin={BIMO_SKIN} skinShadow={BIMO_SKIN_SHADOW} />
            </g>
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
