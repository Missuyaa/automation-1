import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../templates/theme";
import { FONTS } from "../templates/typography";
import { CelestialKind, PlanetVisual } from "./PlanetVisual";

interface PlanetItem {
  name: string;
  kind: CelestialKind;
  size: number;
  subtitle?: string;
  highlight?: boolean;
}

interface PlanetComparisonProps {
  planets: PlanetItem[];
  layout?: "row" | "grid";
}

export const PlanetComparison: React.FC<PlanetComparisonProps> = ({
  planets,
  layout = "grid",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        display: "flex",
        flexWrap: layout === "grid" ? "wrap" : "nowrap",
        justifyContent: "center",
        alignItems: "center",
        gap: layout === "grid" ? 28 : 18,
        padding: "0 48px",
      }}
    >
      {planets.map((p, idx) => {
        const delay = idx * 4;
        const pop = spring({
          frame: frame - delay,
          fps,
          config: { damping: 14, stiffness: 120 },
        });
        const opacity = interpolate(frame - delay, [0, 8], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        return (
          <div
            key={p.name}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: layout === "grid" ? 200 : undefined,
              opacity,
              transform: `scale(${pop})`,
              padding: 12,
              borderRadius: 18,
              backgroundColor: p.highlight ? "rgba(255, 122, 24, 0.14)" : "rgba(8, 18, 41, 0.5)",
              border: p.highlight
                ? `1.5px solid ${THEME.colors.solarOrange}`
                : "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <PlanetVisual kind={p.kind} size={p.size} sunAngleDeg={0} rotationSpeed={0.25} />
            <div
              style={{
                marginTop: 10,
                fontFamily: FONTS.heading,
                fontSize: 22,
                fontWeight: 700,
                color: p.highlight ? THEME.colors.solarGold : THEME.colors.textPrimary,
              }}
            >
              {p.name}
            </div>
            {p.subtitle && (
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 16,
                  color: THEME.colors.cyan,
                  marginTop: 2,
                }}
              >
                {p.subtitle}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
