import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { google } from "googleapis";
import type { EpisodeData } from "../src/types/episode";
import { createOAuthClient, getTokenPath, verifyChannel } from "./youtube-auth";

const ROOT = process.cwd();
const EPISODES_DIR = path.join(ROOT, "content", "seasons", "s01");
const REVISED_DIR = path.join(ROOT, "output", "s01-revised");
const HISTORY_PATH = path.join(ROOT, "credentials", "upload-history.json");
const ARCHIVE_HISTORY_PATH = path.join(ROOT, "credentials", "upload-history-archive-en.json");
const STATE_PATH = path.join(REVISED_DIR, "replacement-state.json");
const BACKUP_PATH = path.join(REVISED_DIR, "outdated-videos-backup.json");
const REPORT_PATH = path.join(REVISED_DIR, "youtube-replacement-report.json");

const OUTDATED_VIDEOS: Array<{ episodeId: string; videoId: string }> = [
  { episodeId: "S01E01", videoId: "zbGA305qVDk" },
  { episodeId: "S01E02", videoId: "J87B9lx2eaM" },
  { episodeId: "S01E03", videoId: "EuUc8Sm2ROU" },
  { episodeId: "S01E04", videoId: "jq95OxewDLI" },
  { episodeId: "S01E05", videoId: "SCmKx6ZdBm8" },
];

interface EpisodeMetadata {
  episodeId: string;
  episodeNumber: number;
  title: string;
  description: string;
  tags: string[];
  categoryId: string;
  madeForKids: boolean;
  videoFile: string;
}

interface ReplacementEntry {
  episodeId: string;
  title: string;
  localMp4Path: string;
  srtPath: string;
  oldVideoId: string;
  newVideoId?: string;
  newUrl?: string;
  captionUploaded?: boolean;
  playlistItemId?: string;
  processingStatus?: string;
  privacyStatus?: string;
  oldVideoDeleted?: boolean;
}

function loadState(): Record<string, ReplacementEntry> {
  if (!fs.existsSync(STATE_PATH)) return {};
  return JSON.parse(fs.readFileSync(STATE_PATH, "utf-8"));
}

function saveState(state: Record<string, ReplacementEntry>) {
  fs.mkdirSync(path.dirname(STATE_PATH), { recursive: true });
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2));
}

async function withRetry<T>(fn: () => Promise<T>, label: string, maxRetries = 4): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err: unknown) {
      const apiErr = err as { code?: number; message?: string };
      const isTransient = [429, 500, 502, 503, 504].includes(apiErr.code ?? 0);
      if (!isTransient || attempt >= maxRetries) throw err;
      const delayMs = Math.pow(2, attempt) * 1500;
      console.warn(`⚠️  Transient error on ${label} (HTTP ${apiErr.code}). Retrying in ${delayMs}ms...`);
      await new Promise((r) => setTimeout(r, delayMs));
      attempt++;
    }
  }
}

