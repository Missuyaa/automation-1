import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../templates/theme";
import { FONTS } from "../templates/typography";

interface EpisodeOutroProps {
  headline: string;
  subline: string;
  isFinale?: boolean;
}

export const EpisodeOutro: React.FC<EpisodeOutroProps> = ({
  headline,
  subline,
  isFinale = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 110 },
  });
  const opacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 72px",
        textAlign: "center",
        opacity,
        transform: `scale(${0.92 + pop * 0.08})`,
      }}
    >
      <div
        style={{
          padding: "10px 24px",
          borderRadius: 999,
          backgroundColor: isFinale
            ? "rgba(255, 122, 24, 0.2)"
            : "rgba(0, 229, 255, 0.16)",
          border: `1.5px solid ${
            isFinale ? THEME.colors.solarOrange : THEME.colors.cyan
          }`,
          fontFamily: FONTS.mono,
          fontWeight: 700,
          fontSize: 22,
          letterSpacing: "0.08em",
          color: isFinale ? THEME.colors.solarGold : THEME.colors.cyan,
          marginBottom: 24,
        }}
      >
        {isFinale ? "SEASON 1 COMPLETE" : "SELANJUTNYA"}
      </div>

      <h2
        style={{
          fontFamily: FONTS.heading,
          fontWeight: 700,
          fontSize: 56,
          lineHeight: 1.15,
          color: THEME.colors.textPrimary,
          margin: 0,
          textShadow: "0 4px 24px rgba(0, 0, 0, 0.7)",
        }}
      >
        {headline}
      </h2>

      <p
        style={{
          fontFamily: FONTS.body,
          fontWeight: 500,
          fontSize: 28,
          lineHeight: 1.4,
          color: THEME.colors.textSecondary,
          marginTop: 18,
          maxWidth: 780,
        }}
      >
        {subline}
      </p>
    </div>
  );
};
