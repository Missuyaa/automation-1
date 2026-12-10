import React from "react";
import { THEME } from "../templates/theme";
import { FONTS } from "../templates/typography";

interface EpisodeBadgeProps {
  episodeId: string;
  seriesName?: string;
}

export const EpisodeBadge: React.FC<EpisodeBadgeProps> = ({
  episodeId,
  seriesName = "FAKTA SEMESTA",
}) => {
  return (
    <div
      style={{
        position: "absolute",
        top: THEME.safeArea.top,
        left: THEME.safeArea.horizontal,
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 18px",
        borderRadius: 999,
        backgroundColor: "rgba(6, 12, 28, 0.72)",
        border: "1px solid rgba(0, 229, 255, 0.32)",
        backdropFilter: "blur(8px)",
        zIndex: 50,
      }}
    >
      <div
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          backgroundColor: THEME.colors.cyan,
        }}
      />
      <span
        style={{
          fontFamily: FONTS.mono,
          fontWeight: 700,
          fontSize: 20,
          letterSpacing: "0.08em",
          color: THEME.colors.textPrimary,
        }}
      >
        {seriesName} • {episodeId}
      </span>
    </div>
  );
};
