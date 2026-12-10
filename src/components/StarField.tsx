import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { mulberry32, seededRange } from "../animations/math";

interface StarFieldProps {
  seed?: number;
  count?: number;
  parallaxSpeed?: number;
}

interface Star {
  x: number;
  y: number;
  size: number;
  depth: number;
  phase: number;
  tint: string;
}

export const StarField: React.FC<StarFieldProps> = ({
  seed = 101,
  count = 140,
  parallaxSpeed = 0.28,
}) => {
  const frame = useCurrentFrame();

  const stars = useMemo<Star[]>(() => {
    const rand = mulberry32(seed);
    const tints = ["#FFFFFF", "#CFE6FF", "#9EEBFF", "#FFE7C2"];
    return Array.from({ length: count }, () => ({
      x: seededRange(rand, 0, 1080),
      y: seededRange(rand, 0, 1920),
      size: seededRange(rand, 1.1, 3.4),
      depth: seededRange(rand, 0.25, 1.0),
      phase: seededRange(rand, 0, Math.PI * 2),
      tint: tints[Math.floor(rand() * tints.length)],
    }));
  }, [seed, count]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {stars.map((s, idx) => {
        const yOffset = ((s.y + frame * parallaxSpeed * s.depth) % 1920 + 1920) % 1920;
        const twinkle = interpolate(
          Math.sin(frame * 0.045 * s.depth + s.phase),
          [-1, 1],
          [0.28, 0.92]
        );
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: s.x,
              top: yOffset,
              width: s.size,
              height: s.size,
              borderRadius: "50%",
              backgroundColor: s.tint,
              opacity: twinkle * s.depth,
              boxShadow:
                s.size > 2.6 ? `0 0 ${s.size * 2.2}px ${s.tint}` : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
