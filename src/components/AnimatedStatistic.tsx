import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../templates/theme";
import { FONTS } from "../templates/typography";

interface AnimatedStatisticProps {
  label: string;
  value: string;
  unit?: string;
  accentColor?: string;
  delayFrames?: number;
  style?: React.CSSProperties;
}

export const AnimatedStatistic: React.FC<AnimatedStatisticProps> = ({
  label,
  value,
  unit,
  accentColor = THEME.colors.cyan,
  delayFrames = 6,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - delayFrames,
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  const opacity = interpolate(frame - delayFrames, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        padding: "18px 28px",
        borderRadius: 18,
        backgroundColor: THEME.colors.cardBg,
        border: `1.5px solid ${accentColor}55`,
        boxShadow: `0 12px 32px rgba(0, 0, 0, 0.55)`,
        backdropFilter: "blur(10px)",
        opacity,
        transform: `translateY(${(1 - progress) * 24}px) scale(${0.95 + progress * 0.05})`,
        ...style,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 6,
        }}
      >
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            backgroundColor: accentColor,
          }}
        />
        <span
          style={{
            fontFamily: FONTS.body,
            fontWeight: 500,
            fontSize: 22,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: THEME.colors.textSecondary,
          }}
        >
          {label}
        </span>
      </div>

      <div
        style={{
          fontFamily: FONTS.mono,
          fontWeight: 700,
          fontSize: 54,
          lineHeight: 1.08,
          color: accentColor,
        }}
      >
        {value}
      </div>

      {unit && (
        <div
          style={{
            fontFamily: FONTS.body,
            fontWeight: 500,
            fontSize: 20,
            color: THEME.colors.textPrimary,
            marginTop: 6,
            opacity: 0.9,
          }}
        >
          {unit}
        </div>
      )}
    </div>
  );
};
