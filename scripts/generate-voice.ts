import "dotenv/config";
import type { Caption } from "@remotion/captions";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { EpisodeData } from "../src/types/episode";

const ROOT = process.cwd();
const EPISODES_DIR = path.join(ROOT, "content", "seasons", "s01");
const VOICE_PUBLIC_DIR = path.join(ROOT, "public", "assets", "audio", "voiceover");
const ARCHIVE_EN_DIR = path.join(ROOT, "output", "s01", "archive-english-voiceover");
const REVISED_OUT_DIR = path.join(ROOT, "output", "s01-revised");
const VENV_PYTHON =
  process.platform === "win32"
    ? path.join(ROOT, ".venv", "Scripts", "python.exe")
    : path.join(ROOT, ".venv", "bin", "python");

function getWavDurationSec(wavPath: string): number {
  const buf = fs.readFileSync(wavPath);
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error(`Invalid WAV header in ${wavPath}`);
  }
  const byteRate = buf.readUInt32LE(28);
  // Locate 'data' chunk
  let offset = 12;
  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString("ascii", offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    if (chunkId === "data") {
      return chunkSize / byteRate;
    }
    offset += 8 + chunkSize;
  }
  throw new Error(`Missing data chunk in ${wavPath}`);
}

function archiveEnglishVoiceovers() {
  if (!fs.existsSync(VOICE_PUBLIC_DIR)) return;
  const subdirs = fs.readdirSync(VOICE_PUBLIC_DIR);
  for (const sub of subdirs) {
    const subPath = path.join(VOICE_PUBLIC_DIR, sub);
    if (!fs.statSync(subPath).isDirectory()) continue;
    const files = fs.readdirSync(subPath);
    for (const f of files) {
      if (f.endsWith(".mp3") || f.endsWith(".alignment.json")) {
        const destDir = path.join(ARCHIVE_EN_DIR, sub);
        fs.mkdirSync(destDir, { recursive: true });
        fs.renameSync(path.join(subPath, f), path.join(destDir, f));
      }
    }
  }
}

function buildIndonesianCaptionsFromDuration(
  text: string,
  sceneStartMs: number,
  speechDurationMs: number
): Caption[] {
  // Split into natural sentence/clause segments, then <=7-word pages
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const totalChars = sentences.reduce((acc, s) => acc + s.length, 0) || 1;
  const captions: Caption[] = [];
  let cursorMs = sceneStartMs + 80;

  for (const sentence of sentences) {
    const sentDurMs = Math.max(400, Math.round((sentence.length / totalChars) * (speechDurationMs - 160)));
    const words = sentence.split(/\s+/).filter(Boolean);
    const wordChars = words.reduce((acc, w) => acc + w.length + 1, 0) || 1;
    let wordCursor = cursorMs;
    const sentEnd = cursorMs + sentDurMs;

    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const wDur = Math.max(90, Math.round(((w.length + 1) / wordChars) * sentDurMs));
      const wEnd = i === words.length - 1 ? sentEnd : Math.min(sentEnd, wordCursor + wDur);
      const isPageEnd = i === words.length - 1 || (i + 1) % 7 === 0;
      const isPageStart = i % 7 === 0;

      captions.push({
        text: isPageStart ? w : ` ${w}`,
        startMs: wordCursor,
        endMs: wEnd,
        timestampMs: Math.round((wordCursor + wEnd) / 2),
        confidence: 1,
        ...(isPageEnd ? { pageBreakAfter: true } : {}),
      });
      wordCursor = wEnd;
    }
    cursorMs = sentEnd;
  }

  return captions;
}

function runLocalTts(text: string, outWav: string) {
  if (!fs.existsSync(VENV_PYTHON)) {
    throw new Error(`Virtual environment Python not found at ${VENV_PYTHON}. Run \`npm run tts:setup\` first.`);
  }
  const voice = process.env.LOCAL_TTS_VOICE || "nina";
  const lang = process.env.LOCAL_TTS_LANGUAGE || "id";
  const speed = process.env.LOCAL_TTS_SPEED || "0.97";

  const stdout = execFileSync(
    VENV_PYTHON,
    [
      path.join(ROOT, "scripts", "local-tts.py"),
      "--text",
      text,
      "--out",
      outWav,
      "--tier",
      voice,
      "--lang",
      lang,
      "--speed",
      speed,
    ],
    { encoding: "utf-8", stdio: ["ignore", "pipe", "inherit"] }
  );
  return JSON.parse(stdout.trim()) as {
    ok: boolean;
    model: string;
    duration_sec: number;
    sampling_rate: number;
  };
}

