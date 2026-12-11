import React from "react";

const OUTLINE = "#2B1B17";

export const SmartphoneProp: React.FC<{ recording?: boolean }> = ({ recording = false }) => (
  <svg width={76} height={116} viewBox="0 0 76 116" style={{ transform: "translate(-22px, -92px)" }}>
    <rect x={8} y={6} width={60} height={104} rx={12} fill="#2B3245" stroke={OUTLINE} strokeWidth={4} />
    <rect x={14} y={16} width={48} height={80} rx={6} fill="#DCEEFF" />
    {recording ? (
      <>
        <circle cx={38} cy={46} r={12} fill="#E53935" />
        <path d="M20,76 L28,66 L36,78 L44,62 L52,76" fill="none" stroke="#0F5BB5" strokeWidth={3} strokeLinecap="round" />
      </>
    ) : null}
  </svg>
);

export const ColdGlassProp: React.FC = () => (
  <svg width={80} height={108} viewBox="0 0 80 108" style={{ transform: "translate(-26px, -84px)" }}>
    <polygon points="14,16 66,16 58,98 22,98" fill="rgba(175, 228, 255, 0.72)" stroke={OUTLINE} strokeWidth={4} />
    <polygon points="18,38 62,38 56,94 24,94" fill="#7CCBF2" opacity={0.75} />
    <rect x={24} y={24} width={16} height={16} rx={3} fill="#E6F8FF" stroke="#7CCBF2" strokeWidth={2} />
    <rect x={42} y={28} width={15} height={15} rx={3} fill="#E6F8FF" stroke="#7CCBF2" strokeWidth={2} />
  </svg>
);

export const MintLeafProp: React.FC = () => (
  <svg width={72} height={72} viewBox="0 0 72 72" style={{ transform: "translate(-24px, -58px)" }}>
    <path d="M16,52 Q14,16 56,14 Q54,54 16,52 Z" fill="#46B868" stroke={OUTLINE} strokeWidth={4} />
    <path d="M16,52 Q36,34 52,18" fill="none" stroke="#B7F5C8" strokeWidth={3} strokeLinecap="round" />
  </svg>
);

export const BlindSpotCardProp: React.FC = () => (
  <svg width={104} height={68} viewBox="0 0 104 68" style={{ transform: "translate(-36px, -56px)" }}>
    <rect x={4} y={4} width={96} height={60} rx={8} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={4} />
    <path d="M26,24 L26,44 M16,34 L36,34" stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
    <circle cx={74} cy={34} r={9} fill={OUTLINE} />
  </svg>
);

export const FeatherProp: React.FC = () => (
  <svg width={80} height={80} viewBox="0 0 80 80" style={{ transform: "translate(-20px, -68px)" }}>
    <path d="M14,66 Q30,22 66,14 Q62,48 14,66 Z" fill="#FFF3C4" stroke={OUTLINE} strokeWidth={3.5} />
    <path d="M12,68 Q38,40 64,16" fill="none" stroke="#D9A84E" strokeWidth={3} strokeLinecap="round" />
  </svg>
);

export function renderHeldProp(propId?: string): React.ReactNode {
  switch (propId) {
    case "smartphone":
      return <SmartphoneProp recording />;
    case "cold-glass":
      return <ColdGlassProp />;
    case "mint":
      return <MintLeafProp />;
    case "blind-spot-card":
      return <BlindSpotCardProp />;
    case "feather":
      return <FeatherProp />;
    default:
      return null;
  }
}
