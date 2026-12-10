import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

interface ParallaxLayerProps {
  children: React.ReactNode;
  depth?: number;
  driftX?: number;
  driftY?: number;
  style?: React.CSSProperties;
}

export const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
  children,
  depth = 1,
  driftX = 18,
  driftY = -12,
  style,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const x = interpolate(frame, [0, durationInFrames], [-driftX * depth, driftX * depth], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(frame, [0, durationInFrames], [-driftY * depth, driftY * depth], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${x}px, ${y}px, 0)`,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
