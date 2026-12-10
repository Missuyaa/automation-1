import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../templates/theme";

interface CinematicBackgroundProps {
  accentColor?: string;
  secondaryColor?: string;
  nebulaIntensity?: number;
}

export const CinematicBackground: React.FC<CinematicBackgroundProps> = ({
  accentColor = THEME.colors.electricBlue,
  secondaryColor = THEME.colors.solarOrange,
  nebulaIntensity = 0.24,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const driftX = interpolate(frame, [0, durationInFrames], [-4, 4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const driftY = interpolate(frame, [0, durationInFrames], [3, -3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${50 + driftX}% ${38 + driftY}%, ${THEME.colors.bgIndigo} 0%, ${THEME.colors.bgNavy} 45%, ${THEME.colors.bgDeep} 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Subtle deep-space nebula glow */}
      <div
        style={{
          position: "absolute",
          inset: "-15%",
          background: `radial-gradient(ellipse 65% 45% at ${30 + driftX}% ${28 + driftY}%, ${accentColor}${Math.round(
            nebulaIntensity * 255
          )
            .toString(16)
            .padStart(2, "0")}, transparent 70%),
          radial-gradient(ellipse 55% 40% at ${75 - driftX}% ${72 - driftY}%, ${secondaryColor}${Math.round(
            nebulaIntensity * 0.55 * 255
          )
            .toString(16)
            .padStart(2, "0")}, transparent 72%)`,
          filter: "blur(40px)",
        }}
      />

      {/* Cinematic vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 50%, transparent 52%, rgba(2, 4, 12, 0.72) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
