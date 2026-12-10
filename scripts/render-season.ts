import "dotenv/config";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import type { EpisodeData } from "../src/types/episode";

const ROOT = process.cwd();
const EPISODES_DIR = path.join(ROOT, "content", "seasons", "s01");
const OUTPUT_DIR = path.join(ROOT, "output", "s01");
const ASSET_MANIFEST_PATH = path.join(ROOT, "public", "assets", "asset-manifest.json");

interface AssetEntry {
  filename: string;
  localPath: string;
  originalSource: string;
  license: string;
  attribution: string;
  episodeUsage: string[];
}

function getEpisodeAttributions(epId: string): string[] {
  if (!fs.existsSync(ASSET_MANIFEST_PATH)) return ["Credit: NASA"];
  const manifest = JSON.parse(fs.readFileSync(ASSET_MANIFEST_PATH, "utf-8")) as {
    assets: AssetEntry[];
  };
  return manifest.assets
    .filter((a) => a.episodeUsage.includes(epId))
    .map((a) => `${a.filename}: ${a.attribution} (${a.license})`);
}

function buildMetadataAndReports(ep: EpisodeData, outEpDir: string, videoPath: string, thumbPath: string) {
  const attributions = getEpisodeAttributions(ep.id);
  const hasVoiceover = ep.scenes.some((s) => Boolean(s.audioFile));

  const fullDescription = [
    ep.youtubeDescriptionSummary,
    "",
    `Seri: ${ep.seriesName} — ${ep.seasonTitle} (${ep.id})`,
    "",
    "Referensi Ilmiah:",
    ...ep.sources.map((s) => `- ${s}`),
    "",
    "Atribusi Aset:",
    ...attributions.map((a) => `- ${a}`),
    "",
    ep.hashtags.join(" "),
  ].join("\n");

  const metadata = {
    episodeId: ep.id,
    episodeNumber: ep.episodeNumber,
    seriesName: ep.seriesName,
    seasonTitle: ep.seasonTitle,
    editorialTitle: ep.editorialTitle,
    title: ep.youtubeTitle,
    description: fullDescription,
    tags: ep.tags,
    hashtags: ep.hashtags,
    defaultLanguage: "id",
    defaultAudioLanguage: "en",
    categoryId: "27", // YouTube Category: Education
    categoryName: "Education",
    privacyStatus: "private",
    madeForKids: false,
    audienceReviewNote: "General educational audience (not specifically made for kids).",
    syntheticMediaDisclosure: hasVoiceover
      ? "Contains AI-generated English narration voiceover with synchronized Indonesian subtitles."
      : "No synthetic voiceover; contains procedural/synthetic ambient music & SFX.",
    sources: ep.sources,
    attributions,
    suggestedThumbnail: {
      sceneIndex: ep.thumbnailSceneIndex,
      frameOffset: ep.thumbnailFrameOffset,
      file: path.relative(ROOT, thumbPath).replace(/\\/g, "/"),
    },
    videoFile: path.relative(ROOT, videoPath).replace(/\\/g, "/"),
  };

  fs.writeFileSync(path.join(outEpDir, `${ep.id}-metadata.json`), JSON.stringify(metadata, null, 2));
  fs.writeFileSync(path.join(outEpDir, `${ep.id}-attribution.txt`), attributions.join("\n"), "utf-8");
  fs.writeFileSync(
    path.join(outEpDir, `${ep.id}-fact-check.json`),
    JSON.stringify(
      {
        episodeId: ep.id,
        editorialTitle: ep.editorialTitle,
        checkedAt: new Date().toISOString(),
        sources: ep.sources,
        claims: ep.factChecks,
      },
      null,
      2
    )
  );
}

