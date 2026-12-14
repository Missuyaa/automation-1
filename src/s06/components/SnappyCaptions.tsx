import type { Caption } from "@remotion/captions";
import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export const SnappyCaptions: React.FC<{ captions: Caption[]; bottom?: number }> = ({
  captions,
  bottom = 290,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const pages = useMemo(() => {
    const result: Array<{ startMs: number; endMs: number; tokens: Caption[] }> = [];
    let chunk: Caption[] = [];
    for (let i = 0; i < captions.length; i++) {
      chunk.push(captions[i]);
      const endsSentence = /[.!?]$/.test(captions[i].text.trim());
      if (endsSentence || chunk.length >= 3 || i === captions.length - 1) {
        result.push({
          startMs: chunk[0].startMs,
          endMs: chunk[chunk.length - 1].endMs,
          tokens: chunk,
        });
        chunk = [];
      }
    }
    return result;
  }, [captions]);

  const activePage = pages.find((p) => currentMs >= p.startMs && currentMs <= p.endMs);
  if (!activePage) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom,
        left: 56,
        right: 56,
        display: "flex",
        justifyContent: "center",
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          textAlign: "center",
          fontFamily: "'Montserrat', 'Inter', sans-serif",
          fontSize: 54,
          fontWeight: 900,
          lineHeight: 1.18,
          WebkitTextStroke: "4px #000000",
          paintOrder: "stroke fill",
          textShadow: "0 8px 18px rgba(0,0,0,0.9)",
        }}
      >
        {activePage.tokens.map((t, idx) => {
          const isActive = currentMs >= t.startMs && currentMs <= t.endMs;
          const label = idx === 0 ? t.text.trimStart() : ` ${t.text.trimStart()}`;
          return (
            <span
              key={`${t.startMs}-${idx}`}
              style={{
                color: isActive ? "#FACC15" : "#FFFFFF",
              }}
            >
              {label}
            </span>
          );
        })}
      </div>
    </div>
  );
};
