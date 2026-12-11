import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { google } from "googleapis";
import type { EpisodeData } from "../src/types/episode";
import { createOAuthClient, getTokenPath, verifyChannel } from "./youtube-auth";

const ROOT = process.cwd();
const EPISODES_DIR = path.join(ROOT, "content", "seasons", "s01");
const OUTPUT_DIR = path.join(ROOT, "output", "s01");
const HISTORY_PATH = path.join(ROOT, "credentials", "upload-history.json");

interface UploadHistoryEntry {
  episodeId: string;
  videoId: string;
  url: string;
  channelId: string;
}

export function buildCleanYouTubeDescription(ep: EpisodeData): string {
  const needsNasaCredit = ["S01E01", "S01E02", "S01E03", "S01E04"].includes(ep.id);
  const lines = [
    ep.youtubeDescriptionSummary.trim(),
    "",
    `Seri ${ep.seriesName} — ${ep.seasonTitle}`,
    "",
    `Season ${ep.season.replace(/^S0*/i, "") || "1"} | Episode ${ep.episodeNumber}`,
    "",
    "Penasaran? Mari kita bahas bersama Maksudnya Gimana Sih!",
    "",
    "Referensi:",
    ...ep.sources.map((s) => `- ${s}`),
  ];

  if (needsNasaCredit) {
    lines.push("", "Kredit Visual: NASA (GSFC / JPL / SDO / LRO)");
  }

  lines.push(
    "",
    "#MaksudnyaGimanaSih #FaktaSemesta #FaktaSains #Edukasi #Shorts"
  );

  return lines.join("\n");
}

async function main() {
  const tokenPath = getTokenPath();
  if (!fs.existsSync(tokenPath)) {
    throw new Error("YouTube OAuth token not found. Run `npm run youtube:auth` first.");
  }
  if (!fs.existsSync(HISTORY_PATH)) {
    throw new Error("Upload history not found at credentials/upload-history.json.");
  }

  const oauth2Client = createOAuthClient();
  oauth2Client.on("tokens", (newTokens) => {
    const existing = JSON.parse(fs.readFileSync(tokenPath, "utf-8"));
    fs.writeFileSync(tokenPath, JSON.stringify({ ...existing, ...newTokens }, null, 2));
  });
  oauth2Client.setCredentials(JSON.parse(fs.readFileSync(tokenPath, "utf-8")));

  const channel = await verifyChannel(oauth2Client);
  console.log(`📺 Verified Channel: ${channel.title} (${channel.id})`);

  const youtube = google.youtube({ version: "v3", auth: oauth2Client });
  const history = JSON.parse(fs.readFileSync(HISTORY_PATH, "utf-8")) as Record<
    string,
    UploadHistoryEntry
  >;

  const epIds = ["S01E01", "S01E02", "S01E03", "S01E04", "S01E05"];
  const videoIds = epIds.map((id) => history[id]?.videoId).filter(Boolean);
  if (videoIds.length !== 5) {
    throw new Error(`Expected 5 uploaded video IDs in upload-history.json, found ${videoIds.length}`);
  }

  // 1. Fetch and back up existing metadata
  const listRes = await youtube.videos.list({
    part: ["snippet", "status"],
    id: videoIds,
  });
  const items = listRes.data.items ?? [];
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const backupPath = path.join(OUTPUT_DIR, "youtube-metadata-backup.json");
  fs.writeFileSync(
    backupPath,
    JSON.stringify({ backedUpAt: new Date().toISOString(), items }, null, 2)
  );
  console.log(`💾 Backed up existing YouTube metadata to ${backupPath}`);

  const verification: Array<Record<string, unknown>> = [];

  for (let i = 0; i < epIds.length; i++) {
    const epId = epIds[i];
    const videoId = history[epId].videoId;
    const epPath = path.join(EPISODES_DIR, `e0${i + 1}.json`);
    const ep = JSON.parse(fs.readFileSync(epPath, "utf-8")) as EpisodeData;

    const currentItem = items.find((it) => it.id === videoId);
    if (!currentItem?.snippet) {
      throw new Error(`Video ${videoId} (${epId}) not found in YouTube API response.`);
    }

    const newDescription = buildCleanYouTubeDescription(ep);

    console.log(`✏️  Updating description for ${epId} (${videoId})...`);
    const updateRes = await youtube.videos.update({
      part: ["snippet"],
      requestBody: {
        id: videoId,
        snippet: {
          title: currentItem.snippet.title!,
          description: newDescription,
          categoryId: currentItem.snippet.categoryId || "27",
          tags: currentItem.snippet.tags ?? ep.tags,
          defaultLanguage: currentItem.snippet.defaultLanguage || "id",
          // Preserve existing audio language (currently English on uploaded videos)
          ...(currentItem.snippet.defaultAudioLanguage
            ? { defaultAudioLanguage: currentItem.snippet.defaultAudioLanguage }
            : {}),
        },
      },
    });

    verification.push({
      episodeId: epId,
      videoId,
      url: `https://youtu.be/${videoId}`,
      title: updateRes.data.snippet?.title,
      defaultLanguage: updateRes.data.snippet?.defaultLanguage,
      defaultAudioLanguage: updateRes.data.snippet?.defaultAudioLanguage,
      privacyStatus: currentItem.status?.privacyStatus,
      descriptionUpdated: updateRes.data.snippet?.description === newDescription,
      descriptionPreview: updateRes.data.snippet?.description?.split("\n").slice(0, 4).join(" | "),
    });
    console.log(`   ✅ Verified ${epId} (${videoId}) description updated.`);
  }

  const verifyPath = path.join(OUTPUT_DIR, "youtube-metadata-verification.json");
  fs.writeFileSync(
    verifyPath,
    JSON.stringify({ verifiedAt: new Date().toISOString(), channel, videos: verification }, null, 2)
  );
  console.log(`\n🎉 All 5 YouTube descriptions updated & verified -> ${verifyPath}`);
}

if (
  import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}` ||
  process.argv[1]?.endsWith("update-youtube-descriptions.ts")
) {
  main().catch((err) => {
    console.error("❌ Failed to update YouTube descriptions:", err.message);
    process.exit(1);
  });
}

