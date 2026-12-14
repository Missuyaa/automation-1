import "dotenv/config";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import type { S02EpisodeData } from "../../src/shared/types/episode";

const ROOT = process.cwd();
const EPISODES_DIR = path.join(ROOT, "content", "seasons", "s03");
const OUTPUT_DIR = path.join(ROOT, "output", "s03");
const VIDEOS_OUT_DIR = path.join(ROOT, "output", "videos", "s03");

function buildEngagingYouTubeDescription(ep: S02EpisodeData): string {
  const lines = [
    ep.youtubeDescriptionSummary,
    "",
    "Pernah kepikiran kenapa hal kecil di sekitar kita bisa terjadi seperti itu? Tonton sampai habis biar nggak penasaran lagi!",
    "",
    "Kalau kamu suka cerita sains singkat kayak gini, jangan lupa Like, Subscribe, dan tulis di kolom komentar fenomena sehari-hari apa lagi yang pengen kita bahas berikutnya!",
    "",
    `Seri: ${ep.seriesName} — ${ep.seasonTitle}`,
    "",
    "Referensi Bacaan:",
    ...ep.sources.map((s) => `- ${s}`),
    "",
    ep.hashtags.join(" "),
  ];
  return lines.join("\n");
}

function writeMetadata(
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
    description: buildEngagingYouTubeDescription(ep),
    tags: ep.tags,
    hashtags: ep.hashtags,
    defaultLanguage: "id",
    defaultAudioLanguage: "id",
    categoryId: "27",
    categoryName: "Education",
    privacyStatus: process.env.YOUTUBE_DEFAULT_PRIVACY || "private",
    madeForKids: false,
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
}

function main() {
  const force = process.argv.includes("--force");
  const filterEp = process.argv.find((a) => /^S03E0[1-5]$/i.test(a))?.toUpperCase();
  const concurrency = process.env.REMOTION_CONCURRENCY || "4";
  const npx = process.platform === "win32" ? "npx.cmd" : "npx";
  const licenseFlag = process.env.REMOTION_LICENSE_KEY
    ? `--license-key=${process.env.REMOTION_LICENSE_KEY}`
    : "";

  const epFiles = fs
    .readdirSync(EPISODES_DIR)
    .filter((f) => /^e0[1-5]\.json$/.test(f))
    .sort();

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
        `--concurrency=${concurrency}`,
        licenseFlag,
      ]
        .filter(Boolean)
        .join(" ");
      execSync(cmd, { stdio: "inherit" });
    } else {
      console.log(`⏭️  Skipping ${ep.id} MP4 (already rendered).`);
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
    writeMetadata(ep, epDir, videoPath, thumbPath);
    console.log(`✅ Ready: ${ep.id}`);
  }
}

main();
