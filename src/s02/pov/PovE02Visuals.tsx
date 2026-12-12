import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ChibiHand } from "../../shared/chibi/ChibiHands";
import { PovHand } from "./PovHands";
import { SupportingCharacterShot } from "./SupportingCast";

const OUTLINE = "#2B1B17";

export interface PovE02VisualProps {
  sceneId: string;
  sceneDurationFrames: number;
}

/**
 * S02E02 — "Kenapa Kita Sulit Menggelitik Diri Sendiri?"
 * Hybrid POV + Bimo interaction + Split-screen + Cerebellum Brain Diagram.
 */
export const PovE02Visual: React.FC<PovE02VisualProps> = ({ sceneId }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const popIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });

  // SCENE 1: Lalisya tries to tickle her own forearm -> confused
  if (sceneId === "s02e02-s1") {
    const tickleOsc = Math.sin(t * 14) * 16;
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {/* Left forearm held out in POV */}
        <PovHand
          pose="open-palm"
          side="left"
          x={360}
          y={1140}
          angleDeg={52}
          scale={1.35}
        />
        {/* Right hand gently tickling left forearm */}
        <PovHand
          pose="touching"
          side="right"
          x={565 + tickleOsc}
          y={1210 - Math.abs(tickleOsc) * 0.4}
          angleDeg={-42}
          scale={1.25}
        />
        <g transform={`translate(540, 560) scale(${popIn})`}>
          <rect x={-250} y={-55} width={500} height={110} rx={28} fill="#FFFDF8" stroke={OUTLINE} strokeWidth={5} />
          <text x={0} y={12} textAnchor="middle" fontSize={34} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
            Kok nggak geli ya?!
          </text>
        </g>
      </svg>
    );
  }

  // SCENE 2: Bimo appears, asks permission & gently tickles Lalisya's forearm -> Lalisya laughs!
  if (sceneId === "s02e02-s2") {
    const bimoTickle = Math.sin(t * 18) * 10;
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <SupportingCharacterShot
          character="bimo"
          x={680}
          y={1355}
          scale={1.55}
          facing={-1}
          reaction="tickling"
          lookX={-0.5}
        />
        {/* Lalisya's forearm in foreground left reacting with laughter */}
        <PovHand
          pose="open-palm"
          side="left"
          x={250 + bimoTickle * 0.5}
          y={1440 - Math.abs(bimoTickle)}
          angleDeg={32}
          scale={1.25}
        />
        {t > 2.5 ? (
          <g transform={`translate(270, 740) rotate(-8) scale(${popIn})`}>
            <rect x={-155} y={-44} width={310} height={88} rx={24} fill="#FFD54F" stroke={OUTLINE} strokeWidth={5} />
            <text x={0} y={12} textAnchor="middle" fontSize={34} fontWeight={900} fill={OUTLINE} fontFamily="sans-serif">
              HAHAHA GELI!
            </text>
          </g>
        ) : null}
      </svg>
    );
  }

  // SCENE 3: Split-Screen Comparison (Self-touch vs External touch)
  if (sceneId === "s02e02-s3") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {/* Left: Self Touch */}
        <g transform={`translate(285, 820) scale(${popIn})`}>
          <rect x={-215} y={-320} width={430} height={640} rx={32} fill="#FFFDF8" stroke={OUTLINE} strokeWidth={5} />
          <text x={0} y={-250} textAnchor="middle" fontSize={30} fontWeight={900} fill="#64748B" fontFamily="sans-serif">
            Sentuhan Sendiri
          </text>
          <text x={0} y={245} textAnchor="middle" fontSize={28} fontWeight={800} fill="#64748B" fontFamily="sans-serif">
            Sudah Diprediksi → Datar
          </text>
        </g>
        <PovHand pose="touching" side="left" x={285} y={960} angleDeg={12} scale={0.95} showSleeve={false} />

        {/* Right: Bimo's Touch */}
        <g transform={`translate(795, 820) scale(${popIn})`}>
          <rect x={-215} y={-320} width={430} height={640} rx={32} fill="#FFFDF8" stroke={OUTLINE} strokeWidth={5} />
          <text x={0} y={-250} textAnchor="middle" fontSize={30} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
            Sentuhan Bimo
          </text>
          <text x={0} y={245} textAnchor="middle" fontSize={28} fontWeight={800} fill="#0F5BB5" fontFamily="sans-serif">
            Tak Terduga → Geli!
          </text>
        </g>
        <g transform="translate(795, 975)">
          <SupportingCharacterShot character="bimo" x={0} y={40} scale={0.82} reaction="laughing" />
        </g>
      </svg>
    );
  }

  // SCENE 4: Illustrated Brain & Cerebellum Prediction
  if (sceneId === "s02e02-s4") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <rect width={1080} height={1920} fill="#F3E8FF" />
        <rect x={60} y={320} width={960} height={960} rx={38} fill="rgba(255,253,248,0.96)" stroke={OUTLINE} strokeWidth={5} />
        <text x={540} y={392} textAnchor="middle" fontSize={35} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
          Prediksi Serebelum (Otak Kecil)
        </text>
        <g transform="translate(540, 740)">
          {/* Cerebrum */}
          <path
            d="M-210,10 C-220,-130 -110,-200 20,-195 C155,-190 230,-105 215,15 C205,95 125,130 20,120 C-95,115 -195,90 -210,10 Z"
            fill="#F9A8D4"
            stroke={OUTLINE}
            strokeWidth={6}
          />
          {/* Cerebellum */}
          <ellipse cx={-105} cy={135} rx={82} ry={58} fill="#EC4899" stroke={OUTLINE} strokeWidth={5} />
          <text x={-105} y={144} textAnchor="middle" fontSize={24} fontWeight={900} fill="#FFFFFF" fontFamily="sans-serif">
            Serebelum
          </text>
          {/* Animated Efference Copy Signal */}
          <path d="M-40,115 Q40,20 120,-35" fill="none" stroke="#0F5BB5" strokeWidth={8} strokeDasharray="16 10" />
          <circle
            cx={-40 + ((t * 0.8) % 1) * 160}
            cy={115 - ((t * 0.8) % 1) * 150}
            r={15}
            fill="#0F5BB5"
          />
          <rect x={35} y={-95} width={215} height={68} rx={18} fill="#DBEAFE" stroke="#0F5BB5" strokeWidth={4} />
          <text x={142} y={-52} textAnchor="middle" fontSize={22} fontWeight={800} fill="#0F5BB5" fontFamily="sans-serif">
            Sinyal Diredam!
          </text>
        </g>
        <text x={540} y={1185} textAnchor="middle" fontSize={25} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
          Otak memprediksi gerakan tangan sendiri → respons diredam
        </text>
      </svg>
    );
  }

  // SCENE 5: Why external touch is generally less predictable
  if (sceneId === "s02e02-s5") {
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <rect width={1080} height={1920} fill="#FEF2F2" />
        <rect x={80} y={400} width={920} height={780} rx={36} fill="rgba(255,253,248,0.96)" stroke={OUTLINE} strokeWidth={5} />
        <text x={540} y={478} textAnchor="middle" fontSize={34} fontWeight={900} fill="#DC2626" fontFamily="sans-serif">
          Sensasi dari Orang Lain
        </text>
        <text x={540} y={530} textAnchor="middle" fontSize={26} fontWeight={700} fill="#475569" fontFamily="sans-serif">
          Lebih sulit diprediksi oleh perintah gerak otak sendiri
        </text>
        {/* High sensory spike wave */}
        <path
          d={`M160,820 L300,820 L360,${640 - Math.sin(t * 10) * 35} L430,960 L510,${610 + Math.cos(t * 10) * 30} L590,940 L670,740 L740,820 L920,820`}
          fill="none"
          stroke="#EF4444"
          strokeWidth={10}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x={540} y={1085} textAnchor="middle" fontSize={28} fontWeight={800} fill={OUTLINE} fontFamily="sans-serif">
          Sinyal sensorik tetap kuat → terasa geli!
        </text>
      </svg>
    );
  }

  // SCENE 6: Conclusion with Lalisya & Bimo
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <SupportingCharacterShot character="lalisya" x={340} y={1360} scale={1.4} reaction="smiling" />
      <SupportingCharacterShot character="bimo" x={740} y={1360} scale={1.32} reaction="laughing" />
    </svg>
  );
};

