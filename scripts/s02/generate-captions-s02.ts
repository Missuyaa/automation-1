import type { Caption } from "@remotion/captions";
import fs from "node:fs";
import path from "node:path";
import type { S02EpisodeData } from "../../src/shared/types/episode";

const ROOT = process.cwd();
const EPISODES_DIR = path.join(ROOT, "content", "seasons", "s02");
const OUTPUT_DIR = path.join(ROOT, "output", "s02");

function formatSrtTime(ms: number): string {
  const clamped = Math.max(0, Math.round(ms));
  const hours = Math.floor(clamped / 3600000);
  const mins = Math.floor((clamped % 3600000) / 60000);
  const secs = Math.floor((clamped % 60000) / 1000);
  const millis = clamped % 1000;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(
    secs
  ).padStart(2, "0")},${String(millis).padStart(3, "0")}`;
}

function captionsToSrt(captions: Caption[]): string {
  const lines: string[] = [];
  let index = 1;
  let chunk: Caption[] = [];

  for (let i = 0; i < captions.length; i++) {
    chunk.push(captions[i]);
    if (captions[i].pageBreakAfter || chunk.length >= 7 || i === captions.length - 1) {
      const start = formatSrtTime(chunk[0].startMs);
      const end = formatSrtTime(chunk[chunk.length - 1].endMs);
      const text = chunk
        .map((c) => c.text)
        .join("")
        .trim();

      let formatted = text;
      if (text.length > 36) {
        const words = text.split(" ");
        const mid = Math.ceil(words.length / 2);
        formatted = `${words.slice(0, mid).join(" ")}\n${words.slice(mid).join(" ")}`;
      }

      lines.push(`${index}\n${start} --> ${end}\n${formatted}\n`);
      index++;
      chunk = [];
    }
  }

  return lines.join("\n");
}

function main() {
  console.log("📝 Generating Season 2 Indonesian captions (.srt & Remotion JSON)...");
  const epFiles = fs
    .readdirSync(EPISODES_DIR)
    .filter((f) => /^e0[1-5]\.json$/.test(f))
    .sort();

  for (const file of epFiles) {
    const epPath = path.join(EPISODES_DIR, file);
    const ep = JSON.parse(fs.readFileSync(epPath, "utf-8")) as S02EpisodeData;
    const captions = ep.captions ?? [];
    if (captions.length === 0) {
      throw new Error(`No captions found in ${file}. Run npm run voice:s02 first.`);
    }

    const epNumDir = `e0${ep.episodeNumber}`;
    const outEpDir = path.join(OUTPUT_DIR, epNumDir);
    fs.mkdirSync(outEpDir, { recursive: true });

    const srtPath = path.join(outEpDir, `${ep.id}.srt`);
    const jsonOutPath = path.join(outEpDir, `${ep.id}-captions.json`);

    fs.writeFileSync(srtPath, captionsToSrt(captions), "utf-8");
    fs.writeFileSync(jsonOutPath, JSON.stringify(captions, null, 2), "utf-8");

    console.log(`  [ok] ${ep.id}: ${captions.length} caption tokens -> ${srtPath}`);
  }

  console.log("✅ Season 2 caption generation complete.");
}

main();
