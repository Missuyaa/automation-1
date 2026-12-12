import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export type CameraPerspective =
  | "pov"
  | "ots"
  | "object-closeup"
  | "supporting-closeup"
  | "medium"
  | "establishing"
  | "science"
  | "split-screen";

export interface CameraRigProps {
  perspective: CameraPerspective;
  durationFrames: number;
  children: React.ReactNode;
}

/**
 * Deterministic hybrid camera rig supporting 8 cinematic perspectives
 * with natural breathing, push-in, or subtle pan.
 */
export const CameraRig: React.FC<CameraRigProps> = ({
  perspective,
  durationFrames,
  children,
}) => {
  const frame = useCurrentFrame();
  const p = Math.min(1, frame / Math.max(1, durationFrames));

  let scale = 1.0;
  let tx = 0;
  let ty = 0;
  let origin = "540px 1240px";

  switch (perspective) {
    case "pov":
      scale = interpolate(p, [0, 1], [1.01, 1.04]);
      tx = Math.sin(frame * 0.045) * 4;
      ty = Math.cos(frame * 0.06) * 4;
      origin = "540px 960px";
      break;
    case "object-closeup":
      scale = interpolate(p, [0, 1], [1.72, 1.82]);
      ty = -10;
      break;
    case "supporting-closeup":
      scale = interpolate(p, [0, 1], [1.52, 1.6]);
      ty = -18;
      break;
    case "ots":
      scale = interpolate(p, [0, 1], [1.34, 1.4]);
      tx = -12;
      break;
    case "medium":
      scale = interpolate(p, [0, 1], [1.24, 1.28]);
      ty = -28;
      break;
    case "establishing":
      scale = interpolate(p, [0, 1], [1.14, 1.1]);
      ty = -24;
      break;
    case "science":
    case "split-screen":
      scale = 1.0;
      origin = "540px 960px";
      break;
  }

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
        transformOrigin: origin,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