function main() {
  const provider = process.env.TTS_PROVIDER || "local";
  const allowFallback = process.env.TTS_ALLOW_FALLBACK === "true";
  const engine = process.env.LOCAL_TTS_ENGINE || "arbotts";
  const voice = process.env.LOCAL_TTS_VOICE || "nina";
  const lang = process.env.LOCAL_TTS_LANGUAGE || "id";
  const speed = process.env.LOCAL_TTS_SPEED || "0.97";

  if (provider !== "local" || engine !== "arbotts") {
    if (!allowFallback) {
      throw new Error(`Unsupported TTS_PROVIDER=${provider} / LOCAL_TTS_ENGINE=${engine} with TTS_ALLOW_FALLBACK=false.`);
    }
  }

  if (process.argv.includes("--preview")) {
    const previewPath = path.join(REVISED_OUT_DIR, "nina-preview.wav");
    const previewText =
      "Halo! Selamat datang di Maksudnya Gimana Sih. Hari ini kita akan mengungkap rahasia alam semesta bersama fakta sains yang akurat.";
    console.log("🎙️ Generating ArboTTS Nina Indonesian preview...");
    const info = runLocalTts(previewText, previewPath);
    const dur = getWavDurationSec(previewPath);
    console.log(`✅ Preview generated: ${previewPath} (${dur.toFixed(2)}s, model=${info.model})`);
    return;
  }

  const force = process.argv.includes("--force");
  console.log(`🎙️ Generating Indonesian narration via ArboTTS (${voice}, lang=${lang}, speed=${speed})...`);

  archiveEnglishVoiceovers();

  const epFiles = fs
    .readdirSync(EPISODES_DIR)
    .filter((f) => /^e0[1-5]\.json$/.test(f))
    .sort();

  for (const file of epFiles) {
    const epPath = path.join(EPISODES_DIR, file);
    const ep = JSON.parse(fs.readFileSync(epPath, "utf-8")) as EpisodeData;
    const epVoiceDir = path.join(VOICE_PUBLIC_DIR, ep.id.toLowerCase());
    fs.mkdirSync(epVoiceDir, { recursive: true });

    console.log(`\n🎬 ${ep.id} — ${ep.editorialTitle}`);
    let cursorSec = 0;
    const allCaptions: Caption[] = [];

    for (let i = 0; i < ep.scenes.length; i++) {
      const scene = ep.scenes[i];
      const wavPath = path.join(epVoiceDir, `${scene.id}.wav`);
      const metaPath = path.join(epVoiceDir, `${scene.id}.meta.json`);
      const relAudio = `assets/audio/voiceover/${ep.id.toLowerCase()}/${scene.id}.wav`;

      const cacheHash = crypto
        .createHash("sha256")
        .update(`${scene.voiceOver}|${voice}|${lang}|${speed}`)
        .digest("hex");

      let cacheValid = false;
      if (!force && fs.existsSync(wavPath) && fs.existsSync(metaPath)) {
        const meta = JSON.parse(fs.readFileSync(metaPath, "utf-8")) as { hash?: string };
        if (meta.hash === cacheHash && fs.statSync(wavPath).size > 8000) {
          cacheValid = true;
        }
      }

      if (cacheValid) {
        console.log(`  [cache] ${scene.id}`);
      } else {
        console.log(`  [arbotts:nina] ${scene.id}...`);
        const info = runLocalTts(scene.voiceOver, wavPath);
        fs.writeFileSync(
          metaPath,
          JSON.stringify({ hash: cacheHash, ...info, generatedAt: new Date().toISOString() }, null, 2)
        );
      }

      const speechSec = getWavDurationSec(wavPath);
      const tailPadSec = i === ep.scenes.length - 1 ? 1.2 : 0.55;
      const sceneDurationSec = Number((speechSec + tailPadSec).toFixed(2));

      scene.startSec = Number(cursorSec.toFixed(2));
      scene.endSec = Number((cursorSec + sceneDurationSec).toFixed(2));
      scene.audioFile = relAudio;

      const sceneCaps = buildIndonesianCaptionsFromDuration(
        scene.voiceOver,
        Math.round(scene.startSec * 1000),
        Math.round(speechSec * 1000)
      );
      allCaptions.push(...sceneCaps);
      cursorSec = scene.endSec;

      console.log(
        `    -> speech=${speechSec.toFixed(2)}s | scene=${scene.startSec}s..${scene.endSec}s | ID tokens=${sceneCaps.length}`
      );
    }

    ep.durationSec = Number((cursorSec + 0.3).toFixed(2));
    ep.captions = allCaptions;
    fs.writeFileSync(epPath, JSON.stringify(ep, null, 2));
    console.log(`  ✅ Updated ${file}: duration=${ep.durationSec}s, ${allCaptions.length} ID subtitle tokens`);
  }

  console.log("\n🎉 All 5 episodes Indonesian Nina narration generated & synchronized!");
}

main();
