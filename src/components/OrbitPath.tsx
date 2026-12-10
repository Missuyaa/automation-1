import React from "react";
import { THEME } from "../templates/theme";

interface OrbitPathProps {
  rx: number;
  ry: number;
  centerX: number;
  centerY: number;
  strokeColor?: string;
  dashed?: boolean;
  progressAngleRad?: number;
  orbiterRadius?: number;
  orbiterColor?: string;
}

export const OrbitPath: React.FC<OrbitPathProps> = ({
  rx,
  ry,
  centerX,
  centerY,
  strokeColor = "rgba(0, 229, 255, 0.35)",
  dashed = true,
  progressAngleRad,
  orbiterRadius = 10,
  orbiterColor = THEME.colors.cyan,
}) => {
  const ox =
    progressAngleRad !== undefined ? centerX + Math.cos(progressAngleRad) * rx : undefined;
  const oy =
    progressAngleRad !== undefined ? centerY + Math.sin(progressAngleRad) * ry : undefined;

  return (
    <svg
      width={1080}
      height={1920}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
      }}
    >
      <ellipse
        cx={centerX}
        cy={centerY}
        rx={rx}
        ry={ry}
        fill="none"
        stroke={strokeColor}
        strokeWidth={2.5}
        strokeDasharray={dashed ? "10 10" : undefined}
      />
      {ox !== undefined && oy !== undefined && (
        <circle
          cx={ox}
          cy={oy}
          r={orbiterRadius}
          fill={orbiterColor}
          stroke="#FFFFFF"
          strokeWidth={2}
        />
      )}
    </svg>
  );
};
