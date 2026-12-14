import React from "react";
import { AbsoluteFill, interpolate, spring, useVideoConfig } from "remotion";
import { Stickman2DCharacter } from "../components/Stickman2DCharacter";

const CatInYellowBoxSvg: React.FC = () => (
  <svg width={220} height={220} viewBox="0 0 220 220" style={{ display: "block", borderRadius: 16 }}>
    <defs>
      <linearGradient id="catBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#E0F2FE" />
        <stop offset="100%" stopColor="#BAE6FD" />
      </linearGradient>
    </defs>
    <rect width={220} height={220} rx={16} fill="url(#catBg)" />
    {/* Cat ears */}
    <polygon points="68,112 60,64 96,90" fill="#F8FAFC" stroke="#18181B" strokeWidth={5} strokeLinejoin="round" />
    <polygon points="152,112 160,64 124,90" fill="#F8FAFC" stroke="#18181B" strokeWidth={5} strokeLinejoin="round" />
    <polygon points="72,104 67,76 89,93" fill="#FDA4AF" />
    <polygon points="148,104 153,76 131,93" fill="#FDA4AF" />
    {/* Cat head */}
    <ellipse cx={110} cy={112} rx={44} ry={36} fill="#FFFBEB" stroke="#18181B" strokeWidth={5} />
    {/* Eyes */}
    <circle cx={93} cy={107} r={7.5} fill="#18181B" />
    <circle cx={127} cy={107} r={7.5} fill="#18181B" />
    <circle cx={90} cy={104} r={2.6} fill="#FFFFFF" />
    <circle cx={124} cy={104} r={2.6} fill="#FFFFFF" />
    {/* Nose & mouth */}
    <circle cx={110} cy={117} r={3.5} fill="#FB7185" />
    <path d="M 101 122 Q 105 127 110 122 Q 115 127 119 122" fill="none" stroke="#18181B" strokeWidth={3.5} strokeLinecap="round" />
    {/* Yellow cardboard box */}
    <rect x={42} y={122} width={136} height={74} rx={8} fill="#FACC15" stroke="#18181B" strokeWidth={5} />
    <rect x={36} y={118} width={148} height={18} rx={5} fill="#EAB308" stroke="#18181B" strokeWidth={5} />
    {/* Paws */}
    <ellipse cx={78} cy={123} rx={10} ry={7} fill="#FFFBEB" stroke="#18181B" strokeWidth={4} />
    <ellipse cx={142} cy={123} rx={10} ry={7} fill="#FFFBEB" stroke="#18181B" strokeWidth={4} />
  </svg>
);

