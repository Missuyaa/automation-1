import type { Caption } from "@remotion/captions";
import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export const S05Captions: React.FC<{ captions: Caption[]; bottom?: number }> = ({
  captions,
  bottom = 310,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const pages = useMemo(() => {
    const result: Array<{ startMs: number; endMs: number; tokens: Caption[] }> = [];
    let chunk: Caption[] = [];
    for (let i = 0; i < captions.length; i++) {
      chunk.push(captions[i]);
      if (captions[i].pageBreakAfter || chunk.length >= 3 || i === captions.length - 1) {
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
        left: 60,
        right: 60,
        display: "flex",
        justifyContent: "center",
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          textAlign: "center",
          fontFamily: "sans-serif",
          fontSize: 52,
          fontWeight: 900,
          lineHeight: 1.2,
          WebkitTextStroke: "3px #000000",
          paintOrder: "stroke fill",
          textShadow: "0 6px 14px rgba(0,0,0,0.85)",
        }}
      >
        {activePage.tokens.map((t, idx) => {
          const isActive = currentMs >= t.startMs && currentMs <= t.endMs;
          return (
            <span
              key={`${t.startMs}-${idx}`}
              style={{ color: isActive ? "#FACC15" : "#FFFFFF" }}
            >
              {t.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