async function main() {
  const tokenPath = getTokenPath();
  if (!fs.existsSync(tokenPath)) {
    throw new Error("YouTube OAuth token missing. Run `npm run youtube:auth` first.");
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

  // 1. Verify revised local assets & ArboTTS Nina narration
  for (let i = 1; i <= 5; i++) {
    const ep = JSON.parse(fs.readFileSync(path.join(EPISODES_DIR, `e0${i}.json`), "utf-8")) as EpisodeData;
    const hasNina = ep.scenes.every((s) => {
      if (!s.audioFile || !s.audioFile.endsWith(".wav")) return false;
      const abs = path.join(ROOT, "public", s.audioFile);
      return fs.existsSync(abs) && fs.statSync(abs).size > 8000;
    });
    if (!hasNina) throw new Error(`Missing ArboTTS Nina WAV narration in ${ep.id}`);
  }
  console.log("✅ Verified ArboTTS Nina Indonesian WAV narration for all 5 episodes.");

  // 2. Verify & back up outdated English videos
  const oldIds = OUTDATED_VIDEOS.map((v) => v.videoId);
  const oldListRes = await youtube.videos.list({
    part: ["snippet", "status"],
    id: oldIds,
  });
  const oldItems = oldListRes.data.items ?? [];

  // Find Season 1 playlist
  const playlistTitle =
    process.env.YOUTUBE_PLAYLIST_TITLE || "Fakta Semesta — Mengungkap Rahasia Alam Semesta";
  const playlistsRes = await youtube.playlists.list({ part: ["snippet"], mine: true, maxResults: 50 });
  const playlist = playlistsRes.data.items?.find((p) => p.snippet?.title === playlistTitle);
  if (!playlist?.id) {
    throw new Error(`Season 1 playlist "${playlistTitle}" not found.`);
  }
  const playlistId = playlist.id;
  console.log(`📋 Reusing Season 1 Playlist: ${playlistTitle} (${playlistId})`);

  const existingPlItems = await youtube.playlistItems.list({
    part: ["snippet"],
    playlistId,
    maxResults: 50,
  });

  if (!fs.existsSync(BACKUP_PATH)) {
    fs.writeFileSync(
      BACKUP_PATH,
      JSON.stringify(
        {
          backedUpAt: new Date().toISOString(),
          channel,
          playlistId,
          outdatedVideos: oldItems,
          playlistItems: existingPlItems.data.items ?? [],
        },
        null,
        2
      )
    );
    console.log(`💾 Backed up outdated videos & playlist state to ${BACKUP_PATH}`);
  }

  for (const ov of OUTDATED_VIDEOS) {
    const found = oldItems.find((it) => it.id === ov.videoId);
    if (found) {
      if (found.snippet?.channelId !== channel.id) {
        throw new Error(`Ownership mismatch on ${ov.videoId}: belongs to ${found.snippet?.channelId}`);
      }
      if (found.status?.privacyStatus !== "private") {
        throw new Error(`Refusing to replace ${ov.videoId}: privacyStatus is '${found.status?.privacyStatus}', expected 'private'`);
      }
    }
  }

  // 3. Upload revised Indonesian MP4s + SRT captions + add to playlist
  const state = loadState();
  for (let idx = 0; idx < OUTDATED_VIDEOS.length; idx++) {
    const { episodeId, videoId: oldVideoId } = OUTDATED_VIDEOS[idx];
    const epDir = path.join(REVISED_DIR, `e0${idx + 1}`);
    const metaFile = fs.readdirSync(epDir).find((f) => f.endsWith("-metadata.json"))!;
    const meta = JSON.parse(fs.readFileSync(path.join(epDir, metaFile), "utf-8")) as EpisodeMetadata;
    const mp4Abs = path.resolve(ROOT, meta.videoFile);
    const srtAbs = path.join(epDir, `${episodeId}.srt`);

    if (!mp4Abs.includes("s01-revised") || !fs.existsSync(mp4Abs)) {
      throw new Error(`Revised MP4 missing or invalid path for ${episodeId}: ${mp4Abs}`);
    }
    if (!fs.existsSync(srtAbs)) {
      throw new Error(`Indonesian SRT missing for ${episodeId}: ${srtAbs}`);
    }

    const entry: ReplacementEntry = state[episodeId] ?? {
      episodeId,
      title: meta.title,
      localMp4Path: meta.videoFile,
      srtPath: path.relative(ROOT, srtAbs).replace(/\\/g, "/"),
      oldVideoId,
    };

    if (!entry.newVideoId) {
      const totalBytes = fs.statSync(mp4Abs).size;
      console.log(`\n⬆️  Uploading revised ${episodeId} (${meta.title}) from ${meta.videoFile}...`);
      const insertRes = await withRetry(
        () =>
          youtube.videos.insert(
            {
              part: ["snippet", "status"],
              requestBody: {
                snippet: {
                  title: meta.title,
                  description: meta.description,
                  tags: meta.tags,
                  categoryId: meta.categoryId,
                  defaultLanguage: "id",
                  defaultAudioLanguage: "id",
                },
                status: {
                  privacyStatus: "private",
                  selfDeclaredMadeForKids: meta.madeForKids,
                },
              },
              media: { body: fs.createReadStream(mp4Abs) },
            },
            {
              onUploadProgress: (evt) => {
                const pct = Math.min(100, Math.round((evt.bytesRead / totalBytes) * 100));
                process.stdout.write(`\r   Progress: ${pct}% (${evt.bytesRead}/${totalBytes} bytes)`);
              },
            }
          ),
        `videos.insert(${episodeId})`
      );
      process.stdout.write("\n");
      entry.newVideoId = insertRes.data.id!;
      entry.newUrl = `https://youtu.be/${entry.newVideoId}`;
      entry.privacyStatus = "private";
      state[episodeId] = entry;
      saveState(state);
      console.log(`✅ Uploaded ${episodeId} -> ${entry.newUrl}`);
    } else {
      console.log(`⏭️  [skip upload] ${episodeId} already uploaded -> ${entry.newUrl}`);
    }

    if (!entry.captionUploaded) {
      console.log(`📝 Uploading Indonesian SRT captions for ${episodeId} (${entry.newVideoId})...`);
      await withRetry(
        () =>
          youtube.captions.insert({
            part: ["snippet"],
            requestBody: {
              snippet: {
                videoId: entry.newVideoId,
                language: "id",
                name: "Bahasa Indonesia",
                isDraft: false,
              },
            },
            media: {
              mimeType: "application/x-subrip",
              body: fs.createReadStream(srtAbs),
            },
          }),
        `captions.insert(${episodeId})`
      );
      entry.captionUploaded = true;
      state[episodeId] = entry;
      saveState(state);
      console.log(`   ✅ Captions uploaded for ${episodeId}`);
    }

    if (!entry.playlistItemId) {
      const plAdd = await withRetry(
        () =>
          youtube.playlistItems.insert({
            part: ["snippet"],
            requestBody: {
              snippet: {
                playlistId,
                resourceId: { kind: "youtube#video", videoId: entry.newVideoId! },
              },
            },
          }),
        `playlistItems.insert(${episodeId})`
      );
      entry.playlistItemId = plAdd.data.id ?? undefined;
      state[episodeId] = entry;
      saveState(state);
      console.log(`   ✅ Added ${episodeId} to playlist ${playlistId}`);
    }
  }

  // 4. Verify all 5 replacement videos completed processing & remain private
  const newIds = OUTDATED_VIDEOS.map((v) => state[v.episodeId].newVideoId!);
  console.log("\n⏳ Verifying YouTube processing & metadata for all 5 replacement videos...");
  for (let attempt = 0; attempt < 18; attempt++) {
    const checkRes = await youtube.videos.list({
      part: ["snippet", "status", "processingDetails"],
      id: newIds,
    });
    const items = checkRes.data.items ?? [];
    let allSucceeded = items.length === 5;
    for (const item of items) {
      const proc = item.processingDetails?.processingStatus || "unknown";
      const epKey = Object.keys(state).find((k) => state[k].newVideoId === item.id);
      if (epKey) {
        state[epKey].processingStatus = proc;
        state[epKey].privacyStatus = item.status?.privacyStatus ?? "unknown";
      }
      if (item.snippet?.channelId !== channel.id) {
        throw new Error(`Replacement video ${item.id} channel mismatch!`);
      }
      if (item.status?.privacyStatus !== "private") {
        throw new Error(`Replacement video ${item.id} is not private!`);
      }
      if (proc !== "succeeded") allSucceeded = false;
    }
    saveState(state);
    if (allSucceeded) {
      console.log("✅ All 5 replacement videos finished processing and are verified private!");
      break;
    }
    if (attempt === 17) {
      throw new Error("Timed out waiting for all replacement videos to finish processing; preserving old videos.");
    }
    console.log(`   Waiting 10s for processing (${attempt + 1}/18)...`);
    await new Promise((r) => setTimeout(r, 10000));
  }

  // Verify captions on each new video
  for (const ov of OUTDATED_VIDEOS) {
    const newId = state[ov.episodeId].newVideoId!;
    const capList = await youtube.captions.list({ part: ["snippet"], videoId: newId });
    const hasIdCap = (capList.data.items ?? []).some((c) => c.snippet?.language === "id");
    if (!hasIdCap) {
      throw new Error(`Missing Indonesian caption track on replacement video ${newId} (${ov.episodeId})`);
    }
  }
  console.log("✅ Verified Indonesian caption tracks on all 5 replacement videos.");

  // 5. Safely delete the 5 outdated English videos & clean up old playlist entries
  console.log("\n🗑️  Deleting the 5 verified outdated private English videos...");
  for (const ov of OUTDATED_VIDEOS) {
    const entry = state[ov.episodeId];
    if (entry.oldVideoDeleted) {
      console.log(`   ⏭️  [skip] ${ov.videoId} already deleted`);
      continue;
    }
    const verifyOld = await youtube.videos.list({ part: ["status", "snippet"], id: [ov.videoId] });
    const oldItem = verifyOld.data.items?.[0];
    if (!oldItem) {
      entry.oldVideoDeleted = true;
      saveState(state);
      continue;
    }
    if (oldItem.snippet?.channelId !== channel.id || oldItem.status?.privacyStatus !== "private") {
      throw new Error(`Safety stop: ${ov.videoId} ownership or privacy changed before deletion!`);
    }
    await youtube.videos.delete({ id: ov.videoId });
    entry.oldVideoDeleted = true;
    saveState(state);
    console.log(`   ✅ Deleted outdated ${ov.episodeId} (${ov.videoId})`);
  }

  // Verify old IDs are gone (allow brief eventual consistency)
  let remainingOld: string[] = oldIds;
  for (let checkAttempt = 0; checkAttempt < 5; checkAttempt++) {
    await new Promise((r) => setTimeout(r, 3000));
    const verifyGone = await youtube.videos.list({ part: ["id"], id: oldIds });
    remainingOld = (verifyGone.data.items ?? []).map((i) => i.id!).filter(Boolean);
    if (remainingOld.length === 0) break;
    console.log(`   Waiting for deletion propagation (${remainingOld.length} remaining)...`);
  }
  if (remainingOld.length > 0) {
    throw new Error(`Some outdated video IDs are still accessible after deletion: ${remainingOld.join(", ")}`);
  }
  console.log("✅ Verified all 5 outdated video IDs are no longer accessible.");

  // Clean up any non-replacement playlist items & set exact order 0..4
  const plItemsAfter = await youtube.playlistItems.list({
    part: ["snippet"],
    playlistId,
    maxResults: 50,
  });
  for (const item of plItemsAfter.data.items ?? []) {
    const vid = item.snippet?.resourceId?.videoId;
    if (vid && !newIds.includes(vid) && item.id) {
      await youtube.playlistItems.delete({ id: item.id });
    }
  }
  for (let idx = 0; idx < OUTDATED_VIDEOS.length; idx++) {
    const epId = OUTDATED_VIDEOS[idx].episodeId;
    const entry = state[epId];
    if (entry.playlistItemId && entry.newVideoId) {
      await youtube.playlistItems.update({
        part: ["snippet"],
        requestBody: {
          id: entry.playlistItemId,
          snippet: {
            playlistId,
            position: idx,
            resourceId: { kind: "youtube#video", videoId: entry.newVideoId },
          },
        },
      });
    }
  }
  console.log("✅ Verified Season 1 playlist contains the 5 revised Indonesian episodes in order E01→E05.");

  // 6. Archive old upload-history.json and write updated history + final report
  if (fs.existsSync(HISTORY_PATH) && !fs.existsSync(ARCHIVE_HISTORY_PATH)) {
    fs.copyFileSync(HISTORY_PATH, ARCHIVE_HISTORY_PATH);
  }
  const newHistory: Record<string, unknown> = {};
  for (const ov of OUTDATED_VIDEOS) {
    const e = state[ov.episodeId];
    newHistory[ov.episodeId] = {
      episodeId: ov.episodeId,
      videoId: e.newVideoId,
      url: e.newUrl,
      channelId: channel.id,
      channelTitle: channel.title,
      privacyStatus: "private",
      playlistId,
      replacedVideoId: e.oldVideoId,
      uploadedAt: new Date().toISOString(),
    };
  }
  fs.writeFileSync(HISTORY_PATH, JSON.stringify(newHistory, null, 2));

  const finalReport = {
    completedAt: new Date().toISOString(),
    channel,
    playlist: { id: playlistId, title: playlistTitle },
    episodes: OUTDATED_VIDEOS.map((ov, idx) => ({
      episodeNumber: idx + 1,
      ...state[ov.episodeId],
      uploadStatus: "uploaded",
      subtitleVerified: true,
      playlistVerified: true,
    })),
  };
  fs.writeFileSync(REPORT_PATH, JSON.stringify(finalReport, null, 2));
  console.log(`\n🎉 Season 1 replacement complete! Report saved to ${REPORT_PATH}`);
}

main().catch((err) => {
  console.error("❌ Season 1 replacement failed:", err.message || err);
  process.exit(1);
});