const Phone2DFrame: React.FC<{
  contactName: string;
  headerColor: string;
  avatarColor: string;
  isSender: boolean;
  showPhoto: boolean;
  spinnerDeg: number;
  msgPopScale: number;
}> = ({
  contactName,
  headerColor,
  avatarColor,
  isSender,
  showPhoto,
  spinnerDeg,
  msgPopScale,
}) => (
  <div
    style={{
      width: 310,
      height: 560,
      borderRadius: 34,
      backgroundColor: "#18181B",
      padding: 12,
      boxShadow: "0 22px 48px rgba(15, 23, 42, 0.38)",
      border: "4px solid #09090B",
      display: "flex",
      flexDirection: "column",
    }}
  >
    <div
      style={{
        flex: 1,
        borderRadius: 24,
        backgroundColor: "#ECE5DD",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <div
        style={{
          height: 76,
          backgroundColor: headerColor,
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
          gap: 12,
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            backgroundColor: avatarColor,
            border: "2.5px solid #FFFFFF",
          }}
        />
        <div>
          <div style={{ color: "#FFFFFF", fontWeight: 800, fontSize: 20, fontFamily: "sans-serif" }}>
            {contactName}
          </div>
          <div style={{ color: "#CCFBF1", fontWeight: 600, fontSize: 14, fontFamily: "sans-serif" }}>
            online
          </div>
        </div>
      </div>

      {/* Chat area */}
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Text bubble */}
        <div
          style={{
            alignSelf: isSender ? "flex-end" : "flex-start",
            backgroundColor: isSender ? "#DCF8C6" : "#FFFFFF",
            padding: "12px 18px",
            borderRadius: 16,
            border: "2px solid rgba(15,23,42,0.12)",
            boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
            transform: `scale(${msgPopScale})`,
            transformOrigin: isSender ? "right top" : "left top",
          }}
        >
          <span
            style={{
              color: "#0F172A",
              fontWeight: 800,
              fontSize: 21,
              fontFamily: "sans-serif",
            }}
          >
            Nih fotonya!
          </span>
        </div>

        {/* Cat Photo + Spinning Upload Indicator (Sender only) */}
        {showPhoto && (
          <div
            style={{
              alignSelf: "flex-end",
              backgroundColor: "#DCF8C6",
              padding: 8,
              borderRadius: 18,
              border: "2px solid rgba(15,23,42,0.14)",
              position: "relative",
              boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
            }}
          >
            <CatInYellowBoxSvg />
            {/* Dim overlay + spinning upload ring */}
            <div
              style={{
                position: "absolute",
                inset: 8,
                borderRadius: 14,
                backgroundColor: "rgba(15, 23, 42, 0.45)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width={88} height={88} viewBox="0 0 88 88">
                <circle
                  cx={44}
                  cy={44}
                  r={30}
                  fill="none"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth={10}
                />
                <circle
                  cx={44}
                  cy={44}
                  r={30}
                  fill="none"
                  stroke="#FACC15"
                  strokeWidth={10}
                  strokeLinecap="round"
                  strokeDasharray="118 80"
                  transform={`rotate(${spinnerDeg} 44 44)`}
                />
              </svg>
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
);

export const S06E02SH01: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const { fps } = useVideoConfig();
  const isPart2 = localFrame >= 45;
  const fPart = isPart2 ? localFrame - 45 : localFrame;

  const camZoom = interpolate(fPart, [0, 44], [1.0, 1.035], { extrapolateRight: "clamp" });
  const pop = spring({ frame: fPart, fps, config: { damping: 14, stiffness: 180 } });
  const spinnerDeg = (localFrame * 14) % 360;
  const bobY = Math.sin(localFrame * 0.14) * 3;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #F6D88C 0%, #F1C267 60%, #C85A17 60%, #B4460E 100%)",
        overflow: "hidden",
      }}
    >
      {/* Subtle Room Baseboard & Rug */}
      <div
        style={{
          position: "absolute",
          top: "59%",
          left: 0,
          right: 0,
          height: 16,
          backgroundColor: "#334155",
          borderTop: "4px solid #18181B",
          borderBottom: "4px solid #18181B",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "64%",
          left: "12%",
          right: "12%",
          height: 260,
          borderRadius: "50%",
          backgroundColor: "rgba(15, 23, 42, 0.14)",
        }}
      />

      {/* Camera container */}
      <AbsoluteFill style={{ transform: `scale(${camZoom})`, transformOrigin: "center center" }}>
        {!isPart2 ? (
          /* PART 1 (0–44): Over-shoulder toward Receiver's phone ("Nih fotonya!" landed, no cat yet) */
          <>
            {/* Receiver character (right side, grounded on floor rug with generous headroom) */}
            <div style={{ position: "absolute", left: 530, top: 430 }}>
              <Stickman2DCharacter
                facing={-1}
                shirtColor="#2563EB"
                shirtShadow="#1D4ED8"
                jacketColor="#1E293B"
                jacketShadow="#0F172A"
                beanieColor="#0284C7"
                beanieShadow="#0369A1"
                expression="curious"
                frontArmDeg={-38}
                headTiltDeg={-4}
                bobY={bobY}
                scale={1.48}
              />
            </div>

            {/* Receiver Phone (left foreground, clearly readable) */}
            <div
              style={{
                position: "absolute",
                left: 115,
                top: 600,
                transform: `rotate(-3deg) scale(${0.92 + pop * 0.08})`,
              }}
            >
              <Phone2DFrame
                contactName="Teman (Kuning)"
                headerColor="#1E40AF"
                avatarColor="#FACC15"
                isSender={false}
                showPhoto={false}
                spinnerDeg={0}
                msgPopScale={pop}
              />
            </div>
          </>
        ) : (
          /* PART 2 (45–89): Cut to Sender tapping send on cat-in-yellow-box photo with spinning ring */
          <>
            {/* Sender character (left side, grounded on floor rug with generous headroom) */}
            <div style={{ position: "absolute", left: 120, top: 430 }}>
              <Stickman2DCharacter
                facing={1}
                shirtColor="#F5B731"
                shirtShadow="#D97706"
                jacketColor="#2B4666"
                jacketShadow="#1E3A5F"
                beanieColor="#E59F36"
                beanieShadow="#B45309"
                expression="focused"
                frontArmDeg={-42}
                headTiltDeg={3}
                bobY={bobY}
                scale={1.48}
              />
            </div>

            {/* Sender Phone (right foreground, cat photo + spinning upload ring) */}
            <div
              style={{
                position: "absolute",
                left: 590,
                top: 600,
                transform: `rotate(2.5deg) scale(${0.92 + pop * 0.08})`,
              }}
            >
              <Phone2DFrame
                contactName="Teman (Biru)"
                headerColor="#0F766E"
                avatarColor="#2563EB"
                isSender={true}
                showPhoto={true}
                spinnerDeg={spinnerDeg}
                msgPopScale={1}
              />
            </div>
          </>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
