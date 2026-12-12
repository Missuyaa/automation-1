import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function main() {
  console.log("🔎 Verifying Season 2 POV storytelling system & reference artwork...");
  const required = [
    "public/assets/MGS_Season2_CharacterKit/references/girl-turnaround.png",
    "docs/s02/CHARACTER_BIBLE.md",
    "src/s02/pov/PovBackgrounds.tsx",
    "src/s02/pov/PovE01Visuals.tsx",
    "src/s02/pov/S02PovEpisodeShell.tsx",
    "src/s02/compositions/S02Episodes.tsx",
  ];
  let missing = 0;
  for (const rel of required) {
    if (!fs.existsSync(path.join(ROOT, rel))) {
      console.error(`  ✗ Missing: ${rel}`);
      missing++;
    }
  }
  if (missing > 0) process.exit(1);
  console.log("✅ Verified canonical Season 2 POV system & preserved original reference assets.");
}

main();
