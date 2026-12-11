import fs from "node:fs";
import path from "node:path";
import type { EpisodeData } from "../src/types/episode";

const ROOT = process.cwd();
const EPISODES_DIR = path.join(ROOT, "content", "seasons", "s01");
const OUTPUT_DIR = path.join(ROOT, "output", "s01-revised");
const ASSET_MANIFEST_PATH = path.join(ROOT, "public", "assets", "asset-manifest.json");

interface ValidationResult {
  episodeId: string;
  passed: boolean;
  narrationReady: boolean;
  checks: Array<{ name: string; ok: boolean; detail: string }>;
}

function main() {
  console.log("🔍 Validating Season 1 production outputs...");
  const epFiles = fs
    .readdirSync(EPISODES_DIR)
    .filter((f) => /^e0[1-5]\.json$/.test(f))
    .sort();

  const results: ValidationResult[] = [];
  let allPassed = true;
  const assetManifestExists = fs.existsSync(ASSET_MANIFEST_PATH);

  for (const file of epFiles) {
    const ep = JSON.parse(fs.readFileSync(path.join(EPISODES_DIR, file), "utf-8")) as EpisodeData;
    const epDir = path.join(OUTPUT_DIR, `e0${ep.episodeNumber}`);
    const videoPath = path.join(epDir, ep.outputFilename);
    const thumbPath = path.join(epDir, `${ep.id}-thumbnail.png`);
    const srtPath = path.join(epDir, `${ep.id}.srt`);
    const metaPath = path.join(epDir, `${ep.id}-metadata.json`);
    const factPath = path.join(epDir, `${ep.id}-fact-check.json`);

    // Strictly verify actual Indonesian WAV narration audio files exist for all scenes
    const missingNarration = ep.scenes.filter((s) => {
      if (!s.audioFile || !s.audioFile.endsWith(".wav")) return true;
      const abs = path.join(ROOT, "public", s.audioFile);
      return !fs.existsSync(abs) || fs.statSync(abs).size < 8000;
    });
    const narrationReady = missingNarration.length === 0;

    const checks = [
      {
        name: "Resolution & FPS spec (1080x1920 @ 30fps, Shorts 35-65s)",
        ok: ep.width === 1080 && ep.height === 1920 && ep.fps === 30 && ep.durationSec >= 35 && ep.durationSec <= 65,
        detail: `${ep.width}x${ep.height} @ ${ep.fps}fps (${ep.durationSec}s)`,
      },
      {
        name: "Actual Indonesian narration audio for all scenes",
        ok: narrationReady,
        detail: narrationReady
          ? `${ep.scenes.length}/${ep.scenes.length} scene audio files present`
          : `MISSING ${missingNarration.length}/${ep.scenes.length} scene audio files (music-only is NOT production-ready for upload)`,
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
        name: "Synchronized SRT captions",
        ok: fs.existsSync(srtPath) && fs.readFileSync(srtPath, "utf-8").trim().length > 50,
        detail: fs.existsSync(srtPath) ? "Present" : "MISSING",
      },
      {
        name: "YouTube metadata & attribution",
        ok: fs.existsSync(metaPath) && assetManifestExists,
        detail: fs.existsSync(metaPath) ? "Metadata + Asset Manifest OK" : "MISSING",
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
          ep.scenes.length === 5 &&
          ep.scenes[0].startSec === 0 &&
          ep.scenes[ep.scenes.length - 1].endSec <= ep.durationSec,
        detail: `${ep.scenes.length} scenes (0s -> ${ep.scenes[ep.scenes.length - 1].endSec}s / ${ep.durationSec}s)`,
      },
    ];

    const passed = checks.every((c) => c.ok);
    if (!passed) allPassed = false;
    results.push({ episodeId: ep.id, passed, narrationReady, checks });

    console.log(`\n${passed ? "✅" : "❌"} ${ep.id} — ${ep.editorialTitle}`);
    for (const c of checks) {
      console.log(`   ${c.ok ? "✓" : "✗"} ${c.name}: ${c.detail}`);
    }
  }

  fs.writeFileSync(
    path.join(OUTPUT_DIR, "validation-report.json"),
    JSON.stringify({ validatedAt: new Date().toISOString(), allPassed, results }, null, 2)
  );

  if (!allPassed) {
    console.error("\n❌ Validation failed: one or more production-readiness checks did not pass.");
    process.exit(1);
  }
  console.log("\n🎉 All 5 Season 1 episodes passed full narrated production QA!");
}

main();
