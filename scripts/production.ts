import "dotenv/config";
import { execSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const STATE_PATH = path.join(ROOT, "output", "s01", "production-state.json");
const EPISODES_DIR = path.join(ROOT, "content", "seasons", "s01");

interface EpisodeState {
  episodeId: string;
  scriptHash: string;
  uploadedVideoId?: string;
  uploadedAt?: string;
  changedSinceUpload?: boolean;
}

function hashFile(filePath: string): string {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex").slice(0, 16);
}

function loadState(): Record<string, EpisodeState> {
  if (!fs.existsSync(STATE_PATH)) return {};
  return JSON.parse(fs.readFileSync(STATE_PATH, "utf-8"));
}

function saveState(state: Record<string, EpisodeState>) {
  fs.mkdirSync(path.dirname(STATE_PATH), { recursive: true });
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2));
}

function main() {
  const dryRun = process.argv.includes("--dry-run");
  const localOnly = process.argv.includes("--local-only");

  console.log("🚀 Fakta Semesta S01 Master Production Pipeline");
  console.log(`   Mode: ${dryRun ? "DRY-RUN" : localOnly ? "LOCAL-ONLY" : "FULL PRODUCTION"}`);

  // Step 1: Verify environment & compute content fingerprints
  const state = loadState();
  const epFiles = fs.readdirSync(EPISODES_DIR).filter((f) => /^e0[1-5]\.json$/.test(f)).sort();
  for (let i = 0; i < epFiles.length; i++) {
    const epId = `S01E0${i + 1}`;
    const currentHash = hashFile(path.join(EPISODES_DIR, epFiles[i]));
    const prev = state[epId];
    if (prev?.uploadedVideoId && prev.scriptHash !== currentHash) {
      prev.changedSinceUpload = true;
      console.warn(`⚠️  ${epId} changed since upload (${prev.uploadedVideoId}) — flagged for owner review.`);
    }
    state[epId] = { ...(prev ?? { episodeId: epId }), scriptHash: currentHash };
  }
  if (!dryRun) saveState(state);

  const pipeline: Array<{ name: string; cmd: string; skip?: boolean }> = [
    { name: "2. Prepare Missing Assets", cmd: "npm run assets:prepare" },
    { name: "3. Verify/Setup Local ArboTTS Nina", cmd: "npm run tts:setup" },
    { name: "4. Generate Indonesian Narration & Timestamps", cmd: "npm run voice:generate" },
    { name: "5. Synchronize Indonesian Subtitles", cmd: "npm run captions:generate" },
    { name: "6-7. Render Revised Indonesian Videos", cmd: "npm run render:s01" },
    { name: "8. Validate All Outputs (QA)", cmd: "npm run qa:s01" },
    { name: "9. Verify YouTube OAuth", cmd: "npm run youtube:auth", skip: localOnly },
    { name: "10. Update YouTube Descriptions", cmd: "npm run youtube:metadata:s01", skip: localOnly },
  ];

  for (const step of pipeline) {
    if (step.skip) {
      console.log(`\n⏭️  Skipping ${step.name} (--local-only)`);
      continue;
    }
    console.log(`\n==================== ${step.name} ====================`);
    if (dryRun) {
      console.log(`[dry-run] Would execute: ${step.cmd}`);
      continue;
    }
    execSync(step.cmd, { stdio: "inherit" });
  }

  console.log("\n✅ Master Production Pipeline finished.");
}

main();
