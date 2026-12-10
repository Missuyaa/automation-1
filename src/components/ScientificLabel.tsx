import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { THEME } from "../templates/theme";
import { FONTS } from "../templates/typography";

interface ScientificLabelProps {
  text: string;
  subtext?: string;
  variant?: "cyan" | "orange" | "disclaimer";
  delayFrames?: number;
  style?: React.CSSProperties;
}

export const ScientificLabel: React.FC<ScientificLabelProps> = ({
  text,
  subtext,
  variant = "cyan",
  delayFrames = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame - delayFrames, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const colorMap = {
    cyan: THEME.colors.cyan,
    orange: THEME.colors.solarOrange,
    disclaimer: THEME.colors.textSecondary,
  };
  const accent = colorMap[variant];

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        padding: variant === "disclaimer" ? "7px 14px" : "10px 18px",
        borderRadius: 12,
        backgroundColor: "rgba(5, 11, 26, 0.82)",
        border: `1px solid ${accent}66`,
        opacity,
        ...style,
      }}
    >
      <span
        style={{
          fontFamily: variant === "disclaimer" ? FONTS.mono : FONTS.body,
          fontWeight: 700,
          fontSize: variant === "disclaimer" ? 18 : 22,
          color: accent,
          letterSpacing: variant === "disclaimer" ? "0.04em" : "0.02em",
        }}
      >
        {text}
      </span>
      {subtext && (
        <span
          style={{
            fontFamily: FONTS.body,
            fontWeight: 500,
            fontSize: 18,
            color: THEME.colors.textSecondary,
            marginTop: 2,
          }}
        >
          {subtext}
        </span>
      )}
    </div>
  );
};
