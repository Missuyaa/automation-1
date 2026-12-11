import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { google } from "googleapis";
import type { EpisodeData } from "../src/types/episode";
import { createOAuthClient, getTokenPath, verifyChannel } from "./youtube-auth";

const ROOT = process.cwd();
const EPISODES_DIR = path.join(ROOT, "content", "seasons", "s01");
const OUTPUT_DIR = path.join(ROOT, "output", "s01-revised");
const HISTORY_PATH = path.join(ROOT, "credentials", "upload-history.json");

interface UploadHistoryEntry {
  episodeId: string;
  videoId: string;
  url: string;
  channelId: string;
  channelTitle: string;
  privacyStatus: string;
  publishAt?: string;
  uploadedAt: string;
  playlistId?: string;
}

interface EpisodeMetadata {
  episodeId: string;
  episodeNumber: number;
  title: string;
  description: string;
  tags: string[];
  defaultLanguage: string;
  defaultAudioLanguage: string;
  categoryId: string;
  madeForKids: boolean;
  videoFile: string;
}

function loadHistory(): Record<string, UploadHistoryEntry> {
  if (!fs.existsSync(HISTORY_PATH)) return {};
  return JSON.parse(fs.readFileSync(HISTORY_PATH, "utf-8"));
}

function saveHistory(history: Record<string, UploadHistoryEntry>) {
  fs.mkdirSync(path.dirname(HISTORY_PATH), { recursive: true });
  fs.writeFileSync(HISTORY_PATH, JSON.stringify(history, null, 2));
}

async function withExponentialRetry<T>(fn: () => Promise<T>, label: string, maxRetries = 4): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err: unknown) {
      const apiErr = err as { code?: number; message?: string; errors?: Array<{ reason?: string }> };
      const reason = apiErr.errors?.[0]?.reason;
      if (reason === "quotaExceeded" || reason === "uploadLimitExceeded") {
        throw new Error(`YouTube API quota/upload limit exceeded during ${label}: ${apiErr.message}`);
      }
      const isTransient = [429, 500, 502, 503, 504].includes(apiErr.code ?? 0);
      if (!isTransient || attempt >= maxRetries) {
        throw err;
      }
      const delayMs = Math.pow(2, attempt) * 1500;
      console.warn(`⚠️  Transient error on ${label} (HTTP ${apiErr.code}). Retrying in ${delayMs}ms...`);
      await new Promise((r) => setTimeout(r, delayMs));
      attempt++;
    }
  }
}

function computeScheduleIso(episodeIndex: number): string | undefined {
  const approved = process.env.YOUTUBE_APPROVE_PUBLIC_SCHEDULE === "true";
  const startStr = process.env.YOUTUBE_SCHEDULE_START;
  if (!approved || !startStr) return undefined;

  const intervalHours = Number(process.env.YOUTUBE_SCHEDULE_INTERVAL_HOURS || "24");
  const baseMs = new Date(startStr).getTime();
  if (Number.isNaN(baseMs)) return undefined;

  const target = new Date(baseMs + episodeIndex * intervalHours * 3600 * 1000);
  const makassarMs = target.getTime() + 8 * 3600 * 1000;
  return new Date(makassarMs).toISOString().replace("Z", "+08:00");
}

function hasValidNarration(epNumber: number): boolean {
  const epPath = path.join(EPISODES_DIR, `e0${epNumber}.json`);
  if (!fs.existsSync(epPath)) return false;
  const ep = JSON.parse(fs.readFileSync(epPath, "utf-8")) as EpisodeData;
  return ep.scenes.every((s) => {
    if (!s.audioFile || !s.audioFile.endsWith(".wav")) return false;
    const abs = path.join(ROOT, "public", s.audioFile);
    return fs.existsSync(abs) && fs.statSync(abs).size > 8000;
  });
}

