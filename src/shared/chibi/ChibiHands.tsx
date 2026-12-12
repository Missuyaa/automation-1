import React from "react";

export type HandPose =
  | "relaxed"
  | "openPalm"
  | "pointing"
  | "phoneGrip"
  | "objectGrip"
  | "pinch"
  | "fist"
  | "wave"
  | "coverEar"
  | "tickleTouch";

export interface ChibiHandProps {
  x: number;
  y: number;
  angle: number;
  pose: HandPose;
  side: "left" | "right";
  skin: string;
  skinShadow: string;
  layer?: "all" | "back" | "front";
}

const OUTLINE = "#5C3A28";

/**
 * Handcrafted filled curved vector hand pose library.
 * Every finger is a closed organic Bezier contour with natural length, knuckle curves, and rounded tips.
 * Supports `layer="back"` (palm behind held prop) and `layer="front"` (wrapping fingers in front of prop).
 */
export const ChibiHand: React.FC<ChibiHandProps> = ({
  x,
  y,
  angle,
  pose,
  side,
  skin,
  skinShadow,
  layer = "all",
}) => {
  const mirror = side === "left" ? -1 : 1;
  const showBack = layer === "all" || layer === "back";
  const showFront = layer === "all" || layer === "front";

  return (
    <g transform={`translate(${x}, ${y}) rotate(${angle}) scale(${mirror}, 1)`}>
      {pose === "relaxed" && showFront && (
        <g stroke={OUTLINE} strokeWidth={2.1} strokeLinejoin="round" strokeLinecap="round">
          {/* Wrist & Palm */}
          <path
            d="M -7 -5 C -9 -1, -10 5, -7 9 C -3 12, 5 12, 8 8 C 10 4, 9 -2, 6 -6 Z"
            fill={skin}
          />
          {/* Thumb */}
          <path
            d="M -7 -1 C -13 0, -14 7, -9 9 C -6 10, -5 6, -6 2 Z"
            fill={skin}
          />
          {/* 4 naturally curved fingers (index, middle, ring, pinky) */}
          <path d="M -5 7 C -6 13, -5 16, -3 16 C -1 16, -1 12, -1 7 Z" fill={skin} />
          <path d="M -1 8 C -1 14, 0 18, 2 18 C 4 18, 4 13, 3 8 Z" fill={skin} />
          <path d="M 3 8 C 3 13, 4 17, 6 16.5 C 7.8 16, 7.5 12, 6.5 7 Z" fill={skin} />
          <path d="M 6.2 6 C 7 10, 8 13, 9.5 12.5 C 11 12, 10 8, 8.5 5 Z" fill={skin} />
        </g>
      )}

      {(pose === "openPalm" || pose === "wave") && showFront && (
        <g stroke={OUTLINE} strokeWidth={2.1} strokeLinejoin="round" strokeLinecap="round">
          {/* Palm */}
          <path
            d="M -8 7 C -10 2, -10 -5, -6 -8 C -2 -10, 5 -10, 8 -7 C 11 -3, 10 4, 7 8 C 3 11, -4 11, -8 7 Z"
            fill={skin}
          />
          {/* Thumb */}
          <path
            d="M -8 3 C -14 0, -16 -5, -13 -8 C -10 -10, -7 -5, -6 0 Z"
            fill={skin}
          />
          {/* Spread curved 4 fingers */}
          <path d="M -6 -7 C -8 -14, -8 -19, -5.5 -19.5 C -3 -20, -2.5 -14, -2.5 -7 Z" fill={skin} />
          <path d="M -2 -8 C -2.5 -16, -2 -22, 0.5 -22 C 3 -22, 3 -15, 2 -8 Z" fill={skin} />
          <path d="M 2.5 -7 C 3.5 -14, 5 -20, 7 -19.5 C 9 -19, 8 -13, 6 -6 Z" fill={skin} />
          <path d="M 6.2 -5 C 8.5 -10, 11 -14, 12.5 -13 C 14 -12, 12 -7, 8.5 -2 Z" fill={skin} />
        </g>
      )}

      {pose === "pointing" && showFront && (
        <g stroke={OUTLINE} strokeWidth={2.1} strokeLinejoin="round" strokeLinecap="round">
          {/* Palm */}
          <path
            d="M -7 8 C -9 3, -9 -4, -5 -7 C -1 -9, 6 -8, 8 -4 C 10 1, 9 7, 5 9 C 1 11, -4 10, -7 8 Z"
            fill={skin}
          />
          {/* Extended curved index finger */}
          <path
            d="M -4.5 -6 C -5 -14, -4.5 -22, -2 -22.5 C 0.5 -23, 1 -15, 0.5 -6 Z"
            fill={skin}
          />
          {/* Curled middle, ring, pinky */}
          <path d="M 0.8 -5 C 2 -8, 5 -7, 4.5 -2 C 4 2, 1 2, 0.5 -2 Z" fill={skinShadow} />
          <path d="M 4 -3 C 5.5 -6, 8.5 -5, 8 0 C 7.5 4, 4.5 4, 4 0 Z" fill={skinShadow} />
          <path d="M 6.5 0 C 8 -2.5, 10.5 -1.5, 10 2.5 C 9.5 6, 7 6, 6.5 2 Z" fill={skinShadow} />
          {/* Tucked thumb */}
          <path d="M -6.5 2 C -12 1, -12 -5, -7.5 -5 C -4.5 -5, -4 -1, -5 2 Z" fill={skin} />
        </g>
      )}

      {(pose === "phoneGrip" || pose === "objectGrip") && (
        <g stroke={OUTLINE} strokeWidth={2.1} strokeLinejoin="round" strokeLinecap="round">
          {showBack && (
            <path
              d="M -8 -6 C -10 -1, -10 6, -6 9 C -2 11, 5 10, 7 6 C 9 1, 8 -5, 4 -8 Z"
              fill={skinShadow}
            />
          )}
          {showFront && (
            <g>
              {/* Thumb gripping front/side edge */}
              <path
                d="M -7 -2 C -13 -3, -14 3, -9 5 C -6 6, -4 3, -5 0 Z"
                fill={skin}
              />
              {/* 4 fingers wrapping cleanly around the opposite edge */}
              <path d="M 4 -8 C 9 -8.5, 13 -7.5, 13 -5.5 C 13 -3.5, 9 -3.5, 4 -4 Z" fill={skin} />
              <path d="M 4.5 -3.5 C 10 -4, 14 -3, 14 -1 C 14 1, 10 1, 4.5 0.5 Z" fill={skin} />
              <path d="M 4.5 1 C 9.5 0.5, 13.5 1.5, 13.5 3.5 C 13.5 5.5, 9.5 5.5, 4.5 5 Z" fill={skin} />
              <path d="M 3.5 5 C 8 4.8, 11.5 5.5, 11.5 7.2 C 11.5 9, 8 9, 3.5 8.5 Z" fill={skin} />
            </g>
          )}
        </g>
      )}

      {pose === "pinch" && showFront && (
        <g stroke={OUTLINE} strokeWidth={2.1} strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M -7 7 C -9 2, -9 -4, -5 -7 C -1 -9, 6 -8, 8 -4 C 10 1, 9 7, 5 9 Z"
            fill={skin}
          />
          {/* Thumb & index forming curved pinch */}
          <path d="M -7 1 C -13 -3, -12 -11, -6 -12 C -3 -12, -3 -8, -5 -4 Z" fill={skin} />
          <path d="M -3 -7 C -3 -13, -6 -15, -5 -12 C -4 -9, 1 -8, 1 -4 Z" fill={skin} />
          <path d="M 2 -4 C 4 -7, 7 -6, 6.5 -1 C 6 3, 2.5 3, 2 -1 Z" fill={skinShadow} />
          <path d="M 5.5 -1 C 7.5 -3, 10 -2, 9.5 2 C 9 5.5, 6 5.5, 5.5 2 Z" fill={skinShadow} />
        </g>
      )}

      {pose === "fist" && showFront && (
        <g stroke={OUTLINE} strokeWidth={2.1} strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M -8 6 C -10 1, -10 -6, -5 -8 C 0 -10, 7 -9, 9 -4 C 10 1, 8 7, 4 9 C -1 10, -6 9, -8 6 Z"
            fill={skin}
          />
          {/* Knuckle creases */}
          <path d="M -4 -3 C -2 -5, 1 -5, 1 -1 C 1 2, -3 2, -4 -1 Z" fill={skinShadow} />
          <path d="M 1 -3 C 3 -5, 6 -5, 6 -1 C 6 2, 2 2, 1 -1 Z" fill={skinShadow} />
          <path d="M -7 2 C -11 1, -11 -4, -6 -4 C -3 -4, -2 0, -4 2 Z" fill={skin} />
        </g>
      )}

      {pose === "coverEar" && showFront && (
        <g stroke={OUTLINE} strokeWidth={2.1} strokeLinejoin="round" strokeLinecap="round">
          {/* Cupped palm & curved fingers over ear */}
          <path
            d="M -7 8 C -10 2, -10 -6, -5 -9 C 0 -11, 6 -9, 8 -4 C 10 2, 8 8, 3 10 C -2 11, -5 10, -7 8 Z"
            fill={skin}
          />
          <path d="M -4 -8 C -4 -15, -2 -18, 0 -17.5 C 2 -17, 1 -12, 0 -8 Z" fill={skin} />
          <path d="M 1 -8 C 2 -15, 4 -17.5, 6 -16.5 C 8 -15.5, 6 -11, 4 -7 Z" fill={skin} />
          <path d="M 5 -6 C 7 -11, 9.5 -13, 11 -11.5 C 12 -10, 9.5 -6, 7 -3 Z" fill={skin} />
        </g>
      )}

      {pose === "tickleTouch" && showFront && (
        <g stroke={OUTLINE} strokeWidth={2.1} strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M -7 6 C -9 1, -9 -5, -5 -8 C -1 -10, 5 -9, 8 -5 C 10 -1, 8 6, 4 8 Z"
            fill={skin}
          />
          {/* Playful wiggly index & middle fingers */}
          <path d="M -5 -7 C -7 -14, -5 -20, -2.5 -19.5 C 0 -19, -0.5 -12, -1 -7 Z" fill={skin} />
          <path d="M 0 -7 C 0.5 -14, 3 -19, 5 -18 C 7 -17, 5 -11, 3.5 -6 Z" fill={skin} />
          <path d="M 4.5 -5 C 7 -9, 10 -10, 10.5 -7 C 11 -4, 7.5 -2, 5.5 -2 Z" fill={skinShadow} />
          <path d="M -7 2 C -12 0, -12 -6, -7 -6 C -4 -6, -4 -1, -5 2 Z" fill={skin} />
        </g>
      )}
    </g>
  );
};
