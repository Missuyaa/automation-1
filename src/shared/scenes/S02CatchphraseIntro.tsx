import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ChibiCharacter, interpolateChibiPose } from "../chibi/ChibiCharacters";
import { Environment2D } from "../environments/Environment2D";
import { CameraRig } from "./CameraRig";

export const S02_CATCHPHRASE_FRAMES = 100; // ~3.33s @ 30fps matching s02e02-catchphrase.wav

/**
 * Reusable Season 2 catchphrase opener ("Maksudnya gimana sih? Mari kita bahas!").
 * Preserves the exact S02 Nina audio, Lalisya pointing pose, curious expression, and branded banner.
 */
export const S02CatchphraseIntro: React.FC<{
  episodeLabel: string;
}> = ({ episodeLabel }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const dur = durationInFrames || S02_CATCHPHRASE_FRAMES;
  const pose = interpolateChibiPose("standing_idle", "standing_point", 1);
  pose.lookX = 0;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Audio src={staticFile("assets/audio/voiceover/s02e02/s02e02-catchphrase.wav")} volume={0.95} />

      <CameraRig perspective="supporting-closeup" durationFrames={dur}>
        <Environment2D location="front-yard" />
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <ChibiCharacter
            id="lalisya"
            x={540}
            y={1320}
            scale={1.24}
            pose={pose}
            expression="curious"
            frame={frame}
            isSpeaking={frame >= 4 && frame <= 88}
            speechLevel={frame >= 4 && frame <= 88 ? 0.78 : 0}
          />
        </svg>
      </CameraRig>

      {/* Branded S02 Catchphrase Transition Banner */}
      <div
        style={{
          position: "absolute",
          top: 260,
          left: 72,
          right: 72,
          padding: "24px 32px",
          borderRadius: 28,
          backgroundColor: "#0F5BB5",
          border: "4px solid #2B1B17",
          boxShadow: "0 16px 36px rgba(0,0,0,0.22)",
          textAlign: "center",
          zIndex: 55,
        }}
      >
        <div style={{ fontSize: 44, fontWeight: 900, color: "#FFD54F", fontFamily: "sans-serif" }}>
          Maksudnya Gimana Sih?
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, color: "#FFFFFF", marginTop: 6, fontFamily: "sans-serif" }}>
          Mari kita bahas!
        </div>
      </div>

      {/* Top Episode Pill */}
      <div
        style={{
          position: "absolute",
          top: 70,
          left: 52,
          right: 52,
          display: "flex",
          justifyContent: "center",
          zIndex: 45,
        }}
      >
        <div
          style={{
            padding: "7px 20px",
            borderRadius: 999,
            backgroundColor: "#0F5BB5",
            color: "#FFFFFF",
            fontSize: 21,
            fontWeight: 800,
            letterSpacing: 1,
            fontFamily: "sans-serif",
            boxShadow: "0 6px 14px rgba(15,23,42,0.22)",
          }}
        >
          MAKSUDNYA GIMANA SIH • {episodeLabel}
        </div>
      </div>

      {/* Mobile-Safe Subtitle (max 2 lines) */}
      <div
        style={{
          position: "absolute",
          bottom: 205,
          left: 56,
          right: 56,
          display: "flex",
          justifyContent: "center",
          zIndex: 50,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(15, 23, 42, 0.9)",
            borderRadius: 22,
            padding: "16px 28px",
            border: "2.5px solid rgba(255,255,255,0.88)",
            boxShadow: "0 10px 24px rgba(0,0,0,0.28)",
            fontSize: 34,
            fontWeight: 900,
            color: "#FFFFFF",
            fontFamily: "sans-serif",
            textAlign: "center",
            lineHeight: 1.3,
          }}
        >
          Maksudnya gimana sih?{"\n"}Mari kita bahas!
        </div>
      </div>
    </AbsoluteFill>
  );
};
