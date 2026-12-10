import type { Caption } from "@remotion/captions";
import type { EpisodeData } from "../types/episode";

/**
 * Builds deterministic word-level Caption objects from an EpisodeData's scenes
 * whenever external Whisper/TTS word timestamps are not yet provided.
 */
export function buildBaselineCaptions(episode: EpisodeData): Caption[] {
  if (episode.captions && episode.captions.length > 0) {
    return episode.captions;
  }

  const captions: Caption[] = [];
  for (const scene of episode.scenes) {
    const words = scene.voiceOver.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;

    const startMs = Math.round(scene.startSec * 1000) + 180;
    const endMs = Math.round(scene.endSec * 1000) - 220;
    const totalMs = Math.max(500, endMs - startMs);
    const totalChars = words.reduce((acc, w) => acc + w.length + 1, 0);

    let cursorMs = startMs;
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const weight = (w.length + 1) / totalChars;
      const durMs = Math.max(120, Math.round(totalMs * weight));
      const wordEnd = Math.min(endMs, cursorMs + durMs);
      captions.push({
        text: i === 0 ? w : ` ${w}`,
        startMs: cursorMs,
        endMs: wordEnd,
        timestampMs: Math.round((cursorMs + wordEnd) / 2),
        confidence: 1,
      });
      cursorMs = wordEnd;
    }
  }
  return captions;
}