/**
 * S02E02 s3 (16.74s-25.34s): Viewer palm-tickle exercise over the Chibi courtyard.
 * Beat 1 (0..4.4s): Palm close-up (openPalm + brushing tickleTouch fingers above caption).
 * Beat 2 (4.4..5.8s): Brief courtyard reaction ("Hambar kan?").
 * Beat 3 (5.8..8.6s): Motion-to-touch plan illustration ("otakmu sudah tahu rencananya!").
 */
export const S02E02PalmExerciseOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Beat 1: 0..4.4s — Foreground hand close-up brushing open palm
  if (t < 4.4) {
    const brushX = Math.sin(t * 7.5) * 24;
    const brushY = Math.cos(t * 7.5) * 14;
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {/* Soft vignette card framing the palm close-up above caption area */}
        <rect x={110} y={390} width={860} height={760} rx={42} fill="rgba(255,253,248,0.92)" stroke={OUTLINE} strokeWidth={5} />
        <text x={540} y={465} textAnchor="middle" fontSize={32} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
          Coba Gelitik Telapak Tanganmu!
        </text>
        {/* Lalisya's left blue sweater sleeve + open palm (connected at cuff) */}
        <path d="M 160 1120 L 385 900" fill="none" stroke={OUTLINE} strokeWidth={78} strokeLinecap="round" />
        <path d="M 160 1120 L 385 900" fill="none" stroke="#1D63C9" strokeWidth={68} strokeLinecap="round" />
        <circle cx={385} cy={900} r={36} fill="#144999" stroke={OUTLINE} strokeWidth={4} />
        <g transform="translate(425, 845) scale(6.0)">
          <ChibiHand x={0} y={0} angle={38} pose="openPalm" side="left" skin="#FAD6BA" skinShadow="#E6B28D" />
        </g>

        {/* Lalisya's right blue sweater sleeve + brushing fingers (connected at cuff) */}
        <path
          d={`M 920 1120 L ${605 + brushX} ${905 + brushY}`}
          fill="none"
          stroke={OUTLINE}
          strokeWidth={78}
          strokeLinecap="round"
        />
        <path
          d={`M 920 1120 L ${605 + brushX} ${905 + brushY}`}
          fill="none"
          stroke="#1D63C9"
          strokeWidth={68}
          strokeLinecap="round"
        />
        <circle cx={605 + brushX} cy={905 + brushY} r={36} fill="#144999" stroke={OUTLINE} strokeWidth={4} />
        <g transform={`translate(${545 + brushX}, ${855 + brushY}) scale(5.4)`}>
          <ChibiHand x={0} y={0} angle={-36} pose="tickleTouch" side="right" skin="#FAD6BA" skinShadow="#E6B28D" />
        </g>
        <text x={540} y={1095} textAnchor="middle" fontSize={23} fontWeight={800} fill="#475569" fontFamily="sans-serif">
          Usap pelan telapak tangan dengan jari tangan satunya
        </text>
      </svg>
    );
  }

  // Beat 2 (4.4..5.8s): Reaction in courtyard (rendered by ChibiCharacter underneath)
  if (t < 5.8) {
    return null;
  }

  // Beat 3 (5.8..8.6s, includes frame 713 at t=7.03s): Motion-to-touch plan diagram
  const planP = interpolate(t, [5.8, 6.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulseX = ((t - 5.8) * 180) % 240;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <g opacity={planP} transform={`translate(540, 640) scale(${0.92 + 0.08 * planP}) translate(-540, -640)`}>
        <rect x={90} y={365} width={900} height={470} rx={36} fill="rgba(255,253,248,0.96)" stroke="#0F5BB5" strokeWidth={5} />
        <text x={540} y={432} textAnchor="middle" fontSize={32} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
          Otak Sudah Tahu Rencananya!
        </text>

        {/* Left: Brain Motor Plan */}
        <g transform="translate(260, 610)">
          <ellipse cx={0} cy={0} rx={115} ry={82} fill="#F9A8D4" stroke={OUTLINE} strokeWidth={4.5} />
          <ellipse cx={-48} cy={62} rx={48} ry={34} fill="#EC4899" stroke={OUTLINE} strokeWidth={4} />
          <text x={0} y={-8} textAnchor="middle" fontSize={25} fontWeight={900} fill={OUTLINE} fontFamily="sans-serif">
            Rencana Gerak
          </text>
          <text x={0} y={24} textAnchor="middle" fontSize={21} fontWeight={700} fill="#831843" fontFamily="sans-serif">
            (Dari Otak)
          </text>
        </g>

        {/* Arrow connecting plan -> touch */}
        <line x1={395} y1={610} x2={665} y2={610} stroke="#0F5BB5" strokeWidth={8} strokeDasharray="16 10" />
        <circle cx={405 + pulseX} cy={610} r={12} fill="#0F5BB5" />
        <polygon points="660,596 688,610 660,624" fill="#0F5BB5" />

        {/* Right: Predicted Palm Touch -> Damped */}
        <g transform="translate(815, 610)">
          <rect x={-125} y={-82} width={250} height={164} rx={26} fill="#DBEAFE" stroke="#0F5BB5" strokeWidth={4.5} />
          <text x={0} y={-14} textAnchor="middle" fontSize={24} fontWeight={900} fill="#0F5BB5" fontFamily="sans-serif">
            Sentuhan Tangan
          </text>
          <text x={0} y={24} textAnchor="middle" fontSize={23} fontWeight={800} fill="#1E293B" fontFamily="sans-serif">
            Sudah Diprediksi
          </text>
          <text x={0} y={56} textAnchor="middle" fontSize={21} fontWeight={800} fill="#DC2626" fontFamily="sans-serif">
            → Terasa Hambar!
          </text>
        </g>
      </g>
    </svg>
  );
};
