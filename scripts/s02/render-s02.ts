import "dotenv/config";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import type { S02EpisodeData } from "../../src/shared/types/episode";

const ROOT = process.cwd();
const EPISODES_DIR = path.join(ROOT, "content", "seasons", "s02");
const OUTPUT_DIR = path.join(ROOT, "output", "s02");
const VIDEOS_OUT_DIR = path.join(ROOT, "output", "videos", "s02");

function buildCleanYouTubeDescription(ep: S02EpisodeData): string {
  const lines = [
    ep.youtubeDescriptionSummary,
    "",
    `Seri: ${ep.seriesName} — ${ep.seasonTitle}`,
    `Kanal: Maksudnya Gimana Sih`,
    "",
    "Referensi Ilmiah:",
    ...ep.sources.map((s) => `- ${s}`),
    "",
    ep.hashtags.join(" "),
  ];
  return lines.join("\n");
}

function writeMetadataAndFactCheck(
  ep: S02EpisodeData,
  outEpDir: string,
  videoPath: string,
  thumbPath: string
) {
  const metadata = {
    episodeId: ep.id,
    episodeNumber: ep.episodeNumber,
    seriesName: ep.seriesName,
    seasonTitle: ep.seasonTitle,
    editorialTitle: ep.editorialTitle,
    title: ep.youtubeTitle,
    description: buildCleanYouTubeDescription(ep),
    tags: ep.tags,
    hashtags: ep.hashtags,
    defaultLanguage: "id",
    defaultAudioLanguage: "id",
    categoryId: "27",
    categoryName: "Education",
    privacyStatus: "private",
    madeForKids: false,
    syntheticMediaDisclosure:
      "Contains local AI-generated Indonesian narration (ArboTTS Nina).",
    sources: ep.sources,
    suggestedThumbnail: {
      sceneIndex: ep.thumbnailSceneIndex,
      frameOffset: ep.thumbnailFrameOffset,
      file: path.relative(ROOT, thumbPath).replace(/\\/g, "/"),
    },
    videoFile: path.relative(ROOT, videoPath).replace(/\\/g, "/"),
  };

  fs.writeFileSync(
    path.join(outEpDir, `${ep.id}-metadata.json`),
    JSON.stringify(metadata, null, 2)
  );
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
  const filterEp = process.argv.find((a) => /^S02E0[1-5]$/i.test(a))?.toUpperCase();
  const concurrency = process.env.REMOTION_CONCURRENCY || "4";
  const npx = process.platform === "win32" ? "npx.cmd" : "npx";
  const licenseFlag = process.env.REMOTION_LICENSE_KEY
    ? `--license-key=${process.env.REMOTION_LICENSE_KEY}`
    : "";

  const epFiles = fs
    .readdirSync(EPISODES_DIR)
    .filter((f) => /^e0[1-5]\.json$/.test(f))
    .sort();

  const playlistItems: Array<Record<string, unknown>> = [];

  for (const file of epFiles) {
    const ep = JSON.parse(fs.readFileSync(path.join(EPISODES_DIR, file), "utf-8")) as S02EpisodeData;
    if (filterEp && ep.id !== filterEp) continue;

    const epDir = path.join(OUTPUT_DIR, `e0${ep.episodeNumber}`);
    fs.mkdirSync(epDir, { recursive: true });
    fs.mkdirSync(VIDEOS_OUT_DIR, { recursive: true });

    const videoPath = path.join(epDir, ep.outputFilename);
    const cleanVideoPath = path.join(VIDEOS_OUT_DIR, ep.outputFilename);
    const thumbPath = path.join(epDir, `${ep.id}-thumbnail.png`);

    const videoReady = fs.existsSync(videoPath) && fs.statSync(videoPath).size > 50000;
    const thumbReady = fs.existsSync(thumbPath) && fs.statSync(thumbPath).size > 5000;

    if (!videoReady || force) {
      console.log(`🎬 Rendering ${ep.id} -> ${videoPath}...`);
      const cmd = [
        npx,
        "remotion",
        "render",
        ep.id,
        videoPath,
        "--codec=h264",
        "--audio-codec=aac",
        "--image-format=png",
        "--crf=14",
        "--x264-preset=slow",
        "--pixel-format=yuv420p",
        `--concurrency=${concurrency}`,
        licenseFlag,
      ]
        .filter(Boolean)
        .join(" ");
      execSync(cmd, { stdio: "inherit" });
    } else {
      console.log(`⏭️  Skipping ${ep.id} MP4 (already rendered). Use --force to re-render.`);
    }

    if (!thumbReady || force) {
      const thumbScene = ep.scenes[ep.thumbnailSceneIndex] ?? ep.scenes[0];
      const thumbFrame = Math.round(thumbScene.startSec * ep.fps) + ep.thumbnailFrameOffset;
      console.log(`🖼️  Rendering thumbnail ${ep.id} @ frame ${thumbFrame}...`);
      const stillCmd = [
        npx,
        "remotion",
        "still",
        ep.id,
        thumbPath,
        `--frame=${thumbFrame}`,
        licenseFlag,
      ]
        .filter(Boolean)
        .join(" ");
      execSync(stillCmd, { stdio: "inherit" });
    }

    fs.copyFileSync(videoPath, cleanVideoPath);
    writeMetadataAndFactCheck(ep, epDir, cleanVideoPath, thumbPath);
    playlistItems.push({
      episodeId: ep.id,
      title: ep.youtubeTitle,
      videoFile: path.relative(ROOT, cleanVideoPath).replace(/\\/g, "/"),
      srtFile: path.relative(ROOT, path.join(epDir, `${ep.id}.srt`)).replace(/\\/g, "/"),
      thumbnailFile: path.relative(ROOT, thumbPath).replace(/\\/g, "/"),
    });
  }

  // Write Season 2 Playlist configuration (kept separate from Season 1, not uploaded)
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(
    path.join(OUTPUT_DIR, "playlist-s02.json"),
    JSON.stringify(
      {
        playlistTitle: "Lalisya dan Kawan-Kawan — Misteri Otak dan Indra",
        channel: "Maksudnya Gimana Sih",
        language: "id",
        uploadStatus: "pending-owner-review",
        episodes: playlistItems,
      },
      null,
      2
    )
  );

  console.log("✅ Season 2 rendering & metadata export complete!");
}

main();