function main() {
  const force = process.argv.includes("--force");
  const filterEp = process.argv.find((a) => /^S01E0[1-5]$/i.test(a))?.toUpperCase();
  const concurrency = process.env.REMOTION_CONCURRENCY || "4";
  const licenseFlag = process.env.REMOTION_LICENSE_KEY
    ? `--license-key=${process.env.REMOTION_LICENSE_KEY}`
    : "";

  const epFiles = fs
    .readdirSync(EPISODES_DIR)
    .filter((f) => /^e0[1-5]\.json$/.test(f))
    .sort();

  const seasonManifest: Array<Record<string, unknown>> = [];

  for (const file of epFiles) {
    const ep = JSON.parse(fs.readFileSync(path.join(EPISODES_DIR, file), "utf-8")) as EpisodeData;
    if (filterEp && ep.id !== filterEp) continue;

    const epDir = path.join(OUTPUT_DIR, `e0${ep.episodeNumber}`);
    fs.mkdirSync(epDir, { recursive: true });

    const videoPath = path.join(epDir, ep.outputFilename);
    const thumbPath = path.join(epDir, `${ep.id}-thumbnail.png`);

    const videoReady = fs.existsSync(videoPath) && fs.statSync(videoPath).size > 50000;
    const thumbReady = fs.existsSync(thumbPath) && fs.statSync(thumbPath).size > 5000;

    if (!videoReady || force) {
      console.log(`🎬 Rendering ${ep.id} -> ${videoPath}...`);
      const npx = process.platform === "win32" ? "npx.cmd" : "npx";
      const cmd = [
        npx,
        "remotion",
        "render",
        ep.id,
        `"${videoPath}"`,
        "--codec=h264",
        "--audio-codec=aac",
        `--concurrency=${concurrency}`,
        licenseFlag,
      ]
        .filter(Boolean)
        .join(" ");
      execSync(cmd, { stdio: "inherit" });
    } else {
      console.log(`⏭️  [skip] ${ep.id} MP4 already rendered`);
    }

    if (!thumbReady || force) {
      const thumbScene = ep.scenes[ep.thumbnailSceneIndex] ?? ep.scenes[0];
      const maxFrames = Math.ceil(ep.durationSec * ep.fps) - 1;
      const sceneDurFrames = Math.round((thumbScene.endSec - thumbScene.startSec) * ep.fps);
      const thumbFrame = Math.min(
        maxFrames,
        Math.round(thumbScene.startSec * ep.fps) + Math.min(ep.thumbnailFrameOffset, Math.floor(sceneDurFrames * 0.6))
      );
      console.log(`🖼️  Rendering thumbnail ${ep.id} (frame ${thumbFrame})...`);
      const npx = process.platform === "win32" ? "npx.cmd" : "npx";
      execSync(
        `${npx} remotion still ${ep.id} "${thumbPath}" --frame=${thumbFrame}`,
        { stdio: "inherit" }
      );
    } else {
      console.log(`⏭️  [skip] ${ep.id} thumbnail already exists`);
    }

    buildMetadataAndReports(ep, epDir, videoPath, thumbPath);

    seasonManifest.push({
      episodeId: ep.id,
      title: ep.youtubeTitle,
      videoPath: path.relative(ROOT, videoPath).replace(/\\/g, "/"),
      videoBytes: fs.existsSync(videoPath) ? fs.statSync(videoPath).size : 0,
      thumbnailPath: path.relative(ROOT, thumbPath).replace(/\\/g, "/"),
      srtPath: `output/s01/e0${ep.episodeNumber}/${ep.id}.srt`,
      metadataPath: `output/s01/e0${ep.episodeNumber}/${ep.id}-metadata.json`,
      factCheckPath: `output/s01/e0${ep.episodeNumber}/${ep.id}-fact-check.json`,
      renderedAt: new Date().toISOString(),
    });
  }

  fs.writeFileSync(
    path.join(OUTPUT_DIR, "season-manifest.json"),
    JSON.stringify(
      {
        seriesName: "Fakta Semesta",
        season: "S01",
        seasonTitle: "Mengungkap Rahasia Alam Semesta",
        updatedAt: new Date().toISOString(),
        episodes: seasonManifest,
      },
      null,
      2
    )
  );
  console.log("✅ Season 1 render & manifest complete.");
}

main();
