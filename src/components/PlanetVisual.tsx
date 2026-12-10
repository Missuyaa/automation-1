import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { THEME } from "../templates/theme";

export type CelestialKind =
  | "earth"
  | "moon"
  | "sun"
  | "mercury"
  | "venus"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune"
  | "pluto";

const PLANET_TEXTURES: Partial<Record<CelestialKind, string>> = {
  earth: "assets/astronomy/earth/earth-blue-marble.jpg",
  moon: "assets/astronomy/moon/moon-lro.jpg",
  sun: "assets/astronomy/sun/sun-sdo.jpg",
  venus: "assets/astronomy/planets/venus-globe.jpg",
  jupiter: "assets/astronomy/planets/jupiter-hubble.jpg",
  mercury: "assets/astronomy/planets/mercury-messenger.jpg",
};

const PLANET_PALETTES: Record<CelestialKind, { base: string; accent: string; rim: string }> = {
  earth: { base: "#1B4E9B", accent: "#39A76E", rim: "#4DC4FF" },
  moon: { base: "#8D939E", accent: "#5E636E", rim: "#DCE4F5" },
  sun: { base: "#FF7A18", accent: "#FFD15C", rim: "#FFB347" },
  mercury: { base: "#8B8680", accent: "#5A5550", rim: "#B8B2AA" },
  venus: { base: "#D6A354", accent: "#9C6524", rim: "#FFCC7A" },
  mars: { base: "#C7522A", accent: "#822B12", rim: "#FF8457" },
  jupiter: { base: "#C99B72", accent: "#8A5636", rim: "#F0C59B" },
  saturn: { base: "#D9C38C", accent: "#9E8854", rim: "#F5E4B8" },
  uranus: { base: "#70D1E0", accent: "#3E8FA3", rim: "#A6F0FA" },
  neptune: { base: "#2E5CE6", accent: "#17328F", rim: "#6993FF" },
  pluto: { base: "#B8A494", accent: "#6B594B", rim: "#D9C6B8" },
};

interface PlanetVisualProps {
  kind: CelestialKind;
  size: number;
  sunAngleDeg?: number; // 0 = sun from left, 180 = sun from right
  rotationSpeed?: number;
  axialTiltDeg?: number;
  showAxis?: boolean;
  showTerminator?: boolean;
  shadowIntensity?: number;
  style?: React.CSSProperties;
}

export const PlanetVisual: React.FC<PlanetVisualProps> = ({
  kind,
  size,
  sunAngleDeg = 0,
  rotationSpeed = 0.35,
  axialTiltDeg = 0,
  showAxis = false,
  showTerminator = true,
  shadowIntensity = 0.88,
  style,
}) => {
  const frame = useCurrentFrame();
  const texture = PLANET_TEXTURES[kind];
  const palette = PLANET_PALETTES[kind];
  const isSun = kind === "sun";
  const spinDeg = (frame * rotationSpeed) % 360;

  // Determine shadow gradient direction based on sunAngleDeg
  // 0 deg = sun on left -> shadow on right
  const rad = (sunAngleDeg * Math.PI) / 180;
  const lightX = 50 - Math.cos(rad) * 35;
  const lightY = 50 - Math.sin(rad) * 35;

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...style,
      }}
    >
      {/* Atmospheric or solar corona glow */}
      <div
        style={{
          position: "absolute",
          inset: isSun ? -size * 0.14 : -size * 0.04,
          borderRadius: "50%",
          background: isSun
            ? `radial-gradient(circle, ${palette.rim}66 0%, ${palette.base}22 55%, transparent 75%)`
            : `radial-gradient(circle, transparent 62%, ${palette.rim}44 74%, transparent 82%)`,
          pointerEvents: "none",
        }}
      />

      {/* Saturn rings (behind/around) */}
      {kind === "saturn" && (
        <div
          style={{
            position: "absolute",
            width: size * 1.85,
            height: size * 0.48,
            borderRadius: "50%",
            border: `${Math.max(4, size * 0.08)}px solid rgba(226, 206, 152, 0.58)`,
            boxShadow: "inset 0 0 10px rgba(0,0,0,0.45)",
            transform: "rotate(-16deg)",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Spherical body */}
      <div
        style={{
          position: "relative",
          width: size,
          height: size,
          borderRadius: "50%",
          overflow: "hidden",
          background: `radial-gradient(circle at ${lightX}% ${lightY}%, ${palette.accent}, ${palette.base} 65%, #050814 100%)`,
          boxShadow: isSun
            ? `0 0 ${size * 0.25}px ${THEME.colors.solarOrange}88`
            : `inset 0 0 ${size * 0.08}px rgba(0, 0, 0, 0.75)`,
          transform: `rotate(${axialTiltDeg}deg)`,
        }}
      >
        {texture ? (
          <Img
            src={staticFile(texture)}
            style={{
              width: "126%",
              height: "126%",
              objectFit: "cover",
              marginLeft: "-13%",
              marginTop: "-13%",
              transform: `rotate(${spinDeg * 0.15}deg) scale(1.06)`,
              filter: isSun ? "saturate(1.25) contrast(1.08)" : "contrast(1.06)",
            }}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              background: `radial-gradient(circle at ${lightX}% ${lightY}%, ${palette.rim} 0%, ${palette.base} 52%, ${palette.accent} 100%)`,
            }}
          />
        )}

        {/* Realistic 3D terminator shadow */}
        {!isSun && showTerminator && (
          <div
            style={{
              position: "absolute",
              inset: -2,
              borderRadius: "50%",
              background: `linear-gradient(${sunAngleDeg + 90}deg, transparent 36%, rgba(3, 6, 18, ${
                shadowIntensity * 0.65
              }) 54%, rgba(2, 4, 12, ${shadowIntensity}) 72%)`,
              pointerEvents: "none",
            }}
          />
        )}
      </div>

      {/* Rotation axis indicator */}
      {showAxis && (
        <div
          style={{
            position: "absolute",
            width: 3,
            height: size * 1.28,
            background: `linear-gradient(to bottom, transparent, ${THEME.colors.cyan}, transparent)`,
            transform: `rotate(${axialTiltDeg}deg)`,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -6,
              left: -4,
              width: 11,
              height: 11,
              borderRadius: "50%",
              backgroundColor: THEME.colors.cyan,
            }}
          />
        </div>
      )}
    </div>
  );
};
