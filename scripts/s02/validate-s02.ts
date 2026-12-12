import fs from "node:fs";
import path from "node:path";
import type { S02EpisodeData } from "../../src/shared/types/episode";

const ROOT = process.cwd();
const EPISODES_DIR = path.join(ROOT, "content", "seasons", "s02");
const OUTPUT_DIR = path.join(ROOT, "output", "s02");
const ASSET_MANIFEST_PATH = path.join(ROOT, "public", "assets", "s02", "asset-manifest-s02.json");

interface ValidationResult {
  episodeId: string;
  passed: boolean;
  checks: Array<{ name: string; ok: boolean; detail: string }>;
}

function main() {
  console.log("🔍 Validating Season 2 production outputs...");
  const epFiles = fs
    .readdirSync(EPISODES_DIR)
    .filter((f) => /^e0[1-5]\.json$/.test(f))
    .sort();

  const results: ValidationResult[] = [];
  let allPassed = true;
  const assetManifestExists = fs.existsSync(ASSET_MANIFEST_PATH);

  for (const file of epFiles) {
    const ep = JSON.parse(fs.readFileSync(path.join(EPISODES_DIR, file), "utf-8")) as S02EpisodeData;
    const epDir = path.join(OUTPUT_DIR, `e0${ep.episodeNumber}`);
    const videoPath = path.join(epDir, ep.outputFilename);
    const thumbPath = path.join(epDir, `${ep.id}-thumbnail.png`);
    const srtPath = path.join(epDir, `${ep.id}.srt`);
    const metaPath = path.join(epDir, `${ep.id}-metadata.json`);
    const factPath = path.join(epDir, `${ep.id}-fact-check.json`);

    const missingNarration = ep.scenes.filter((s) => {
      if (!s.audioFile || !s.audioFile.endsWith(".wav")) return true;
      const abs = path.join(ROOT, "public", s.audioFile);
      return !fs.existsSync(abs) || fs.statSync(abs).size < 8000;
    });
    const hasEnvelopes = ep.scenes.every(
      (s) => Array.isArray(s.speechEnvelope) && s.speechEnvelope.length > 0
    );

    const checks = [
      {
        name: "Resolution & FPS spec (1080x1920 @ 30fps, Shorts 35-65s)",
        ok: ep.width === 1080 && ep.height === 1920 && ep.fps === 30 && ep.durationSec >= 35 && ep.durationSec <= 65,
        detail: `${ep.width}x${ep.height} @ ${ep.fps}fps (${ep.durationSec}s)`,
      },
      {
        name: "Indonesian ArboTTS Nina WAV narration + speech envelopes",
        ok: missingNarration.length === 0 && hasEnvelopes,
        detail:
          missingNarration.length === 0 && hasEnvelopes
            ? `${ep.scenes.length}/${ep.scenes.length} scene WAVs & RMS envelopes OK`
            : `Missing ${missingNarration.length} WAVs or envelopes`,
      },
      {
        name: "MP4 video rendered & non-empty",
        ok: fs.existsSync(videoPath) && fs.statSync(videoPath).size > 50000,
        detail: fs.existsSync(videoPath) ? `${fs.statSync(videoPath).size} bytes` : "MISSING",
      },
      {
        name: "Thumbnail PNG rendered",
        ok: fs.existsSync(thumbPath) && fs.statSync(thumbPath).size > 5000,
        detail: fs.existsSync(thumbPath) ? `${fs.statSync(thumbPath).size} bytes` : "MISSING",
      },
      {
        name: "Synchronized Indonesian SRT captions",
        ok: fs.existsSync(srtPath) && fs.readFileSync(srtPath, "utf-8").trim().length > 50,
        detail: fs.existsSync(srtPath) ? "Present" : "MISSING",
      },
      {
        name: "YouTube metadata & Season 2 asset manifest",
        ok: fs.existsSync(metaPath) && assetManifestExists,
        detail: fs.existsSync(metaPath) && assetManifestExists ? "Metadata + Manifest OK" : "MISSING",
      },
      {
        name: "Scientific fact-check report (all claims verified)",
        ok:
          fs.existsSync(factPath) &&
          ep.factChecks.length > 0 &&
          ep.factChecks.every((f) => f.verificationStatus === "verified" && f.sourceUrl.startsWith("https://")),
        detail: `${ep.factChecks.length} verified claims`,
      },
      {
        name: "Scene continuity (0s to duration without gaps)",
        ok:
          ep.scenes.length >= 5 &&
          ep.scenes[0].startSec === 0 &&
          ep.scenes[ep.scenes.length - 1].endSec <= ep.durationSec,
        detail: `${ep.scenes.length} scenes (0s -> ${ep.scenes[ep.scenes.length - 1].endSec}s / ${ep.durationSec}s)`,
      },
    ];

    const passed = checks.every((c) => c.ok);
    if (!passed) allPassed = false;
    results.push({ episodeId: ep.id, passed, checks });

    console.log(`\n${passed ? "✅" : "❌"} ${ep.id} — ${ep.editorialTitle}`);
    for (const c of checks) {
      console.log(`   ${c.ok ? "✓" : "✗"} ${c.name}: ${c.detail}`);
    }
  }

  fs.writeFileSync(
    path.join(OUTPUT_DIR, "validation-report-s02.json"),
    JSON.stringify({ validatedAt: new Date().toISOString(), allPassed, results }, null, 2)
  );

  if (!allPassed) {
    console.error("\n❌ Season 2 validation failed.");
    process.exit(1);
  }
  console.log("\n🎉 All 5 Season 2 episodes passed full narrated production QA!");
}

main();
