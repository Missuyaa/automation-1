import React, { useMemo } from "react";
import type { Caption } from "@remotion/captions";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../templates/theme";
import { FONTS } from "../templates/typography";

const KEYWORD_HIGHLIGHTS = new Set([
  "bumi",
  "matahari",
  "bulan",
  "berputar",
  "porosnya",
  "barat",
  "timur",
  "siang",
  "malam",
  "empat",
  "jam",
  "pantulkan",
  "sinar",
  "fase",
  "bayangan",
  "cahaya",
  "juta",
  "kilometer",
  "detik",
  "delapan",
  "menit",
  "fusi",
  "nuklir",
  "hidrogen",
  "helium",
  "merkurius",
  "venus",
  "jupiter",
  "pluto",
  "katai",
  "karbon",
  "dioksida",
  "galaksi",
  "bima",
  "sakti",
  "tahun",
  "seratus",
  "ribu",
]);

interface DocumentaryCaptionProps {
  captions: Caption[];
}

export const DocumentaryCaption: React.FC<DocumentaryCaptionProps> = ({ captions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  // Group captions into readable 2-line pages (respecting phrase pageBreakAfter or max 7 words)
  const pages = useMemo(() => {
    const result: Array<{ startMs: number; endMs: number; words: Caption[] }> = [];
    let current: Caption[] = [];
    for (let i = 0; i < captions.length; i++) {
      const cap = captions[i];
      current.push(cap);
      if (cap.pageBreakAfter || current.length >= 7 || i === captions.length - 1) {
        result.push({
          startMs: current[0].startMs,
          endMs: current[current.length - 1].endMs,
          words: current,
        });
        current = [];
      }
    }
    return result;
  }, [captions]);

  const activePage = pages.find(
    (p) => currentMs >= p.startMs && currentMs <= p.endMs + 250
  );

  if (!activePage) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        left: THEME.safeArea.horizontal,
        right: THEME.safeArea.horizontal,
        bottom: THEME.safeArea.bottom,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 60,
      }}
    >
      <div
        style={{
          maxWidth: 920,
          padding: "16px 26px",
          borderRadius: 18,
          backgroundColor: "rgba(4, 9, 22, 0.78)",
          border: "1px solid rgba(255, 255, 255, 0.12)",
          textAlign: "center",
          lineHeight: 1.32,
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.55)",
        }}
      >
        {activePage.words.map((word, idx) => {
          const clean = word.text.trim().toLowerCase().replace(/[.,!?]/g, "");
          const isKeyword = KEYWORD_HIGHLIGHTS.has(clean);
          const isSpoken = currentMs >= word.startMs && currentMs <= word.endMs;
          const isPast = currentMs > word.endMs;

          let color: string = THEME.colors.textPrimary;
          if (isSpoken) {
            color = isKeyword ? THEME.colors.highlightYellow : THEME.colors.cyan;
          } else if (isKeyword && isPast) {
            color = THEME.colors.cyan;
          }

          return (
            <span
              key={`${word.startMs}-${idx}`}
              style={{
                fontFamily: FONTS.subtitle,
                fontWeight: 700,
                fontSize: 38,
                color,
                opacity: currentMs >= word.startMs - 80 ? 1 : 0.45,
                textShadow: "0 2px 8px rgba(0, 0, 0, 0.85)",
              }}
            >
              {word.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