async function main() {
  const epArg = process.argv.find((a) => a.startsWith("--episode="))?.split("=")[1]?.toUpperCase();
  const tokenPath = getTokenPath();
  if (!fs.existsSync(tokenPath)) {
    console.error("❌ YouTube OAuth token not found. Run `npm run youtube:auth` first.");
    process.exit(1);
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

  // Ensure Season 1 playlist exists
  const playlistTitle =
    process.env.YOUTUBE_PLAYLIST_TITLE || "Fakta Semesta — Mengungkap Rahasia Alam Semesta";
  let playlistId: string | undefined;
  const playlistsRes = await youtube.playlists.list({ part: ["snippet"], mine: true, maxResults: 50 });
  const existingPlaylist = playlistsRes.data.items?.find((p) => p.snippet?.title === playlistTitle);
  if (existingPlaylist?.id) {
    playlistId = existingPlaylist.id;
  } else {
    const created = await youtube.playlists.insert({
      part: ["snippet", "status"],
      requestBody: {
        snippet: {
          title: playlistTitle,
          description: "Season 1: Mengungkap Rahasia Alam Semesta — Seri Edukasi Astronomi Bahasa Indonesia.",
          defaultLanguage: "id",
        },
        status: { privacyStatus: "private" },
      },
    });
    playlistId = created.data.id ?? undefined;
  }

  const history = loadHistory();
  const episodes = ["e01", "e02", "e03", "e04", "e05"];

  for (let idx = 0; idx < episodes.length; idx++) {
    const epId = `S01E0${idx + 1}`;
    if (epArg && epArg !== epId) continue;

    if (!hasValidNarration(idx + 1)) {
      console.error(`❌ Refusing to upload ${epId}: narration voice-over audio is missing. Never upload silent/music-only videos.`);
      process.exit(1);
    }

    const epDir = path.join(OUTPUT_DIR, episodes[idx]);
    const metaFile = fs.readdirSync(epDir).find((f) => f.endsWith("-metadata.json"));
    if (!metaFile) continue;

    const meta = JSON.parse(fs.readFileSync(path.join(epDir, metaFile), "utf-8")) as EpisodeMetadata;
    if (history[meta.episodeId]?.videoId) {
      console.log(`⏭️  [skip] ${meta.episodeId} already uploaded (${history[meta.episodeId].url})`);
      continue;
    }

    const videoAbsPath = path.resolve(ROOT, meta.videoFile);
    if (!fs.existsSync(videoAbsPath)) {
      console.error(`❌ Missing video file for ${meta.episodeId}: ${videoAbsPath}`);
      process.exit(1);
    }

    const publishAt = computeScheduleIso(idx);
    const privacyStatus = publishAt ? "private" : process.env.YOUTUBE_DEFAULT_PRIVACY || "private";
    const totalBytes = fs.statSync(videoAbsPath).size;

    console.log(`⬆️  Uploading ${meta.episodeId} (${meta.title}) as ${privacyStatus}...`);
    const insertRes = await withExponentialRetry(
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
                defaultLanguage: meta.defaultLanguage,
                defaultAudioLanguage: meta.defaultAudioLanguage,
              },
              status: {
                privacyStatus,
                publishAt,
                selfDeclaredMadeForKids: meta.madeForKids,
              },
            },
            media: {
              body: fs.createReadStream(videoAbsPath),
            },
          },
          {
            onUploadProgress: (evt) => {
              const pct = Math.min(100, Math.round((evt.bytesRead / totalBytes) * 100));
              process.stdout.write(`\r   Progress: ${pct}% (${evt.bytesRead}/${totalBytes} bytes)`);
            },
          }
        ),
      `videos.insert(${meta.episodeId})`
    );
    process.stdout.write("\n");

    const videoId = insertRes.data.id;
    if (!videoId) throw new Error(`Upload succeeded without video ID for ${meta.episodeId}`);

    if (playlistId) {
      await withExponentialRetry(
        () =>
          youtube.playlistItems.insert({
            part: ["snippet"],
            requestBody: {
              snippet: {
                playlistId,
                position: idx,
                resourceId: { kind: "youtube#video", videoId },
              },
            },
          }),
        `playlistItems.insert(${meta.episodeId})`
      );
    }

    const url = `https://youtu.be/${videoId}`;
    history[meta.episodeId] = {
      episodeId: meta.episodeId,
      videoId,
      url,
      channelId: channel.id,
      channelTitle: channel.title,
      privacyStatus,
      publishAt,
      playlistId,
      uploadedAt: new Date().toISOString(),
    };
    saveHistory(history);
    console.log(`✅ Uploaded ${meta.episodeId} -> ${url} (privacy=${privacyStatus})`);
  }
}

main().catch((err) => {
  console.error("❌ YouTube upload failed:", err.message);
  process.exit(1);
});
