import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CHAR_DIR = path.join(ROOT, "public", "assets", "s02", "characters", "lalisya");
const MANIFEST_PATH = path.join(CHAR_DIR, "manifest.json");
const BIBLE_PATH = path.join(ROOT, "docs", "s02", "CHARACTER_BIBLE.md");

function main() {
  console.log("🔎 Verifying Season 2 character assets & rig files...");
  if (!fs.existsSync(MANIFEST_PATH)) {
    throw new Error(`Missing Lalisya manifest at ${MANIFEST_PATH}`);
  }
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf-8")) as {
    parts: Array<{ name: string; file: string }>;
    expressions: Array<{ name: string; file: string }>;
  };

  let missing = 0;
  for (const item of [...manifest.parts, ...manifest.expressions]) {
    const abs = path.join(CHAR_DIR, item.file);
    if (!fs.existsSync(abs) || fs.statSync(abs).size < 1000) {
      console.error(`  ✗ Missing or empty asset: ${abs}`);
      missing++;
    }
  }

  const requiredCode = [
    "src/s02/rig/LalisyaRig.tsx",
    "src/s02/rig/SupportingRigs.tsx",
    "src/s02/rig/animations.ts",
    "src/s02/rig/lalisyaRigConfig.ts",
    "src/s02/rig/speakerConfig.ts",
  ];
  for (const rel of requiredCode) {
    if (!fs.existsSync(path.join(ROOT, rel))) {
      console.error(`  ✗ Missing rig module: ${rel}`);
      missing++;
    }
  }

  if (!fs.existsSync(BIBLE_PATH)) {
    console.error(`  ✗ Missing Character Bible: ${BIBLE_PATH}`);
    missing++;
  }

  if (missing > 0) {
    process.exit(1);
  }
  console.log(
    `✅ Verified ${manifest.parts.length} parts, ${manifest.expressions.length} expressions, rig modules, and Character Bible.`
  );
}

main();
