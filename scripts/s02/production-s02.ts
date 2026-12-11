import "dotenv/config";
import { execSync } from "node:child_process";

function main() {
  const dryRun = process.argv.includes("--dry-run");
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";

  console.log("🚀 Lalisya dan Kawan-Kawan — Season 2 Master Production Pipeline");

  const steps = [
    { name: "1. Verify Season 2 Characters & Rigs", cmd: `${npm} run characters:verify` },
    { name: "2. Generate Indonesian Narration & Speech Envelopes", cmd: `${npm} run voice:s02` },
    { name: "3. Generate Indonesian SRT Captions", cmd: `${npm} run captions:s02` },
    { name: "4. Render All 5 Season 2 Episodes & Metadata", cmd: `${npm} run render:s02` },
    { name: "5. Run Season 2 QA Validation", cmd: `${npm} run qa:s02` },
  ];

  for (const step of steps) {
    console.log(`\n==================== ${step.name} ====================`);
    if (dryRun) {
      console.log(`[dry-run] Would execute: ${step.cmd}`);
      continue;
    }
    execSync(step.cmd, { stdio: "inherit" });
  }

  console.log("\n✅ Season 2 production pipeline finished (held locally for owner review, not uploaded).");
}

main();
