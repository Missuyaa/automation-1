import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

interface SceneTransitionProps {
  children: React.ReactNode;
  fadeInFrames?: number;
  fadeOutFrames?: number;
}

export const SceneTransition: React.FC<SceneTransitionProps> = ({
  children,
  fadeInFrames = 10,
  fadeOutFrames = 10,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, fadeInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [Math.max(0, durationInFrames - fadeOutFrames), durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(fadeIn, fadeOut),
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
