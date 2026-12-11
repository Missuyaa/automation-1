import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { LalisyaVectorV4 } from "./LalisyaVectorV4";
import { VectorHandV4 } from "./VectorHandsV4";
import { VectorShoeV4 } from "./VectorShoesV4";

/**
 * V4 Static Artistic Validation & Comparison Sheet:
 * - Reference vs V4 Front & 3/4 comparison
 * - Close-up Face, Open-Palm & Pointing Hands, Side Sneaker
 * - Full 6-View Turnaround
 */
export const S02LalisyaVectorDesignV4: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: "#FAF5EE",
        fontFamily: "sans-serif",
      }}
    >
      {/* Header */}
      <div
        style={{
          position: "absolute",
          top: 42,
          left: 48,
          right: 48,
          padding: "16px 24px",
          borderRadius: 18,
          backgroundColor: "#FFFFFF",
          border: "3px solid #2B1B17",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 27, fontWeight: 800, color: "#0F5BB5" }}>
          S02-LalisyaVectorDesign-V4 — Reference Comparison & Detail Sheet
        </div>
      </div>

      {/* Top Left: Original Reference Turnaround Strip */}
      <div
        style={{
          position: "absolute",
          top: 138,
          left: 48,
          width: 470,
          padding: 12,
          borderRadius: 16,
          backgroundColor: "#FFFFFF",
          border: "2.5px solid #2B1B17",
        }}
      >
        <div style={{ fontSize: 18, fontWeight: 800, color: "#2B1B17", marginBottom: 6 }}>
          Original Reference (girl-turnaround.png)
        </div>
        <Img
          src={staticFile("assets/MGS_Season2_CharacterKit/references/girl-turnaround.png")}
          style={{ width: "100%", borderRadius: 10 }}
        />
      </div>

      {/* Top Right: Close-up Details (Face, Hands, Sneaker) */}
      <div
        style={{
          position: "absolute",
          top: 138,
          right: 48,
          width: 490,
          height: 332,
          padding: 12,
          borderRadius: 16,
          backgroundColor: "#FFFFFF",
          border: "2.5px solid #2B1B17",
        }}
      >
        <div style={{ fontSize: 18, fontWeight: 800, color: "#2B1B17" }}>
          V4 Detail Close-Ups (Hands & Side Sneaker)
        </div>
        <svg width={466} height={275} viewBox="0 0 466 275">
          <VectorHandV4 pose="open-palm" side="R" x={80} y={48} angleRad={Math.PI / 2} scale={2.6} />
          <text x={80} y={240} textAnchor="middle" fontSize={16} fontWeight={700} fill="#2B1B17">
            Open Palm (4+1)
          </text>

          <VectorHandV4 pose="point" side="R" x={225} y={48} angleRad={Math.PI / 2} scale={2.6} />
          <text x={225} y={240} textAnchor="middle" fontSize={16} fontWeight={700} fill="#2B1B17">
            Pointing
          </text>

          <VectorShoeV4 view="profile-right" x={375} y={135} angleRad={0} />
          <text x={375} y={240} textAnchor="middle" fontSize={16} fontWeight={700} fill="#2B1B17">
            Side Sneaker
          </text>
        </svg>
      </div>

      {/* Main 6-View Turnaround */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {/* Row 1: Front, 3/4 Right, Profile Right */}
        <LalisyaVectorV4 worldX={210} worldY={1120} scale={0.95} view="front" state="idle" expression="happy" />
        <text x={210} y={1162} textAnchor="middle" fontSize={22} fontWeight={800} fill="#2B1B17">
          FRONT
        </text>

        <LalisyaVectorV4 worldX={540} worldY={1120} scale={0.95} view="three-quarter-right" state="idle" />
        <text x={540} y={1162} textAnchor="middle" fontSize={22} fontWeight={800} fill="#2B1B17">
          3/4 RIGHT
        </text>

        <LalisyaVectorV4 worldX={870} worldY={1120} scale={0.95} view="profile-right" state="idle" />
        <text x={870} y={1162} textAnchor="middle" fontSize={22} fontWeight={800} fill="#2B1B17">
          PROFILE RIGHT
        </text>

        {/* Row 2: Back, Profile Left, 3/4 Left */}
        <LalisyaVectorV4 worldX={210} worldY={1770} scale={0.95} view="back" state="idle" />
        <text x={210} y={1812} textAnchor="middle" fontSize={22} fontWeight={800} fill="#2B1B17">
          BACK
        </text>

        <LalisyaVectorV4 worldX={540} worldY={1770} scale={0.95} view="profile-left" state="idle" />
        <text x={540} y={1812} textAnchor="middle" fontSize={22} fontWeight={800} fill="#2B1B17">
          PROFILE LEFT
        </text>

        <LalisyaVectorV4 worldX={870} worldY={1770} scale={0.95} view="three-quarter-left" state="idle" />
        <text x={870} y={1812} textAnchor="middle" fontSize={22} fontWeight={800} fill="#2B1B17">
          3/4 LEFT
        </text>
      </svg>
    </AbsoluteFill>
  );
};
